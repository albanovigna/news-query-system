# News Query System

A smart CLI assistant that answers questions using real-time news or general knowledge, powered by LangChain.js and Groq.

## How It Works

```
┌──────────────┐      ┌────────────────┐      ┌─────────────────┐
│  Your        │      │   Classifier   │      │   News Chain    │──▶ RAG + Sources
│  Question    │─────▶│   (news or     │─────▶│   or            │
│              │      │   general?)    │      │   General Chain │──▶ Direct LLM
└──────────────┘      └────────────────┘      └─────────────────┘
```

**News questions** → Searches scraped news articles (CNN, CBC, BBC) and answers with sources
**General questions** → Answers directly from LLM knowledge

## Quick Start

### 1. Get API Keys (Free)

- [Groq API Key](https://console.groq.com/keys) - For LLM inference
- [HuggingFace Token](https://huggingface.co/settings/tokens) - For embeddings

### 2. Setup

```bash
# Clone and install
git clone <repository-url>
cd news-query-system
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your API keys
```

### 3. Run

```bash
npm start
```

### 4. Ask Questions

```
Loading news from sources...
News loaded successfully! (60 articles indexed)

Ready! Ask a question (type 'exit' to quit)

You: What are the latest news about climate change?
Assistant: According to recent reports from BBC News...

Sources:
- BBC News: "Climate summit reaches new agreement"
  https://www.bbc.com/news/climate-summit

You: What is machine learning?
Assistant: Machine learning is a subset of artificial intelligence...

You: exit
Goodbye!
```

## Features

- **Smart Routing** - Automatically detects if your question needs current news or general knowledge
- **Real-time News** - Scrapes CNN Español, CBC News, and BBC News on startup
- **Source Citations** - Shows where news answers come from
- **Streaming Responses** - See answers appear in real-time
- **Free Tier Only** - Uses Groq + HuggingFace (no paid APIs required)

## Example Questions

| Type | Example | What Happens |
|------|---------|--------------|
| News | "What did the president announce today?" | Searches news corpus, returns with sources |
| News | "Latest developments in Ukraine?" | Searches news corpus, returns with sources |
| General | "What is quantum computing?" | Direct LLM response |
| General | "How does photosynthesis work?" | Direct LLM response |

## Project Structure

```
news-query-system/
├── src/
│   ├── main.js              # CLI entry point
│   ├── config/              # Configuration constants
│   ├── loaders/             # News scraping
│   ├── vectorstore/         # Embeddings & retrieval
│   ├── chains/              # LangChain chains
│   │   ├── classifierChain  # Question classification
│   │   ├── newsChain        # RAG for news
│   │   ├── generalChain     # Direct LLM
│   │   └── routerChain      # Orchestration
│   └── utils/               # Text processing
├── docs/
│   └── ARCHITECTURE.md      # Detailed architecture & decisions
├── AGENTS.md                # AI agent instructions
└── README.md                # You are here
```

## Tech Stack

| Component | Technology |
|-----------|------------|
| LLM | [Groq](https://groq.com/) (llama-3.3-70b) |
| Embeddings | [HuggingFace](https://huggingface.co/) (all-MiniLM-L6-v2) |
| Framework | [LangChain.js](https://js.langchain.com/) |
| Runtime | Node.js 18+ |

## Documentation

- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Detailed architecture, configuration rationale, and troubleshooting
- **[AGENTS.md](AGENTS.md)** - Instructions for AI coding assistants

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "GROQ_API_KEY not set" | Add your Groq API key to `.env` |
| "HUGGINGFACEHUB_API_KEY not set" | Add your HuggingFace token to `.env` |
| Slow startup (1-3 min) | Normal - loading news and creating embeddings |
| Irrelevant news answers | Try rephrasing with clearer keywords |

## Requirements

- Node.js >= 18.0.0
- Internet connection (for news loading and API calls)
- ~200MB RAM (for in-memory vector store)

## License

MIT
