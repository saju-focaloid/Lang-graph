import { HumanMessage, SystemMessage, AIMessage, ToolMessage } from "@langchain/core/messages";
import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
import { add } from "./tools/graph/tools.ts";
import { modelCanHaveTools } from "./ai-models/models.ts";


const tools = [add];

const toolsByName = {
    add,
}

// 2. Bind tools to model
const modelWithTools = modelCanHaveTools.bindTools(tools)

// 3. State
const graphState = Annotation.Root({
    message: Annotation<Any>({
        reducer: (oldMessage, newMessage) => oldMessage.concat(newMessage),
        default: () => []
    })

})

const llmCall = async (state: typeof graphState.State) => {

    const response = await modelWithTools.invoke([
        new SystemMessage('YOU are a helpful assistant '), ...state.message
    ])

    return {
        message: [response]
    }

}


const toolNode = async (state: typeof graphState.State) => {
    // taking the last message from state
    const lastMessage = state.message.at(-1);

    //  checking it from ai or not 

    if (!AIMessage.isInstance(lastMessage)) {
        return { message: [] }
    }


    // init a ToolMessage array for store response from tools
    const results: ToolMessage[] = [];

    for (const toolCall of lastMessage.tool_calls ?? []) {
        if (toolCall) {
            const tool = toolsByName[toolCall?.name];


            if (!tool) {
                throw new Error(`Tool not found: ${toolCall.name}`);
            }
            const response = await tool.invoke(toolCall.args)
            results.push(
                new ToolMessage({
                    content: String(response),
                    tool_call_id: toolCall.id || ''
                })
            )
        }


    }
    return { message: results }





}


// router

const shouldContinue = (state: typeof graphState.State) => {
    const lastMessage = state.message.at(-1)

    if (AIMessage.isInstance(lastMessage) && lastMessage.tool_calls?.length) {
        return 'toolNode';

    }

    return END



}






// graph build

const graph = new StateGraph(graphState)
    .addNode("llmCall", llmCall)
    .addNode('toolNode', toolNode)
    .addEdge(START, 'llmCall')
    .addConditionalEdges("llmCall", shouldContinue)
    .addEdge('toolNode', "llmCall")
    .compile()


const results = await graph.invoke({
    message: [new HumanMessage('add 5 nd 5')]
})
console.log(results);