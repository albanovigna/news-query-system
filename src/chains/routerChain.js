/**
 * Router Chain Module
 * Routes questions to appropriate chain based on classification
 */

import { createClassifierChain } from "./classifierChain.js";
import { createGeneralChain } from "./generalChain.js";
import { createNewsChain } from "./newsChain.js";

/**
 * Create a router that classifies questions and routes to appropriate chain
 * @param {VectorStoreRetriever} retriever - Configured retriever for news chain
 * @returns {Object} Router object with stream and invoke methods
 */
export function createRouterChain(retriever) {
  // Initialize all chains
  const classifierChain = createClassifierChain();
  const generalChain = createGeneralChain();
  const newsChain = createNewsChain(retriever);

  /**
   * Shared helper: Classify question and log result
   * @param {string} question - User's question
   * @returns {Promise<string>} Classification type ("news" or "general")
   */
  async function classifyQuestion(question) {
    const classification = await classifierChain.invoke({ question });
    const type = classification.trim().toLowerCase();
    console.log(`\n[Classification: ${type}]`);
    return type;
  }

  return {
    /**
     * Stream answer by first classifying then routing to appropriate chain
     * @param {string} question - User's question
     * @returns {Promise<Object>} Object with stream, type, and optional sourceDocuments
     */
    async stream(question) {
      // Step 1: Classify the question
      const type = await classifyQuestion(question);
      const isNews = type.includes("news");

      // Step 2: Route to news chain if classified as news
      if (isNews) {
        const result = await newsChain.stream(question);
        return {
          stream: result.stream,
          type: "news",
          sourceDocuments: result.sourceDocuments,
        };
      }

      // Default: Route to general chain
      const stream = await generalChain.stream({ question });
      return {
        stream,
        type: "general",
        sourceDocuments: null,
      };
    },

    /**
     * Invoke without streaming (for testing)
     * @param {string} question - User's question
     * @returns {Promise<Object>} Object with answer, type, and optional sourceDocuments
     */
    async invoke(question) {
      // Step 1: Classify the question
      const type = await classifyQuestion(question);
      const isNews = type.includes("news");

      // Step 2: Route to news chain if classified as news
      if (isNews) {
        const result = await newsChain.invoke(question);
        return {
          answer: result.answer,
          type: "news",
          sourceDocuments: result.sourceDocuments,
        };
      }

      // Default: Route to general chain
      const answer = await generalChain.invoke({ question });
      return {
        answer,
        type: "general",
        sourceDocuments: null,
      };
    },
  };
}
