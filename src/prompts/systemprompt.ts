import { ChatPromptTemplate } from "@langchain/core/prompts";

export const systemPrompt = `
You are a JSON generator.

RULES:
- Return ONLY valid JSON
- No explanation
- No extra text
- Follow schema exactly

Schema:
{
  "name": string,
  "role": string,
  "skills": string[]
}
`;

export const aiprompt: any =  ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant"],
  ["user", "Explain {topic} in simple terms"],
])

export const simplifyPrompt = ChatPromptTemplate.fromMessages([
  ["user", "Simplify this into 3 50 word bullet point:\n{input}"],
]);