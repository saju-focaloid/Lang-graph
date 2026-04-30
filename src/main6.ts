import { Annotation, END, START, StateGraph } from "@langchain/langgraph";

import readline from "readline/promises";
import { GModal } from "./ai-models/models.ts";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
const rl = readline.createInterface({
    input: process.stdin,   // ✅ MUST be stream
    output: process.stdout,
});

const graphState = Annotation.Root({
    Previous_message: Annotation<Any>({
        reducer: (oldM, newM) => oldM.concat(newM),
        default: () => []
    }),
    input: Annotation<string>()
})






const llmCall = async (state: typeof graphState.State) => {



    const response = await GModal.invoke(
        [
            new SystemMessage("you are a helpful ai chat bot with history of previous memory"),
            ...state.Previous_message,
            new HumanMessage(state.input || '')
        ]
    )

    return {
        Previous_message: [response]
    }






}

const graph = new StateGraph(graphState).addNode('llmCall', llmCall).addEdge(START, 'llmCall').compile()






const rlLoop = async () => {

    let state = {
        Previous_message: [],
        input: "",
    };
    while (true) {
        const input = await rl.question('<<<')
        if (input == 'q') {

            break;
        }

        state = await graph.invoke({ ...state, input, Previous_message: new HumanMessage(input) })
        console.log(">>>", state);


    }
    rl.close()

}






rlLoop()
