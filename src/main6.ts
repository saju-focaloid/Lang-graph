import { Annotation } from "@langchain/langgraph";


const graphState = Annotation.Root({
        message:Annotation<Any>({
            reducer:(oldM,newM)=>oldM.concat(newM),
            default:()=>[]
        })
})