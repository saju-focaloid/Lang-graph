
import { agent } from "./agents/agents.ts";

// console.log(aiprompt);
// pipe ing
// const chain = aiprompt.pipe(model).pipe((res:any)=>{
//     debugger
// return {input:res.content}
// }).pipe(simplifyPrompt).pipe(model)

// const res = await chain.invoke({
//   topic: "JavaScript closures",
// })

// console.log(res.content); 

try {
  const res = await agent.invoke({
  messages: [{
    role: "user",
    content: "what is 1+9"
  }],
});

console.log(res);
} catch (error) {
  console.error(error)
}


