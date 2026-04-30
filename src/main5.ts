import { Annotation, START, END, StateGraph } from "@langchain/langgraph";
import { isValid } from "zod";




const graphState = Annotation.Root({
    input: Annotation<string>(),
    isValid: Annotation<boolean>(),
    number: Annotation<number[]>(),
    output: Annotation<string>(),
    error: Annotation<string | null>()
})


const validateNode = async (state: typeof graphState.State) => {


    const numbers = state.input.match(/\d+/g)?.map(Number) ?? [];
    if (numbers.length > 1) {
        return {
            isValid: true,
            number: numbers
        }
    }else{
        return{
            isValid:false,
            number:numbers
        }
    }


}

const router = async (state: typeof graphState.State) => {
    if (state.isValid) {
        return "process"
    }
    return "askAgain"

}

const process = async (state: typeof graphState.State) => {
    try {
        const [a, b] = state.number;
        if (a && b) {

            return { output: `the sum is ${a + b}`, error: null }

        } else {
            throw new Error('error in the processes a somethings is 0')
        }

    } catch (error: any) {

        return { error: error?.message || 'some unknown error' }
    }

}


const askAgain = async (state: typeof graphState.State) => {

    return {
        output: 'please provide atLeast 2 numbers'
    }
}

const errorNode = async (state: typeof graphState.State) => {
    return {
        output: 'somthing seriousely went wrong'
    }
}

const afterProcess = async (state: typeof graphState.State) => {

    if (state.error) {
        return "errorNode";
    }

    return END;



}








const graph = new StateGraph(graphState)

    .addNode('validateNode', validateNode)
    .addNode('process', process)
    .addNode('askAgain', askAgain)
    .addNode('errorNode', errorNode)
    .addEdge(START, 'validateNode')
    .addConditionalEdges('validateNode', router, {
        process: 'process',
        askAgain: "askAgain"
    })
    .addConditionalEdges('process', afterProcess, {
        errorNode: 'errorNode',
        [END]: END
    })
    .addEdge('askAgain', END)
    .addEdge('errorNode', END).compile()

const res = await graph.invoke({
  input: "add 5 and 0",
});

// console.log(res.output);
console.log(res);