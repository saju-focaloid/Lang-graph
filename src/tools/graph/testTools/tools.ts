import { tool } from "@langchain/core/tools";
import z, { number } from "zod";


export const addValues = tool(

    async ({ a, b }) => {
        return Number(Number(a) + Number(b))

    },
    {
        name: "addValues",
    description: "Add two numbers and return the numeric sum",
        schema: z.object({
            a: z.string(),
            b: z.string()
        })
    }
)

export const subtractValues = tool(
    async ({ a, b }) => {
        return String(a - b)
    }, {
    name: 'subtract_two_numbers',
    schema: z.object({
        a: z.number(),
        b: z.number()
    })
}
)

export const capitalizeWords = tool(async ({word}) => {

    return String(word.toUpperCase())

},{
    name:"capitalizeWords",
    description:'capitalize the words',
    schema:z.object({
        word:z.string()
    })
})


export const isGreaterThan12 = tool(
    async({number})=>{
        if(number > 12 )return Boolean(true)
        return Boolean(false)

    },{
        name:"isGreaterThan12",
        description:'check the value greater than 12 or not',
        schema:z.object({
            number:z.number()
        })
    }
)