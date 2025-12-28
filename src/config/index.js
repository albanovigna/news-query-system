/**
 * Configuration Module
 * Centralized configuration for the News Query System
 */

// Model Configuration
export const LLM_MODEL = "llama-3.3-70b-versatile";
export const EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2";

// News Source URLs
export const NEWS_SOURCES = [
  "https://cnnespanol.cnn.com/",
  "https://www.cbc.ca/news",
];

// Text Processing Configuration
export const CHUNK_SIZE = 1000;
export const CHUNK_OVERLAP = 200;
export const CRAWLER_DEPTH = 1;
