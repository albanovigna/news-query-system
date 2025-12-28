/**
 * Main Entry Point
 * Interactive CLI for news and general knowledge question answering
 */

import "dotenv/config";
import readline from "readline";
import { loadAllNews } from "./loaders/newsLoader.js";
import { createVectorStore, getRetriever } from "./vectorstore/index.js";
import { createRouterChain } from "./chains/routerChain.js";

/**
 * Display source documents from news articles
 * @param {Array} sourceDocuments - Array of retrieved documents
 */
function displaySources(sourceDocuments) {
  if (!sourceDocuments || sourceDocuments.length === 0) {
    return;
  }

  console.log("\n\n📰 Sources:");
  console.log("─".repeat(60));

  sourceDocuments.forEach((doc, index) => {
    const source = doc.metadata.source || "Unknown source";
    const preview = doc.pageContent.substring(0, 100).replace(/\n/g, " ");

    console.log(`\n[${index + 1}] ${source}`);
    console.log(`    "${preview}..."`);
  });

  console.log("─".repeat(60));
}

/**
 * Initialize the system: load news, create vector store, and router
 * @returns {Promise<Object>} Router chain ready for queries
 */
async function initializeSystem() {
  console.log("🚀 News Query System");
  console.log("═".repeat(60));

  try {
    // Step 1: Load news articles
    console.log("\n📡 Loading news from CNN Español and CBC News...");
    const documents = await loadAllNews();

    if (!documents || documents.length === 0) {
      throw new Error("No documents loaded. Check your internet connection.");
    }

    console.log(`✅ Loaded ${documents.length} document chunks`);

    // Step 2: Create vector store
    console.log("\n🔍 Creating vector store with embeddings...");
    const vectorStore = await createVectorStore(documents);

    // Step 3: Get retriever
    const retriever = getRetriever(vectorStore);

    // Step 4: Create router chain
    console.log("\n🔗 Initializing AI chains...");
    const router = createRouterChain(retriever);

    console.log("\n✨ System ready!");
    console.log("═".repeat(60));

    return router;
  } catch (error) {
    console.error("\n❌ Initialization failed:", error.message);
    console.error("\nPlease check:");
    console.error("  - Internet connection is active");
    console.error("  - API keys are set in .env file");
    console.error("  - GROQ_API_KEY is valid");
    console.error("  - HUGGINGFACEHUB_API_KEY is valid");
    throw error;
  }
}

/**
 * Main application loop
 */
async function main() {
  try {
    // Initialize system
    const router = await initializeSystem();

    // Set up readline interface
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: "\n💬 You: ",
    });

    console.log('\n📝 Ask a question (type "exit" to quit)');
    rl.prompt();

    // Handle each line of input
    rl.on("line", async (input) => {
      const question = input.trim();

      // Check for exit command
      if (question.toLowerCase() === "exit") {
        console.log("\n👋 Goodbye!");
        rl.close();
        process.exit(0);
      }

      // Skip empty input
      if (!question) {
        rl.prompt();
        return;
      }

      try {
        // Get response from router
        const result = await router.stream(question);

        // Stream the answer
        process.stdout.write("\n🤖 Assistant: ");

        for await (const chunk of result.stream) {
          process.stdout.write(chunk);
        }

        // Display sources if it was a news question
        if (result.type === "news" && result.sourceDocuments) {
          displaySources(result.sourceDocuments);
        }

        console.log("\n");
      } catch (error) {
        console.error("\n❌ Error:", error.message);
      }

      rl.prompt();
    });

    // Handle Ctrl+C
    rl.on("SIGINT", () => {
      console.log("\n\n👋 Goodbye!");
      process.exit(0);
    });
  } catch (error) {
    console.error("\n❌ Fatal error:", error.message);
    process.exit(1);
  }
}

// Start the application
main();
