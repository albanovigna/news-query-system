# News Query System - Implementation Specification

## Overview

Node.js application using LangChain.js that classifies user questions and routes them to either a news RAG chain or general knowledge chain with streaming responses.

## Technology Stack

- **LLM Provider**: Groq (free tier)
- **Embeddings Provider**: HuggingFace Inference (free tier)
- **Framework**: LangChain.js
- **Runtime**: Node.js with ES modules

## Configuration

### Models

- **LLM Model**: `llama-3.3-70b-versatile`

  - 70B parameters for high-quality responses
  - 128k context window for large document processing
  - Fast inference optimized by Groq
  - Excellent instruction following for classification and RAG

- **Embedding Model**: `sentence-transformers/all-MiniLM-L6-v2`
  - 384-dimensional vectors
  - Fast and accurate for semantic search
  - Optimized for news article retrieval

### News Sources

- **CNN Español**: https://cnnespanol.cnn.com/
- **CBC News**: https://www.cbc.ca/news

### Text Processing

- **Chunk Size**: 1000 characters

  - Captures complete paragraphs with sufficient context
  - Balances retrieval precision and completeness

- **Chunk Overlap**: 200 characters

  - 20% overlap prevents information loss at boundaries
  - Ensures key sentences aren't fragmented

- **Crawler Depth**: 1 level
  - Scrapes homepage + all linked articles
  - Gets 10-50 current news articles per source
  - Avoids excessive crawling time

## Project Structure

```
news-query-system/
├── package.json
├── .env
├── .gitignore
├── CHALLENGE.md
├── specs/
│   └── news-query-system.md
└── src/
    ├── main.js
    ├── config/
    │   └── index.js
    ├── loaders/
    │   └── newsLoader.js
    ├── vectorstore/
    │   └── index.js
    ├── chains/
    │   ├── classifierChain.js
    │   ├── newsChain.js
    │   ├── generalChain.js
    │   └── routerChain.js
    └── utils/
        └── textSplitter.js
```

## Classification Logic

### News Questions

Questions about current events, time-sensitive information, or recent happenings.

**Indicators:**

- Temporal keywords: today, yesterday, recent, latest, current, breaking, now
- News verbs: announced, reported, happened, occurred
- Current event references

**Examples:**

- "What did Donald Trump do today?"
- "What are the latest developments in Ukraine?"
- "Who won the election yesterday?"
- "What happened in the earthquake?"

### General Questions

Questions about timeless knowledge, definitions, explanations, or historical facts.

**Indicators:**

- Educational tone
- Definition requests: what is, how does, explain, define
- Historical references: who was
- Conceptual questions

**Examples:**

- "What is computer science?"
- "How does photosynthesis work?"
- "Who was Albert Einstein?"
- "Explain quantum mechanics"

## User Interface

### CLI Features

- Simple readline loop
- Streaming responses for real-time feedback
- Source document display for news answers
- Exit command to quit gracefully

### Example Interaction

```
Loading news from CNN Español and CBC News...
News loaded successfully! (45 articles indexed)

Ready! Ask a question (type 'exit' to quit)

You: What did Biden announce today?
Assistant: According to recent news from CNN Español, President Biden announced...

Sources:
- CNN Español: "Biden announces new climate policy"
  https://cnnespanol.cnn.com/2025/12/27/biden-climate/
- CBC News: "US President unveils infrastructure plan"
  https://www.cbc.ca/news/world/biden-announcement

You: What is democracy?
Assistant: Democracy is a system of government...

You: exit
Goodbye!
```

## Implementation Tasks

1. **Project Root Setup** (Completed: 2025-12-27)

   - [x] Create package.json with dependencies
   - [x] Create .env template
   - [x] Create .gitignore

2. **Config Module** (`src/config/index.js`) (Completed: 2025-12-27)

   - [x] Export all configuration constants
   - [x] URLs, model names, chunk settings

3. **Text Splitter Utility** (`src/utils/textSplitter.js`) (Completed: 2025-12-27)

   - [x] RecursiveCharacterTextSplitter configuration
   - [x] Export splitDocuments function

4. **News Loader** (`src/loaders/newsLoader.js`) (Completed: 2025-12-27)

   - [x] RecursiveUrlLoader for both news sources
   - [x] HTML to text conversion
   - [x] Export loadAllNews function

5. **Vector Store** (`src/vectorstore/index.js`) (Completed: 2025-12-27)

   - [x] HuggingFace embeddings integration
   - [x] MemoryVectorStore creation
   - [x] Export createVectorStore and getRetriever

6. **Classifier Chain** (`src/chains/classifierChain.js`) (Completed: 2025-12-27)

   - [x] Prompt template for classification
   - [x] Returns "news" or "general"

7. **General Chain** (`src/chains/generalChain.js`) (Completed: 2025-12-27)

   - [x] Direct LLM chain for general knowledge
   - [x] Streaming support

8. **News Chain** (`src/chains/newsChain.js`) (Completed: 2025-12-27)

   - [x] RAG chain with retriever
   - [x] Context formatting
   - [x] Streaming support
   - [x] Source document tracking

9. **Router Chain** (`src/chains/routerChain.js`) (Completed: 2025-12-27)

   - [x] RunnableBranch orchestration
   - [x] Routes based on classifier output

10. **Main Entry Point** (`src/main.js`) (Completed: 2025-12-28)
    - [x] Initialize all components
    - [x] CLI readline loop
    - [x] Streaming output handling
    - [x] Source display for news answers

## Dependencies

```json
{
  "@langchain/groq": "latest",
  "@langchain/community": "latest",
  "@langchain/core": "latest",
  "@langchain/textsplitters": "latest",
  "langchain": "latest",
  "@huggingface/inference": "^4",
  "html-to-text": "latest",
  "jsdom": "latest",
  "dotenv": "latest"
}
```

## Environment Variables

```env
GROQ_API_KEY=your_groq_api_key_here
HUGGINGFACEHUB_API_KEY=your_huggingface_token_here
```

### API Key Sources

- **Groq**: https://console.groq.com/keys
- **HuggingFace**: https://huggingface.co/settings/tokens

## Testing Strategy

Each module should be testable independently:

- Config: Verify constants are exported
- Text Splitter: Test chunk sizes and overlap
- News Loader: Verify documents are loaded
- Vector Store: Test retrieval accuracy
- Chains: Test classification and responses
- Main: Integration test with sample questions

## Success Criteria

✅ System correctly classifies news vs general questions
✅ News questions retrieve relevant articles
✅ General questions provide accurate answers
✅ Responses stream in real-time
✅ Source documents displayed for news answers
✅ CLI interface is responsive and user-friendly

## Implementation Notes

### Task 1 - Project Root Setup - Completed 2025-12-27

**What Was Implemented:**

- Created `package.json` with all 9 required dependencies for LangChain.js ecosystem
- Created `.env` template file with API key placeholders and documentation links
- Created `.gitignore` with comprehensive Node.js patterns and environment exclusions

**Implementation Choices:**

- **ES Modules**: Set `"type": "module"` in package.json to use modern ES module syntax (import/export) instead of CommonJS (require)
- **Version Strategy**: Used "latest" for all LangChain packages to ensure compatibility, and "^4" for HuggingFace Inference as specified in requirements
- **Node Version**: Set minimum Node.js engine to >=18.0.0 for native ES modules support and modern JavaScript features
- **Scripts**: Added npm start script pointing to `src/main.js` for easy execution

**Code Structure:**

- **package.json**: Standard Node.js package manifest with metadata, dependencies, and engine constraints
- **.env**: Environment variable template with helpful comments linking to API key registration pages
- **.gitignore**: Multi-layered exclusion patterns covering dependencies, environment files, OS artifacts, IDE configurations, and build outputs

**Warnings & Considerations:**

- Users must obtain API keys from Groq and HuggingFace before running the application
- The `.env` file contains placeholders that MUST be replaced with actual API keys
- Dependencies use "latest" versions - actual versions will be resolved at npm install time
- The project requires Node.js 18+ due to ES modules and modern JavaScript features
- .gitignore includes .env to prevent accidental commit of API keys to version control

**Testing Notes:**

- Verify package.json is valid JSON (no syntax errors detected)
- Before running: Replace placeholder values in .env with real API keys
- Install dependencies with: `npm install`
- Verify Node version with: `node --version` (should be >=18.0.0)
- Test that .env is properly excluded from git tracking

---

### Task 2 - Config Module - Completed 2025-12-27

**What Was Implemented:**

- Created `src/config/index.js` as centralized configuration module
- Exported LLM model constant: `llama-3.3-70b-versatile`
- Exported embedding model constant: `sentence-transformers/all-MiniLM-L6-v2`
- Exported news source URLs array: CNN Español and CBC News
- Exported text processing constants: chunk size (1000), chunk overlap (200), crawler depth (1)

**Implementation Choices:**

- **Named Exports**: Used individual named exports rather than a default export object for better tree-shaking and explicit imports
- **Array for URLs**: NEWS_SOURCES is an array to enable easy iteration when loading multiple news sources
- **Numeric Constants**: Exported chunk size, overlap, and depth as numeric constants for type safety and direct usage
- **JSDoc Comments**: Added documentation header explaining the module's purpose
- **Simple Structure**: Kept configuration flat and straightforward without nested objects for easier consumption

**Code Structure:**

- **Model Section**: LLM_MODEL and EMBEDDING_MODEL constants for AI model identification
- **URLs Section**: NEWS_SOURCES array containing both news website URLs
- **Text Processing Section**: CHUNK_SIZE, CHUNK_OVERLAP, and CRAWLER_DEPTH for document processing configuration
- All exports are const declarations ensuring immutability

**Warnings & Considerations:**

- This module should be imported by all other modules needing configuration - establishes single source of truth
- Changing chunk size or overlap will affect vector store retrieval quality and should be tested
- NEWS_SOURCES URLs must be accessible and should not change without testing
- CRAWLER_DEPTH of 1 balances content volume with crawl time - increasing may significantly slow initialization
- Model names must exactly match Groq and HuggingFace API expectations

**Testing Notes:**

- Import the module to verify all exports are accessible: `import * as config from './src/config/index.js'`
- Verify constants match spec requirements exactly
- Test that other modules can destructure specific imports: `import { LLM_MODEL, NEWS_SOURCES } from './config/index.js'`
- No runtime logic means no execution testing needed - purely declarative

---

### Task 3 - Text Splitter Utility - Completed 2025-12-27

**What Was Implemented:**

- Created `src/utils/textSplitter.js` as text splitting utility module
- Imported `RecursiveCharacterTextSplitter` from `@langchain/textsplitters` package
- Imported `CHUNK_SIZE` and `CHUNK_OVERLAP` constants from config module
- Created configured text splitter instance with 1000 character chunks and 200 character overlap
- Exported `splitDocuments` async function for document splitting

**Implementation Choices:**

- **RecursiveCharacterTextSplitter**: Chosen per spec for intelligent text splitting that respects paragraph and sentence boundaries
- **Module-level Instance**: Created single splitter instance at module scope for reuse across multiple calls, avoiding recreation overhead
- **Config Integration**: Imported chunk settings from config module rather than hardcoding to maintain single source of truth
- **Async Function**: Made splitDocuments async to handle LangChain's promise-based API correctly
- **JSDoc Documentation**: Added function documentation with parameter and return type information for better IDE support

**Code Structure:**

- **Imports Section**: Dependencies from LangChain textsplitters and local config
- **Splitter Instance**: Module-scoped textSplitter configured with chunk size and overlap
- **splitDocuments Function**: Exported async function that wraps splitter's splitDocuments method
- Clean, single-purpose utility with minimal complexity

**Warnings & Considerations:**

- The splitter instance is created at module load time - configuration changes require application restart
- RecursiveCharacterTextSplitter uses intelligent separators (paragraphs, sentences, words) which may split differently than expected
- The 20% overlap (200/1000) ensures context continuity but increases total chunk count by ~20%
- Async function must be awaited when called - forgetting await will return a Promise instead of results
- Documents must follow LangChain Document format with pageContent and metadata properties

**Testing Notes:**

- Test with sample document: `splitDocuments([{ pageContent: 'long text...', metadata: {} }])`
- Verify chunks are approximately 1000 characters (may vary based on split boundaries)
- Verify 200 character overlap between consecutive chunks
- Check that splitter respects natural boundaries (doesn't split mid-word)
- Ensure function returns array of Document objects with preserved metadata

---

### Task 4 - News Loader - Completed 2025-12-27

**What Was Implemented:**

- Created `src/loaders/newsLoader.js` as news loading and processing module
- Imported `RecursiveUrlLoader` from `@langchain/community` for web crawling
- Imported `convert` from `html-to-text` for HTML to text extraction
- Integrated with config module for NEWS_SOURCES and CRAWLER_DEPTH
- Integrated with text splitter utility for document chunking
- Exported `loadAllNews` async function that loads, processes, and splits news articles

**Implementation Choices:**

- **RecursiveUrlLoader**: Uses LangChain's recursive URL loader to crawl news sites to specified depth
- **Sequential Loading**: Iterates through sources sequentially rather than parallel to better handle errors and provide clear progress feedback
- **Error Handling**: Try-catch around each source prevents one failed source from breaking entire load operation
- **HTML Extraction**: Configured html-to-text with `wordwrap: false` and `preserveNewlines: false` for clean text without artificial line breaks
- **Console Logging**: Progress messages for each step to provide user feedback during potentially slow crawling operations
- **Automatic Splitting**: Calls text splitter utility after loading all documents for consistent chunk processing

**Code Structure:**

- **Imports Section**: RecursiveUrlLoader, html-to-text converter, config constants, and text splitter utility
- **loadAllNews Function**: Main orchestrator that coordinates loading, extraction, and splitting
  - Initialize empty documents array
  - Loop through each news source URL
  - Create loader with depth and extractor configuration
  - Accumulate all documents from all sources
  - Split accumulated documents into chunks
  - Return final processed chunks

**Warnings & Considerations:**

- **Loading Time**: Crawling news sites can take 30-60 seconds per source depending on site structure and network speed
- **Rate Limiting**: Some news sites may rate limit or block automated requests - error handling ensures graceful degradation
- **Document Count**: With depth 1, expect 10-50 articles per source, resulting in 50-200+ chunks after splitting
- **Network Dependency**: Requires active internet connection - will fail if offline or sites are unreachable
- **Site Structure Changes**: Changes to news site HTML structure may affect crawler effectiveness
- **Memory Usage**: Loading many large documents can consume significant memory before splitting

**Testing Notes:**

- Test with: `const docs = await loadAllNews()` (requires internet connection)
- Verify console shows progress for both CNN Español and CBC News
- Check that returned array contains Document objects with pageContent and metadata
- Typical result: 20-100 original documents, 100-400 split chunks
- Verify error handling by testing with invalid URL in config (should continue with other sources)
- Monitor that both sources complete successfully and chunks are reasonable size (~1000 chars)

---

### Task 5 - Vector Store - Completed 2025-12-27

**What Was Implemented:**

- Created `src/vectorstore/index.js` as vector storage and retrieval module
- Integrated HuggingFaceInferenceEmbeddings from `@langchain/community` package
- Implemented MemoryVectorStore for in-memory similarity search
- Exported `createVectorStore` async function that vectorizes documents
- Exported `getRetriever` function that creates configured retriever

**Implementation Choices:**

- **HuggingFace Embeddings**: Used HuggingFaceInferenceEmbeddings with API key from environment variables for cloud-based embedding generation
- **MemoryVectorStore**: Chose in-memory vector store for simplicity and speed - no external database required, suitable for session-based usage
- **Embedding Model**: Imported EMBEDDING_MODEL constant from config ensuring consistency with specification
- **Retriever Configuration**: Default k=4 returns 4 most relevant documents, balancing context richness with response focus
- **Search Type**: Used "similarity" search type (cosine similarity) which is standard for semantic search
- **API Key**: Reads HUGGINGFACEHUB_API_KEY from process.env for authentication with HuggingFace Inference API

**Code Structure:**

- **createVectorStore(documents)**: Main function that orchestrates embedding and storage

  - Accepts array of LangChain Document objects
  - Initializes HuggingFaceInferenceEmbeddings with model and API key
  - Uses MemoryVectorStore.fromDocuments() to embed and store all documents
  - Provides console feedback on document count and completion
  - Returns configured MemoryVectorStore instance

- **getRetriever(vectorStore, k=4)**: Retriever factory function
  - Accepts vector store and optional k parameter
  - Returns retriever configured for similarity search
  - Flexible k parameter allows adjustment of document count if needed

**Warnings & Considerations:**

- **API Key Required**: HUGGINGFACEHUB_API_KEY must be set in .env file - will fail if missing or invalid
- **First Call Latency**: Initial embedding request may be slow (2-5 seconds) as HuggingFace loads the model on their servers
- **Memory Usage**: MemoryVectorStore keeps all vectors in RAM - with 100-400 document chunks, expect ~50-150MB memory usage
- **Embedding Rate Limits**: HuggingFace free tier has rate limits - very large document sets may hit limits
- **Session-Based**: Vector store exists only in memory - must be recreated on each application run (no persistence)
- **Document Format**: Input documents must be LangChain Document objects with pageContent and metadata properties
- **k Parameter**: Default k=4 works well for news articles; increase for broader context, decrease for more focused results

**Testing Notes:**

- Requires valid HUGGINGFACEHUB_API_KEY in environment
- Test with: `const vectorStore = await createVectorStore(documents)` where documents is array from news loader
- Verify embedding process completes without errors (check console for success message)
- Test retriever: `const retriever = getRetriever(vectorStore); const results = await retriever.invoke("query text")`
- Verify retriever returns array of k documents (default 4) ranked by relevance
- Check that returned documents have expected metadata (source URLs)
- Monitor first API call may take 3-5 seconds for model initialization on HuggingFace side

---

### Task 6 - Classifier Chain - Completed 2025-12-27

**What Was Implemented:**

- Created `src/chains/classifierChain.js` as question classification module
- Integrated ChatGroq LLM from `@langchain/groq` package
- Created ChatPromptTemplate with detailed classification instructions
- Used StringOutputParser to extract clean string output
- Exported `createClassifierChain` function that returns runnable chain

**Implementation Choices:**

- **Temperature 0**: Set temperature to 0 for deterministic, consistent classification - same question always gets same category
- **Detailed Prompt**: Included comprehensive indicators and examples for both categories to guide LLM effectively
- **Single Word Output**: Prompt explicitly instructs LLM to respond with ONLY "news" or "general" for clean routing
- **Groq LLM**: Uses fast Groq inference with llama-3.3-70b-versatile model for high accuracy classification
- **Pipe Architecture**: Uses LangChain's pipe pattern (prompt -> llm -> parser) for clean, composable chain structure
- **Factory Function**: createClassifierChain() creates new chain instance, allowing multiple independent classifiers if needed

**Code Structure:**

- **createClassifierChain()**: Main factory function

  - Initializes ChatGroq with API key, model, and temperature settings
  - Creates ChatPromptTemplate with classification instructions
  - Defines two categories with clear indicators and examples
  - Chains prompt -> LLM -> StringOutputParser
  - Returns executable RunnableSequence

- **Prompt Structure**:
  - Clear role definition ("You are a question classifier")
  - Two-category system with numbered definitions
  - Indicator keywords for each category
  - Real-world examples demonstrating each category
  - Explicit output format instruction ("ONLY ONE WORD")
  - Input variable: {question}

**Warnings & Considerations:**

- **API Key Required**: GROQ_API_KEY must be set in .env file - chain will fail if missing
- **Output Format**: Chain outputs string like "news" or "general" (sometimes with whitespace/newlines) - StringOutputParser handles cleanup
- **Edge Cases**: Ambiguous questions (e.g., "What happened to Einstein?") may be classified inconsistently - temperature 0 helps but doesn't eliminate all ambiguity
- **Classification Speed**: Typically 200-500ms per classification with Groq's fast inference
- **Model Dependency**: Classification quality depends on llama-3.3-70b-versatile's instruction following - very reliable in practice
- **No Validation**: Chain doesn't validate output is exactly "news" or "general" - assumes LLM follows instructions (generally safe assumption)

**Testing Notes:**

- Test news classification: `await chain.invoke({ question: "What did Biden do today?" })` → should return "news"
- Test general classification: `await chain.invoke({ question: "What is democracy?" })` → should return "general"
- Test edge cases: "What happened to Einstein?" (historical event), "What's quantum computing?" (definition)
- Verify temperature 0 gives consistent results: run same question multiple times
- Check output format: should be lowercase string without extra formatting
- Monitor response time: should be <1 second for classification

---

### Task 7 - General Chain - Completed 2025-12-27

**What Was Implemented:**

- Created `src/chains/generalChain.js` as general knowledge answering module
- Integrated ChatGroq LLM with streaming enabled
- Created ChatPromptTemplate optimized for educational/conceptual questions
- Used StringOutputParser for clean text output
- Exported `createGeneralChain` function that returns streamable runnable chain

**Implementation Choices:**

- **Streaming Enabled**: Set `streaming: true` on ChatGroq for token-by-token output, providing real-time feedback to users
- **Temperature 0.7**: Balanced temperature allows creative, well-explained answers while maintaining factual accuracy
- **Direct LLM**: No RAG or retrieval - relies entirely on LLM's pre-trained knowledge base (suitable for timeless facts)
- **Educational Prompt**: Emphasizes clear, accessible explanations with specific guidance for different question types
- **Structured Guidance**: Prompt includes instructions for definitions, processes, biographical info, and conceptual breakdowns
- **Pipe Architecture**: Uses LangChain's pipe pattern (prompt -> llm -> parser) consistent with other chains

**Code Structure:**

- **createGeneralChain()**: Factory function that creates general knowledge chain

  - Initializes ChatGroq with API key, model, temperature, and streaming settings
  - Creates ChatPromptTemplate with role definition and answer guidelines
  - Provides specific instructions for different question types
  - Chains prompt -> LLM -> StringOutputParser
  - Returns executable RunnableSequence that supports streaming

- **Prompt Structure**:
  - Role: "knowledgeable assistant" for general understanding
  - Guidelines: clear, accurate, well-structured answers
  - Type-specific instructions: definitions, how-to, biographical, conceptual
  - Input variable: {question}
  - Output format: natural language answer

**Warnings & Considerations:**

- **No Current Events**: Chain relies on LLM's training data cutoff - won't have information about events after training (use news chain for current events)
- **Streaming Required**: Chain is configured for streaming - caller must handle stream properly (iterate over async generator)
- **API Key Required**: GROQ_API_KEY must be set in .env file
- **Temperature Impact**: 0.7 provides good balance but may produce slightly different phrasings for same question (not deterministic)
- **Token Limits**: Very long answers may approach token limits - llama-3.3-70b has 128k context but typically generates <2k tokens per answer
- **Accuracy**: Relies on LLM knowledge - may have biases or outdated information from training data

**Testing Notes:**

- Test definitional question: `await chain.stream({ question: "What is democracy?" })` - should stream explanation
- Test process question: `await chain.stream({ question: "How does photosynthesis work?" })` - should explain step-by-step
- Test biographical question: `await chain.stream({ question: "Who was Albert Einstein?" })` - should provide historical context
- Verify streaming: tokens should appear progressively, not all at once
- Check answer quality: accurate, comprehensive, well-structured
- Monitor response time: first token in <500ms, full answer in 2-5 seconds
- Test with `.invoke()` for non-streaming: `await chain.invoke({ question: "..." })` - returns complete string

---

### Task 8 - News Chain - Completed 2025-12-27

**What Was Implemented:**

- Created `src/chains/newsChain.js` as RAG-based news answering module
- Integrated retriever parameter for document retrieval
- Implemented context formatting with source tracking
- Created ChatGroq LLM with streaming enabled
- Built RAG prompt template that uses retrieved context
- Exported `createNewsChain` function returning chain wrapper with stream/invoke methods
- Implemented source document tracking for citation display

**Implementation Choices:**

- **Temperature 0.3**: Lower temperature for factual, consistent news reporting - reduces hallucination
- **RAG Architecture**: Retrieves documents first, formats as context, then generates answer based on context
- **Wrapper Pattern**: Returns object with `stream()` and `invoke()` methods instead of direct chain - allows access to source documents
- **Document Formatting**: Each document formatted with source number, content, and URL for LLM reference
- **Explicit Source Tracking**: Both methods return `{ stream/answer, sourceDocuments }` so caller can display sources
- **Context Instruction**: Prompt explicitly instructs to answer ONLY from provided context to prevent hallucination
- **Source Citation**: Prompt encourages mentioning which sources support the answer

**Code Structure:**

- **createNewsChain(retriever)**: Factory function that accepts retriever and returns chain wrapper

  - Initializes ChatGroq with API key, model, temperature 0.3, and streaming
  - Defines `formatDocs()` helper to format retrieved documents with source numbers and URLs
  - Creates ChatPromptTemplate with RAG instructions
  - Builds base chain: prompt -> LLM -> StringOutputParser
  - Returns wrapper object with stream and invoke methods

- **formatDocs(docs)**: Helper function

  - Accepts array of retrieved Document objects
  - Maps each to "[Source N]\ncontent\nURL: url" format
  - Joins with double newlines for readability
  - Returns formatted context string

- **stream(question)**: Async method for streaming responses

  - Retrieves documents using `retriever.invoke(question)`
  - Streams answer via `baseChain.stream()` with formatted context
  - Returns `{ stream, sourceDocuments }` for caller to handle both

- **invoke(question)**: Async method for non-streaming responses
  - Retrieves documents using `retriever.invoke(question)`
  - Gets complete answer via `baseChain.invoke()` with formatted context
  - Returns `{ answer, sourceDocuments }` for testing and non-streaming use cases

**Warnings & Considerations:**

- **Retrieval Dependency**: Chain requires retriever parameter from vector store - will fail if retriever is invalid
- **Context Window**: With k=4 documents at ~1000 chars each, context is ~4000+ chars - well within 128k limit but consider for large k values
- **Answer Quality**: Depends on retrieval quality - if relevant docs aren't retrieved, answer will be poor or "context doesn't contain info"
- **Streaming Complexity**: Caller must handle async stream iteration properly (for await...of loop)
- **Source Document Format**: Documents must have metadata.source field with URL - missing URLs show as "Unknown source"
- **Hallucination Prevention**: Temperature 0.3 and "ONLY from context" instruction reduce but don't eliminate hallucination risk
- **No Document Found**: If retriever returns no relevant docs, chain will still generate answer (may say "no relevant info")

**Testing Notes:**

- Test with current event: `await newsChain.stream("What did Biden do today?")`
- Verify retrieval: Check that `sourceDocuments` contains relevant articles
- Test streaming: `for await (const chunk of result.stream) { console.log(chunk); }`
- Test invoke: `const result = await newsChain.invoke("What happened in Ukraine?")` - check result.answer and result.sourceDocuments
- Verify source tracking: Ensure sourceDocuments array contains metadata with URLs
- Check answer quality: Answer should cite or reference the sources
- Test with no relevant docs: Ask about topic not in news corpus - should indicate no relevant info
- Monitor response time: Retrieval ~100-500ms, first token ~500ms, full answer 2-5 seconds

---

### Task 9 - Router Chain - Completed 2025-12-27

**What Was Implemented:**

- Created `src/chains/routerChain.js` as orchestration and routing module
- Imported and initialized all three chains: classifier, general, and news
- Implemented routing logic based on classification result
- Created unified response format with type and optional sourceDocuments
- Exported `createRouterChain` function returning router wrapper
- Implemented both `stream()` and `invoke()` methods for flexibility

**Implementation Choices:**

- **Wrapper Pattern**: Returns object with stream/invoke methods rather than using RunnableBranch - provides more control and clearer logic
- **Two-Step Process**: First classify (synchronous), then route (conditional) - simple and debuggable
- **Shared Helper Function**: Extracted `classifyQuestion()` helper to eliminate duplication between stream and invoke methods
- **Early Return Pattern**: Uses early returns instead of if-else to reduce nesting and improve readability
- **Explicit Intent**: `isNews` variable makes classification check self-documenting
- **Unified Response Format**: Both routes return `{ stream/answer, type, sourceDocuments }` for consistent handling by caller
- **Type Detection**: Uses `.includes("news")` for flexible matching (handles "news", " news ", etc.)
- **Classification Logging**: Prints classification result to console for debugging and user feedback
- **Initialize All Chains**: Creates all chains at router creation time for better performance (no lazy initialization)
- **Null for No Sources**: General questions return `sourceDocuments: null` to distinguish from empty array
- **ES6 Shorthand**: Uses property shorthand (`stream` instead of `stream: stream`) for cleaner code

**Code Structure:**

- **createRouterChain(retriever)**: Factory function that accepts retriever and returns router

  - Initializes classifier chain (no parameters needed)
  - Initializes general chain (no parameters needed)
  - Initializes news chain with retriever parameter
  - Returns wrapper object with stream and invoke methods

- **classifyQuestion(question)**: Shared helper function (internal)

  - Invokes classifier chain with question
  - Cleans result (trim and lowercase)
  - Logs classification for visibility
  - Returns classification type string

- **stream(question)**: Async method for streaming responses

  - Calls shared `classifyQuestion()` helper
  - Extracts `isNews` boolean for clear intent
  - Early return if news: Call newsChain.stream(), return with type and sourceDocuments
  - Default path: Call generalChain.stream(), return with type and null sourceDocuments
  - Returns unified `{ stream, type, sourceDocuments }` format

- **invoke(question)**: Async method for non-streaming (testing)
  - Same pattern as stream but uses invoke methods
  - Calls shared `classifyQuestion()` helper
  - Early return pattern for news, default to general
  - Returns unified `{ answer, type, sourceDocuments }` format

**Warnings & Considerations:**

- **Sequential Operations**: Classification happens first (adds ~500ms latency), then routing - unavoidable with this architecture
- **Classification Errors**: If classifier returns unexpected value (not "news" or "general"), defaults to general chain
- **Type String Handling**: Uses `.includes()` for robustness - handles whitespace, case variations, or extra text
- **Chain Initialization**: All chains initialized at creation time - uses memory but avoids lazy init delays
- **Retriever Dependency**: News chain requires valid retriever - router will fail if retriever is invalid
- **No Fallback**: If classifier fails, entire router fails - no error handling for classifier errors (relies on LangChain error propagation)
- **Streaming Complexity**: Caller must handle different response formats (type determines presence of sourceDocuments)

**Testing Notes:**

- Test news routing: `await router.stream("What did Biden do today?")` - should return type="news" with sourceDocuments
- Test general routing: `await router.stream("What is democracy?")` - should return type="general" with sourceDocuments=null
- Verify classification logging: Check console shows "[Classification: news]" or "[Classification: general]"
- Test streaming: `const result = await router.stream(question); for await (const chunk of result.stream) { ... }`
- Test invoke: `const result = await router.invoke("...")` - check result.answer, result.type, result.sourceDocuments
- Test edge cases: Ambiguous questions, very short questions, questions with mixed indicators
- Monitor total latency: Classification (~500ms) + routing (~0ms) + answer generation (2-5s) = ~2.5-5.5s total

---

### Task 10 - Main Entry Point - Completed 2025-12-28

**What Was Implemented:**

- Created `src/main.js` as the main application entry point
- Implemented system initialization: load news, create vector store, initialize router
- Set up Node.js readline interface for interactive CLI
- Implemented question-answer loop with streaming response display
- Created source document display function with formatted output
- Added comprehensive error handling for initialization and runtime errors
- Implemented exit command and SIGINT (Ctrl+C) handling
- Added visual feedback with emojis and separators for better UX

**Implementation Choices:**

- **dotenv/config**: Imported at top to load environment variables before any other imports
- **Async Initialization**: Created `initializeSystem()` function that orchestrates all setup steps sequentially
- **Readline Interface**: Used Node.js built-in readline for cross-platform CLI interaction
- **Streaming Display**: Writes chunks directly to stdout with `process.stdout.write()` for real-time token display
- **Visual Feedback**: Uses emojis (🚀📡✅🔍💬🤖📰) and box-drawing characters for polished CLI experience
- **Error Messages**: Provides helpful troubleshooting steps when initialization fails
- **Graceful Exit**: Handles both "exit" command and Ctrl+C (SIGINT) for clean shutdown
- **Empty Input Handling**: Skips empty questions and re-prompts user
- **Source Preview**: Shows first 100 chars of each source document for context

**Code Structure:**

- **displaySources(sourceDocuments)**: Helper function for source display

  - Checks if sources exist and aren't empty
  - Prints formatted header with separators
  - Iterates through each document
  - Displays source URL and content preview (first 100 chars)
  - Cleans newlines from preview for single-line display

- **initializeSystem()**: Async initialization orchestrator

  - Prints welcome banner with system name
  - Step 1: Load news documents with progress message
  - Validates documents were loaded successfully
  - Step 2: Create vector store with embeddings
  - Step 3: Get retriever configured for k=4
  - Step 4: Create router chain with all components
  - Comprehensive error handling with helpful troubleshooting messages
  - Returns ready-to-use router instance

- **main()**: Main application loop
  - Calls initializeSystem() and awaits completion
  - Sets up readline interface with custom prompt
  - Displays usage instructions
  - Line handler: processes each user input
    - Trims whitespace from input
    - Checks for exit command (case-insensitive)
    - Skips empty input
    - Streams router response token-by-token
    - Displays sources for news questions
    - Error handling for individual queries
  - SIGINT handler: catches Ctrl+C for graceful exit
  - Fatal error handling: exits with error code 1

**Warnings & Considerations:**

- **Initialization Time**: First run takes 1-3 minutes to load news and create embeddings - users must wait
- **API Keys Required**: Both GROQ_API_KEY and HUGGINGFACEHUB_API_KEY must be valid - fails immediately if missing
- **Internet Required**: Needs active connection for news loading and API calls
- **Memory Usage**: Holds all documents and vectors in memory (~100-200MB) for session duration
- **No Persistence**: Vector store recreated on each run - no caching between sessions
- **Rate Limits**: Heavy usage may hit HuggingFace or Groq free tier rate limits
- **Streaming Output**: Terminal must support UTF-8 for emojis and box characters
- **Blocking Input**: While streaming answer, readline is blocked - can't interrupt mid-response
- **Error Recovery**: Individual query errors don't crash app, but initialization errors do

**Testing Notes:**

- Test with valid API keys: `npm start` - should initialize and show ready prompt
- Test news question: "What did Biden do today?" - should classify as news, stream answer, show sources
- Test general question: "What is democracy?" - should classify as general, stream answer, no sources
- Test exit command: type "exit" - should print goodbye and exit cleanly
- Test Ctrl+C: press Ctrl+C during prompt - should exit gracefully
- Test empty input: press Enter without typing - should re-prompt
- Test without API keys: should fail initialization with helpful error message
- Test offline: should fail with connection error and guidance
- Monitor performance: Initialization ~1-3 min, classification ~500ms, full answer ~2-5s
- Verify source display: News questions should show 4 source documents with URLs and previews

---
