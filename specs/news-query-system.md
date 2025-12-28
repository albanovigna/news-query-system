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

4. **News Loader** (`src/loaders/newsLoader.js`)

   - RecursiveUrlLoader for both news sources
   - HTML to text conversion
   - Export loadAllNews function

5. **Vector Store** (`src/vectorstore/index.js`)

   - HuggingFace embeddings integration
   - MemoryVectorStore creation
   - Export createVectorStore and getRetriever

6. **Classifier Chain** (`src/chains/classifierChain.js`)

   - Prompt template for classification
   - Returns "news" or "general"

7. **General Chain** (`src/chains/generalChain.js`)

   - Direct LLM chain for general knowledge
   - Streaming support

8. **News Chain** (`src/chains/newsChain.js`)

   - RAG chain with retriever
   - Context formatting
   - Streaming support
   - Source document tracking

9. **Router Chain** (`src/chains/routerChain.js`)

   - RunnableBranch orchestration
   - Routes based on classifier output

10. **Main Entry Point** (`src/main.js`)
    - Initialize all components
    - CLI readline loop
    - Streaming output handling
    - Source display for news answers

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
