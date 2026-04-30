import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { modelCanHaveTools } from "./ai-models/models.ts";



// 2. Define State
type GraphState = {
    input: string;
    output?: string;
};

// defining the graph state
const GraphState = Annotation.Root({
    input: Annotation<string>(),
    output: Annotation<string>(),
});

// create a new graph instace  with the defined graph state
const graph = new StateGraph(GraphState);

// adding the node to graph named llm 
graph.addNode('llm', async (state) => {
    const res = await modelCanHaveTools.invoke(state.input)
    return {
        output: res.content,
    };
})


// 5. Define Flow
graph.addEdge(START, "llm");
graph.addEdge("llm", END);

// 6. Compile
const app = graph.compile();

const res = await app.invoke({
    input: "Explain closures in simple terms",
})

console.log(res);


// START → classify → simpleAnswer OR detailedAnswer → END
