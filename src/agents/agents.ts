import { createAgent } from "langchain";
import {  modelCanHaveTools } from "../ai-models/models.ts";
import { calculatorTool } from "../tools/sampletools.ts";

export const agent = createAgent({
    model:modelCanHaveTools,
    tools:[calculatorTool]
})