/**
 * Classifier Chain Module
 * Classifies user questions as either "news" or "general" knowledge questions
 */

import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { LLM_MODEL } from "../config/index.js";

/**
 * Create a classifier chain that categorizes questions
 * @returns {RunnableSequence} Chain that outputs "news" or "general"
 */
export function createClassifierChain() {
  // Initialize Groq LLM
  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: LLM_MODEL,
    temperature: 0, // Deterministic classification
  });

  // Classification prompt template
  const prompt =
    ChatPromptTemplate.fromTemplate(`You are a question classifier. Your task is to determine if a question is about:

1. NEWS: Current events, recent happenings, time-sensitive information, or breaking news
   - Indicators: today, yesterday, recent, latest, current, breaking, now, announced, reported, happened, occurred
   - Examples: "What did Biden do today?", "What are the latest developments in Ukraine?", "Who won the election yesterday?"

2. GENERAL: Timeless knowledge, definitions, explanations, historical facts, or conceptual questions
   - Indicators: what is, how does, explain, define, who was, history of
   - Examples: "What is democracy?", "How does photosynthesis work?", "Who was Albert Einstein?", "Explain quantum mechanics"

Analyze the question and respond with ONLY ONE WORD:
- "news" if it's about current events or recent happenings
- "general" if it's about timeless knowledge or definitions

Question: {question}

Classification:`);

  // Create chain: prompt -> llm -> parse output
  const chain = prompt.pipe(llm).pipe(new StringOutputParser());

  return chain;
}
