import { tool } from "@langchain/core/tools"
import { z } from "zod";
import fs from 'node:fs/promises';
export const calculatorTool = tool(
    async ({ a, b }) => {
        console.log('tools called')
        fs.writeFile('test.txt', 'tool has been caled', err => {
            if (err) {
                console.error(err);
            } else {
                // file written successfully
            }
        });
        return `result :${a + b}`


    },
    {
        name: 'calculate',
        description: "add two numbers",
        schema: z.object({
            a: z.number(),
            b: z.number()
        }
        )
    }

)