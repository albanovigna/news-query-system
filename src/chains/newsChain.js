/**
 * News Chain Module
 * RAG-based chain for answering questions using retrieved news articles
 */

import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { LLM_MODEL } from "../config/index.js";

/**
 * Create a news RAG chain that retrieves and uses news articles to answer questions
 * @param {VectorStoreRetriever} retriever - Configured retriever from vector store
 * @returns {Object} Chain object with stream and invoke methods that return answers and source documents
 */
export function createNewsChain(retriever) {
  // Initialize Groq LLM with streaming enabled
  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: LLM_MODEL,
    temperature: 0.3, // Lower temperature for factual news reporting
    streaming: true,
  });

  // Format retrieved documents into context string
  const formatDocs = (docs) => {
    return docs
      .map((doc, i) => {
        const source = doc.metadata.source || "Unknown source";
        return `[Source ${i + 1}]\n${doc.pageContent}\nURL: ${source}`;
      })
      .join("\n\n");
  };

  // RAG prompt template
  const prompt =
    ChatPromptTemplate.fromTemplate(`You are a news assistant helping users understand current events. Answer the question based ONLY on the provided context from recent news articles.

Context from news sources:
{context}

Question: {question}

Provide a clear, factual answer based on the news articles above. If the context doesn't contain relevant information, say so. When appropriate, mention which sources support your answer.

Answer:`);

  // Create base chain (prompt -> llm -> parser)
  const baseChain = prompt.pipe(llm).pipe(new StringOutputParser());

  // Return chain wrapper with document tracking
  return {
    /**
     * Stream answer with source document tracking
     * @param {string} question - User's question
     * @returns {Promise<Object>} Object with stream and sourceDocuments
     */
    async stream(question) {
      // Retrieve relevant documents
      const docs = await retriever.invoke(question);

      // Stream answer with formatted context
      const stream = await baseChain.stream({
        context: formatDocs(docs),
        question: question,
      });

      return {
        stream,
        sourceDocuments: docs,
      };
    },

    /**
     * Invoke chain without streaming (for testing)
     * @param {string} question - User's question
     * @returns {Promise<Object>} Object with answer and sourceDocuments
     */
    async invoke(question) {
      // Retrieve relevant documents
      const docs = await retriever.invoke(question);

      // Get complete answer
      const answer = await baseChain.invoke({
        context: formatDocs(docs),
        question: question,
      });

      return {
        answer,
        sourceDocuments: docs,
      };
    },
  };
}
