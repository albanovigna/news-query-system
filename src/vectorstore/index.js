/**
 * Vector Store Module
 * Creates and manages the vector store for semantic search on news articles
 */

import { HuggingFaceInferenceEmbeddings } from "@langchain/community/embeddings/hf";
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { EMBEDDING_MODEL } from "../config/index.js";

/**
 * Create a vector store from documents using HuggingFace embeddings
 * @param {Array} documents - Array of LangChain Document objects to vectorize
 * @returns {Promise<MemoryVectorStore>} Vector store with embedded documents
 */
export async function createVectorStore(documents) {
  console.log(
    `Creating vector store with ${documents.length} document chunks...`
  );

  // Initialize HuggingFace embeddings with configured model
  const embeddings = new HuggingFaceInferenceEmbeddings({
    apiKey: process.env.HUGGINGFACEHUB_API_KEY,
    model: EMBEDDING_MODEL,
  });

  // Create vector store from documents
  const vectorStore = await MemoryVectorStore.fromDocuments(
    documents,
    embeddings
  );

  console.log("Vector store created successfully!");
  return vectorStore;
}

/**
 * Get a retriever configured for optimal news article retrieval
 * @param {MemoryVectorStore} vectorStore - The vector store to create retriever from
 * @param {number} k - Number of documents to retrieve (default: 4)
 * @returns {VectorStoreRetriever} Configured retriever for similarity search
 */
export function getRetriever(vectorStore, k = 4) {
  return vectorStore.asRetriever({
    k, // Return top k most relevant documents
    searchType: "similarity", // Use cosine similarity search
  });
}
