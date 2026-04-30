import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { GModal } from "./ai-models/models.ts";
import { addValues, capitalizeWords, isGreaterThan12, subtractValues } from "./tools/graph/testTools/tools.ts";
import { AIMessage,  HumanMessage, SystemMessage, ToolMessage } from "langchain";






const tools = [addValues, subtractValues, capitalizeWords,isGreaterThan12]

const toolsByName = {
    addValues, subtractValues, capitalizeWords,isGreaterThan12
}

const modelWithTools = GModal.bindTools(tools)

const graphState = Annotation.Root({
    messages: Annotation<Any>({
        reducer: (oldMsg, newMsg) =>{
            console.log(newMsg)
            return oldMsg.concat(newMsg)
        },
        default: () => []
    })
})

const llmCall = async (state: typeof graphState.State) => {

    const response = await modelWithTools.invoke([
        new SystemMessage(`
You are a tool-calling agent.

Rules:

- Call only ONE tool at a time.
- Do not call future tools before seeing current tool result.
- First call addValues.
- After result, call isGreaterThan12.
- If true, call capitalize_words.
- Never answer directly when a tool should be used.


`), ...state.messages
    ])

    return {
        messages: [response]
    }

}



const toolNode = async (state: typeof graphState.State) => {

    const lastMessage = state.messages.at(-1);

    if (!AIMessage.isInstance(lastMessage)) {

        return { messages: [] }
    }




    const results: ToolMessage[] = [];

    for (const toolCall of lastMessage.tool_calls ?? []) {



        if (toolCall) {
            const tool = toolsByName[toolCall?.name];
            if (!tool) throw new Error('tool not found ' + toolCall.name)
            const response = await tool.invoke(toolCall.args)
            results.push(
                new ToolMessage({
                    content: String(response),
                    tool_call_id: toolCall.id || ''
                })
            )
        }
        return { messages: results }





    }






}

const shouldContinue = (state :typeof graphState.State)=>{


    const lastMessage = state.messages.at(-1);

    if(AIMessage.isInstance(lastMessage)&& lastMessage.tool_calls?.length){
        return 'toolNode'
    }
    return END






}

const graph = new StateGraph(graphState).addNode('llmCall',llmCall).addNode('toolNode',toolNode).addEdge(START,'llmCall').addConditionalEdges('llmCall',shouldContinue).addEdge('toolNode','llmCall').compile()


const result = await graph.invoke({
    messages:[new HumanMessage('add 4 and 9 if the answer is greater than 12 upper case the text "hello john you are an adult"')]
})

console.log(result)