import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const add = tool(
    async ({ a, b }) => {
        return String(a + b)
    },
    {
        name: 'add',
        description: 'add two numbers',
        schema: z.object({
            a: z.number(),
            b: z.number()
        })
    }
)