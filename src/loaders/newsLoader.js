/**
 * News Loader Module
 * Loads and processes news articles from multiple sources
 */

import { RecursiveUrlLoader } from "@langchain/community/document_loaders/web/recursive_url";
import { convert } from "html-to-text";
import { NEWS_SOURCES, CRAWLER_DEPTH } from "../config/index.js";
import { splitDocuments } from "../utils/textSplitter.js";

/**
 * Load news articles from all configured news sources
 * @returns {Promise<Array>} Array of split document chunks from all sources
 */
export async function loadAllNews() {
  console.log(`Loading news from ${NEWS_SOURCES.length} sources...`);

  const allDocuments = [];

  // Load from each news source
  for (const url of NEWS_SOURCES) {
    try {
      console.log(`Crawling: ${url}`);

      const loader = new RecursiveUrlLoader(url, {
        maxDepth: CRAWLER_DEPTH,
        extractor: (html) =>
          convert(html, {
            wordwrap: false,
            preserveNewlines: false,
          }),
      });

      const docs = await loader.load();
      console.log(`Loaded ${docs.length} documents from ${url}`);

      allDocuments.push(...docs);
    } catch (error) {
      console.error(`Error loading from ${url}:`, error.message);
    }
  }

  console.log(`Total documents loaded: ${allDocuments.length}`);

  // Split documents into chunks
  const splitDocs = await splitDocuments(allDocuments);
  console.log(`Split into ${splitDocs.length} chunks`);

  return splitDocs;
}
