# News Query System

## Overview

Node.js application using LangChain.js that classifies user questions and routes them to either a news RAG chain or general knowledge chain with streaming responses.

The system scrapes current news from multiple sources, indexes them in a vector store, and uses retrieval-augmented generation (RAG) to answer questions about current events. For general knowledge questions, it routes directly to the LLM.

## Technology Stack

| Component        | Choice                           | Rationale                                                                       |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------- |
| **LLM**          | Groq (`llama-3.3-70b-versatile`) | Free tier, 128k context window, fast inference, excellent instruction following |
| **Embeddings**   | HuggingFace (`all-MiniLM-L6-v2`) | Free tier, 384-dim vectors, optimized for semantic search                       |
| **Vector Store** | MemoryVectorStore                | No external DB needed, suitable for session-based usage                         |
| **Framework**    | LangChain.js                     | Composable chains, streaming support, RAG primitives                            |
| **Runtime**      | Node.js (ES modules)             | Native async/await, modern syntax                                               |

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          main.js (CLI)                          │
│  - Initializes system                                           │
│  - Readline loop for user input                                 │
│  - Streams responses to stdout                                  │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                        routerChain.js                           │
│  1. Classify question (news vs general)                         │
│  2. Route to appropriate chain                                  │
└──────────┬─────────────────────────────────────┬────────────────┘
           │                                     │
           ▼                                     ▼
┌─────────────────────────┐       ┌─────────────────────────────┐
│     newsChain.js        │       │     generalChain.js         │
│  - Retrieves documents  │       │  - Direct LLM call          │
│  - RAG with context     │       │  - No retrieval needed      │
│  - Returns sources      │       │  - Streaming response       │
└─────────────────────────┘       └─────────────────────────────┘
           │
           ▼
┌─────────────────────────┐       ┌─────────────────────────────┐
│   vectorstore/index.js  │◀──────│    loaders/newsLoader.js    │
│  - HuggingFace embed    │       │  - RecursiveUrlLoader       │
│  - Similarity search    │       │  - HTML to text conversion  │
└─────────────────────────┘       └─────────────────────────────┘
```

### Data Flow

1. **Initialization**: Load news → Split into chunks → Create embeddings → Store in vector store
2. **Query Processing**: User question → Classify → Route → Generate response (with sources if news)

## Configuration Decisions

These parameters were chosen based on the following rationale:

### Text Processing

| Parameter         | Value      | Rationale                                                                                                                    |
| ----------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Chunk Size**    | 1000 chars | Captures complete paragraphs with sufficient context. Smaller chunks lose context; larger chunks reduce retrieval precision. |
| **Chunk Overlap** | 200 chars  | 20% overlap prevents information loss at boundaries. Ensures key sentences aren't fragmented across chunks.                  |
| **Crawler Depth** | 1 level    | Scrapes homepage + all linked articles. Yields 10-50 articles per source without excessive crawl time.                       |

### Chain Parameters

| Parameter                     | Value | Rationale                                                                         |
| ----------------------------- | ----- | --------------------------------------------------------------------------------- |
| **Classifier Temperature**    | 0     | Deterministic classification. Same question always routes the same way.           |
| **News Chain Temperature**    | 0.3   | Low creativity for factual news reporting. Reduces hallucination risk.            |
| **General Chain Temperature** | 0.7   | Balanced creativity for explanatory, educational answers.                         |
| **Retriever k**               | 4     | Returns 4 most relevant documents. Balances context richness with response focus. |

### News Sources

| Source          | URL                               | Notes                            |
| --------------- | --------------------------------- | -------------------------------- |
| **CNN Español** | `https://cnnespanol.cnn.com/lite` | Lite version for faster scraping |
| **CBC News**    | `https://www.cbc.ca/lite/news`    | Lite version for faster scraping |
| **BBC News**    | `https://www.bbc.com/news`        | Global English news coverage     |

These sources provide diverse coverage (Spanish, Canadian, British) with structured HTML for reliable scraping.

## Classification Logic

The classifier determines whether a question requires current news context or general knowledge.

### News Questions

Questions about **current events**, **time-sensitive information**, or **recent happenings**.

**Indicators:**

- Temporal keywords: today, yesterday, recent, latest, current, breaking, now
- News verbs: announced, reported, happened, occurred
- References to ongoing events

**Examples:**

- "What did Donald Trump do today?"
- "What are the latest developments in Ukraine?"
- "Who won the election yesterday?"

### General Questions

Questions about **timeless knowledge**, **definitions**, **explanations**, or **historical facts**.

**Indicators:**

- Educational tone: what is, how does, explain, define
- Historical references: who was
- Conceptual questions

**Examples:**

- "What is computer science?"
- "How does photosynthesis work?"
- "Who was Albert Einstein?"

## Project Structure

```
news-query-system/
├── package.json
├── .env                    # API keys (not committed)
├── .gitignore
├── specs/
│   └── news-query-system.md
└── src/
    ├── main.js             # CLI entry point
    ├── config/
    │   └── index.js        # Centralized configuration
    ├── loaders/
    │   └── newsLoader.js   # News scraping and loading
    ├── vectorstore/
    │   └── index.js        # Embeddings and retrieval
    ├── chains/
    │   ├── classifierChain.js  # Question classification
    │   ├── newsChain.js        # RAG chain for news
    │   ├── generalChain.js     # Direct LLM chain
    │   └── routerChain.js      # Orchestration
    └── utils/
        └── textSplitter.js # Document chunking
```

## Setup

### Prerequisites

- Node.js >= 18.0.0
- API Keys:
  - [Groq API Key](https://console.groq.com/keys)
  - [HuggingFace Token](https://huggingface.co/settings/tokens)

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your API keys

# Run the application
npm start
```

### Environment Variables

```env
GROQ_API_KEY=your_groq_api_key_here
HUGGINGFACEHUB_API_KEY=your_huggingface_token_here
```

## Usage

### CLI Interaction

```
Loading news from sources...
News loaded successfully! (60 articles indexed)

Ready! Ask a question (type 'exit' to quit)

You: What did Biden announce today?
Assistant: According to recent news from CNN Español, President Biden announced...

Sources:
- CNN Español: "Biden announces new climate policy"
  https://cnnespanol.cnn.com/2025/12/27/biden-climate/

You: What is democracy?
Assistant: Democracy is a system of government...

You: exit
Goodbye!
```

### Expected Performance

| Phase                                      | Duration    |
| ------------------------------------------ | ----------- |
| Initialization (news loading + embeddings) | 1-3 minutes |
| Question classification                    | ~500ms      |
| Full answer (streaming)                    | 2-5 seconds |

## Troubleshooting

### Initialization Fails

| Error                            | Cause                  | Solution                            |
| -------------------------------- | ---------------------- | ----------------------------------- |
| `GROQ_API_KEY not set`           | Missing API key        | Add key to `.env` file              |
| `HUGGINGFACEHUB_API_KEY not set` | Missing API key        | Add key to `.env` file              |
| `Network error`                  | No internet connection | Check connectivity                  |
| `Rate limit exceeded`            | Too many API calls     | Wait and retry, or upgrade API tier |

### Runtime Issues

| Issue                   | Cause                     | Solution                                  |
| ----------------------- | ------------------------- | ----------------------------------------- |
| Slow first embedding    | HuggingFace model loading | Normal on first call, wait 3-5 seconds    |
| Irrelevant news answers | Poor retrieval            | Question may not match indexed content    |
| Classification errors   | Ambiguous question        | Rephrase with clearer temporal indicators |

### Memory Usage

The application holds all documents and vectors in memory (~100-200MB). For larger deployments, consider:

- Persistent vector store (Pinecone, Chroma)
- Document caching
- Incremental loading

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
