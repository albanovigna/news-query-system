# News Query System - AI Agent Instructions

## Architecture Overview

This is a **LangChain.js RAG application** with a **question router pattern**. The system classifies user questions and routes them to specialized chains:

```
User Question → ClassifierChain → Router → NewsChain (RAG) OR GeneralChain (Direct LLM)
```

**Key architectural decisions:**

- **Classifier-first routing**: Questions are classified before processing (not parallel) to save compute
- **Streaming responses**: All LLM chains use Groq streaming for real-time output
- **In-memory vector store**: No persistence; news is loaded fresh each startup
- **Free-tier only**: Uses Groq (LLM) + HuggingFace (embeddings) - no OpenAI

## Tech Stack & Models

| Component    | Technology                     | Configuration                                        |
| ------------ | ------------------------------ | ---------------------------------------------------- |
| LLM          | Groq `llama-3.3-70b-versatile` | temp=0 for classifier, 0.3 for news, 0.7 for general |
| Embeddings   | HuggingFace `all-MiniLM-L6-v2` | 384-dim vectors                                      |
| Vector Store | `MemoryVectorStore`            | k=4 retrieval                                        |
| Chunking     | RecursiveCharacterTextSplitter | 1000 chars, 200 overlap                              |

## Running the Application

```bash
# Required environment variables
export GROQ_API_KEY=gsk_...
export HUGGINGFACEHUB_API_KEY=hf_...

# Start CLI
npm start
```

Startup flow: Load news (3 sources, ~60s) → Create embeddings → Initialize chains → CLI prompt

## Code Conventions

### Chain Pattern

All chains in `src/chains/` follow this structure:

```javascript
export function createXxxChain(dependencies) {
  const llm = new ChatGroq({ model: LLM_MODEL, streaming: true });
  const prompt = ChatPromptTemplate.fromTemplate(`...`);
  const chain = prompt.pipe(llm).pipe(new StringOutputParser());
  return chain; // or wrapper object for RAG chains
}
```

### RAG Chain Wrapper (newsChain.js pattern)

When chains need to return source documents, wrap with `stream()` and `invoke()` methods:

```javascript
return {
  async stream(question) {
    const docs = await retriever.invoke(question);
    const stream = await baseChain.stream({
      context: formatDocs(docs),
      question,
    });
    return { stream, sourceDocuments: docs };
  },
};
```

### Configuration

All tunable parameters live in [src/config/index.js](src/config/index.js) - modify here, not inline:

- `LLM_MODEL`, `EMBEDDING_MODEL`
- `NEWS_SOURCES` array (add/remove news sites)
- `CHUNK_SIZE`, `CHUNK_OVERLAP`, `CRAWLER_DEPTH`

## Adding New Features

### New Chain Type

1. Create `src/chains/myChain.js` following existing patterns
2. Update `routerChain.js` to instantiate and route to it
3. Update `classifierChain.js` prompt to recognize new category

### New News Source

Add URL to `NEWS_SOURCES` in `src/config/index.js`. Prefer `/lite` endpoints when available.

### Memory/Conversation History

Not yet implemented. Would require:

- `BufferMemory` or `ConversationSummaryMemory` from LangChain
- Pass conversation context to chain prompts
- Modify `main.js` to maintain session state

## Git Commit Conventions

When creating commits:

- **DO NOT** include the "Generated with Claude Code" footer
- **DO NOT** include "Co-Authored-By" lines
- Use conventional commit format: `type(scope): description`
- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`
- Keep commit messages concise but descriptive

## Error Handling Patterns

- News loading uses **timeouts + graceful degradation** - if one source fails, others continue
- Empty documents are filtered (content < 100 chars)
- Main loop catches errors per-question without crashing

## Key Files Reference

| File                                                           | Purpose                                       |
| -------------------------------------------------------------- | --------------------------------------------- |
| [src/main.js](src/main.js)                                     | CLI entry, initialization flow, readline loop |
| [src/chains/routerChain.js](src/chains/routerChain.js)         | Orchestrates classification → routing logic   |
| [src/chains/classifierChain.js](src/chains/classifierChain.js) | Binary classifier: "news" vs "general"        |
| [src/loaders/newsLoader.js](src/loaders/newsLoader.js)         | Web scraping with HTML cleanup                |
| [src/vectorstore/index.js](src/vectorstore/index.js)           | Embedding + retriever setup                   |
