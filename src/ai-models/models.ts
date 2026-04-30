import { ChatOllama } from "@langchain/ollama";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import "dotenv/config";
export const model = new ChatOllama({
   model: "llama3"
})
export const modelCanHaveTools = new ChatOllama({
   model: "llama3.1",
   temperature: 1.0
})

export const GModal = new ChatGoogleGenerativeAI({
   model: "gemini-2.5-flash",
   temperature: 0,
   maxRetries: 2,
   apiKey: process.env.GOOGLE_API_KEY
})