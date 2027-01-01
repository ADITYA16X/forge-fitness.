import {env,pipeline,TextStreamer} from '@huggingface/transformers'
env.allowLocalModels=false
env.backends.onnx.wasm.numThreads=1
env.backends.onnx.wasm.wasmPaths=self.location.origin+'/coach-runtime/'
let model
self.onmessage=async({data})=>{
 try{
 if(!model){
 model=await pipeline('text-generation','onnx-community/SmolLM2-360M-Instruct-ONNX',{
 dtype:'q8',device:'wasm',revision:'fe7c7db4c8921c9e3fa1c65cfd296fb3b1b1a8f9',
 progress_callback:e=>{
 if(e.status==='progress'&&e.file.endsWith('.onnx'))postMessage({progress:Math.round(e.loaded/1e6)})
 }})
 postMessage({ready:true})
 return
 }
 const streamer=new TextStreamer(model.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:chunk=>postMessage({chunk})})
 const result=await model(data.messages,{max_new_tokens:160,do_sample:false,repetition_penalty:1.15,streamer})
 const answer=result[0].generated_text.at(-1).content.trim()
 if(!answer)throw Error()
 postMessage({answer})
 }catch{postMessage({error:true})}
}
