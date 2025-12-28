/**
 * Text Splitter Utility
 * Configures and provides document splitting functionality
 */

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { CHUNK_SIZE, CHUNK_OVERLAP } from "../config/index.js";

// Create configured text splitter instance
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: CHUNK_SIZE,
  chunkOverlap: CHUNK_OVERLAP,
});

/**
 * Split documents into chunks based on configured size and overlap
 * @param {Array} documents - Array of documents to split
 * @returns {Promise<Array>} Array of split document chunks
 */
export async function splitDocuments(documents) {
  return await textSplitter.splitDocuments(documents);
}
