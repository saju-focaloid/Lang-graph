import { Annotation, END, START, StateGraph } from "@langchain/langgraph";

import readline from "readline/promises";
import { GModal, localLLm } from "./ai-models/models.ts";
import { AIMessage, HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { addValues, capitalizeWords, isGreaterThan12, subtractValues } from "./tools/graph/testTools/tools.ts";
const rl = readline.createInterface({
  input: process.stdin, // ✅ MUST be stream
  output: process.stdout,
});

const tools = [addValues, subtractValues, isGreaterThan12];

const toolsByName = {
  addValues,
  subtractValues,

  isGreaterThan12,
};

const modelWithTools = localLLm.bindTools(tools);

const graphState = Annotation.Root({
  messages: Annotation<Any>({
    reducer: (oldM, newM) => oldM.concat(newM),
    default: () => [],
  }),
  input: Annotation<string>(),
});

const llmCall = async (state: typeof graphState.State) => {




   const lastMessage = state.messages.at(-1);

  // ✅ After toolNode returns ToolMessage, finalize using plain model
  if (lastMessage instanceof ToolMessage) {
    const response = await localLLm.invoke([
      new SystemMessage(`
You are a helpful assistant.
Use the tool result from the conversation to answer the user.
Do not call any tools now.
Reply normally.
`),
      ...state.messages,
    ]);

    return {
      messages: [response],
    };
  }








  const response = await modelWithTools.invoke([
    new SystemMessage(
      `You are a helpful AI assistant.

Use tools ONLY when the user clearly asks for a calculation, comparison, or text transformation.

Do NOT call tools for greetings, introductions, normal chat, or questions about the user.
If the user says their name, remember it in chat history and reply normally.`,
    ),
    ...state.messages,
    new HumanMessage(state.input || ""),
  ]);

  return {
    messages: [new HumanMessage(state.input), response],
  };
};

const toolNode = async (state: typeof graphState.State) => {
  const lastMessage = state.messages.at(-1);
  if (!AIMessage.isInstance(lastMessage)) {
    return { messages: [] };
  }

  const results: ToolMessage[] = [];

  for (const toolCall of lastMessage.tool_calls || []) {
    if (toolCall) {
      const tool = toolsByName[toolCall.name];

      if (!tool) throw new Error("tool not found :" + toolCall.name);

      const response = await tool.invoke(toolCall.args);
      results.push(
        new ToolMessage({
          content: String(response),
          tool_call_id: toolCall.id || "",
        }),
      );
    }
  }
  return { messages: results };
};

const shouldContinue = (state: typeof graphState.State) => {


  const lastMessage = state.messages.at(-1);
  // If last message is tool result → STOP

debugger
  // If LLM wants tool → go tool
  if (AIMessage.isInstance(lastMessage) && lastMessage.tool_calls?.length) {
    return "toolNode";
  }

  return END;
};

const graph = new StateGraph(graphState)
  .addNode("llmCall", llmCall)
  .addNode("toolNode", toolNode)
  .addEdge(START, "llmCall")
  .addConditionalEdges("llmCall", shouldContinue, {
    toolNode: "toolNode",
    [END]: END,
  })
    .addEdge("toolNode", "llmCall")
  .compile();

let state = {
  messages: [],
  input: "",
};
const rlLoop = async () => {
  while (true) {
    const input = await rl.question("<<<");
    if (input == "q") {
      break;
    }

    state = await graph.invoke({
      ...state,
      input,
    });
    console.log(">>>", state);
  }
  rl.close();
};

rlLoop();
