import { Annotation, StateGraph, START, END } from "@langchain/langgraph";

const graphState = Annotation.Root({
    input: Annotation<string>(),
    output: Annotation<string>(),
    type: Annotation<'simple' | "detaild">()
})

const graph = new StateGraph(graphState);

graph.addNode('classify', async (state) => {

    if (state.input.includes('deep')) {
        return { type: 'detailed' }
    } else {

        return { type: 'simple' }
    }
})

graph.addNode('simpleAnswer', async (state) => {
    return { output: `simple answer for ${state.input}` }
})

graph.addNode('detailedAnswer', async (state) => {
    return {
        output: `detailed answer for ${state.input}`
    }
})

graph.addEdge(START, 'classify')


graph.addConditionalEdges('classify', async (state) => {
     console.log("Routing with type:", state.type);
    return state.type
}, {

    simple: "simpleAnswer",
    detailed: "detailedAnswer"
})


graph.addEdge('simpleAnswer', END);
graph.addEdge('detailedAnswer', END);


const app = graph.compile()

const res = await app.invoke({
    input: "explain debouncing in javascript in not deep"
})

console.log(res)