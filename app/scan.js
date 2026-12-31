import {foods} from './foods'
let session
export async function recognize(file){
 const bitmap=await createImageBitmap(file)
 const c=document.createElement("canvas")
 c.width=c.height=224
 const ctx=c.getContext("2d"),n=Math.min(bitmap.width,bitmap.height)
 ctx.drawImage(bitmap,(bitmap.width-n)/2,(bitmap.height-n)/2,n,n,0,0,224,224)
 bitmap.close()
 const pixels=ctx.getImageData(0,0,224,224).data
 const input=new Float32Array(3*50176)
 for(let k=0;k<3;k++)for(let i=0;i<50176;i++)input[k*50176+i]=(pixels[4*i+k]/255-[.485,.456,.406][k])/[.229,.224,.225][k]
 if(!window.ort)await new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='/ort.wasm.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s)})
 const ort=window.ort
 ort.env.wasm.numThreads=1
 ort.env.wasm.wasmPaths=location.origin+'/'
 session??=await ort.InferenceSession.create('/food.onnx',{executionProviders:['wasm']})
 const result=await session.run({input:new ort.Tensor('float32',input,[1,3,224,224])})
 return Array.from(result.output1.data,(score,i)=>({score,i})).sort((a,b)=>b.score-a.score).slice(0,4).map(x=>foods[x.i])
}
