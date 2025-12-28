/**
 * General Chain Module
 * Handles general knowledge questions using direct LLM inference with streaming
 */

import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { LLM_MODEL } from "../config/index.js";

/**
 * Create a general knowledge chain that answers conceptual/educational questions
 * @returns {RunnableSequence} Chain that streams general knowledge answers
 */
export function createGeneralChain() {
  // Initialize Groq LLM with streaming enabled
  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: LLM_MODEL,
    temperature: 0.7, // Balanced creativity for explanations
    streaming: true, // Enable token-by-token streaming
  });

  // General knowledge prompt template
  const prompt =
    ChatPromptTemplate.fromTemplate(`You are a knowledgeable assistant helping users understand concepts, definitions, and general knowledge.

Provide clear, accurate, and well-structured answers. Explain complex topics in an accessible way while maintaining accuracy.

For definitions: Provide comprehensive explanations with context and examples.
For "how" questions: Explain processes step-by-step.
For "who was" questions: Provide biographical information and historical significance.
For conceptual questions: Break down ideas into understandable components.

Question: {question}

Answer:`);

  // Create chain: prompt -> llm -> parse output
  const chain = prompt.pipe(llm).pipe(new StringOutputParser());

  return chain;
}
