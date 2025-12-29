/**
 * News Loader Module
 * Loads and processes news articles from multiple sources
 */

import { RecursiveUrlLoader } from "@langchain/community/document_loaders/web/recursive_url";
import { compile } from "html-to-text";
import { NEWS_SOURCES, CRAWLER_DEPTH } from "../config/index.js";
import { splitDocuments } from "../utils/textSplitter.js";

/**
 * Configured HTML to text converter
 * Optimized to extract article content and skip navigation elements
 */
const convertHtmlToText = compile({
  wordwrap: false,
  preserveNewlines: true,
  // Selectors to include (prioritize article content)
  selectors: [
    // Skip navigation and non-content elements
    { selector: "nav", format: "skip" },
    { selector: "header", format: "skip" },
    { selector: "footer", format: "skip" },
    { selector: "aside", format: "skip" },
    { selector: "script", format: "skip" },
    { selector: "style", format: "skip" },
    { selector: "noscript", format: "skip" },
    { selector: "iframe", format: "skip" },
    { selector: "form", format: "skip" },
    { selector: '[role="navigation"]', format: "skip" },
    { selector: '[role="banner"]', format: "skip" },
    { selector: '[role="complementary"]', format: "skip" },
    { selector: '[aria-hidden="true"]', format: "skip" },
    { selector: ".nav", format: "skip" },
    { selector: ".menu", format: "skip" },
    { selector: ".sidebar", format: "skip" },
    { selector: ".advertisement", format: "skip" },
    { selector: ".ad", format: "skip" },
    { selector: ".social-share", format: "skip" },
    { selector: ".related-links", format: "skip" },
    { selector: ".comments", format: "skip" },
    // Format links to just show text (not URLs)
    { selector: "a", options: { ignoreHref: true } },
    // Format images to skip (or show alt text)
    { selector: "img", format: "skip" },
  ],
});

/**
 * Clean extracted text by removing common noise patterns
 * @param {string} text - Raw extracted text
 * @returns {string} Cleaned text
 */
function cleanExtractedText(text) {
  if (!text) return "";

  return (
    text
      // Remove multiple consecutive newlines
      .replace(/\n{3,}/g, "\n\n")
      // Remove lines that are just "QUICK LINKS" or similar navigation text
      .replace(/^.*QUICK LINKS.*$/gim, "")
      .replace(/^.*MORE CBC.*$/gim, "")
      .replace(/^.*ADVERTISEMENT.*$/gim, "")
      .replace(/^.*SKIP TO.*$/gim, "")
      .replace(/^.*SIGN UP.*$/gim, "")
      .replace(/^.*NEWSLETTER.*$/gim, "")
      .replace(/^.*FOLLOW US.*$/gim, "")
      .replace(/^.*SHARE THIS.*$/gim, "")
      // Remove lines with just brackets like [/news] [/sports]
      .replace(/^\s*\[\/[^\]]+\]\s*$/gim, "")
      // Remove lines that are just asterisks and whitespace (menu items)
      .replace(/^\s*\*\s+.*\[\/.*\].*$/gim, "")
      // Remove excessive whitespace
      .replace(/[ \t]+/g, " ")
      // Trim lines
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 20) // Remove very short lines (likely navigation)
      .join("\n")
      .trim()
  );
}

/**
 * Load news from a single source with timeout and error handling
 * @param {string} url - The URL to crawl
 * @param {number} timeoutMs - Timeout in milliseconds (default: 60000)
 * @returns {Promise<Array>} Array of documents or empty array on failure
 */
async function loadFromSource(url, timeoutMs = 10000) {
  return new Promise(async (resolve) => {
    // Set up timeout to prevent infinite hangs
    const timeoutId = setTimeout(() => {
      console.warn(
        `⚠️ Timeout loading from ${url} after ${timeoutMs / 1000}s - skipping`
      );
      resolve([]);
    }, timeoutMs);

    try {
      console.log(`Crawling: ${url}`);

      const loader = new RecursiveUrlLoader(url, {
        maxDepth: CRAWLER_DEPTH,
        extractor: (html) => {
          try {
            // Convert HTML to text with our optimized settings
            const rawText = convertHtmlToText(html);
            // Clean up the extracted text
            const cleanedText = cleanExtractedText(rawText);
            return cleanedText;
          } catch (extractError) {
            console.warn(
              `⚠️ HTML extraction error for ${url}:`,
              extractError.message
            );
            return "";
          }
        },
      });

      const docs = await loader.load();
      clearTimeout(timeoutId);

      // Filter out documents with very little content
      const validDocs = docs.filter(
        (doc) => doc.pageContent && doc.pageContent.length > 100
      );

      console.log(
        `✅ Loaded ${validDocs.length} documents from ${url} (${
          docs.length - validDocs.length
        } empty/small docs filtered)`
      );
      resolve(validDocs);
    } catch (error) {
      clearTimeout(timeoutId);
      console.error(`❌ Error loading from ${url}:`, error.message);
      console.log(`   Continuing with other sources...`);
      resolve([]);
    }
  });
}

/**
 * Load news articles from all configured news sources
 * @returns {Promise<Array>} Array of split document chunks from all sources
 */
export async function loadAllNews() {
  console.log(`Loading news from ${NEWS_SOURCES.length} sources...`);

  const allDocuments = [];

  // Load from each news source with isolated error handling
  for (const url of NEWS_SOURCES) {
    const docs = await loadFromSource(url);
    allDocuments.push(...docs);
  }

  // Check if we got any documents
  if (allDocuments.length === 0) {
    console.warn("⚠️ No documents loaded from any source!");
    console.log(
      "   The system will continue but news queries may not work well."
    );
    return [];
  }

  console.log(`Total documents loaded: ${allDocuments.length}`);

  // Split documents into chunks
  const splitDocs = await splitDocuments(allDocuments);
  console.log(`Split into ${splitDocs.length} chunks`);

  return splitDocs;
}
