import {writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const url='https://huggingface.co/Xenova/clip-vit-base-patch32/resolve/main/onnx/vision_model_quantized.onnx'
try{
const data=process.env.LOCAL_CLIP?await readFile(process.env.LOCAL_CLIP):Buffer.from(await (await fetch(url,{signal:AbortSignal.timeout(90000)})).arrayBuffer())
if(createHash('sha256').update(data).digest('hex')!=='583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299')throw Error('Unexpected model version')
await writeFile('dist/vision.onnx',data)
}catch{console.warn('Using verified browser download for image model')}
import {mkdir,copyFile} from 'node:fs/promises'
await mkdir('dist/coach-runtime',{recursive:true})
for(const ext of ['wasm','mjs']){
 const file='ort-wasm-simd-threaded.jsep.'+ext
 await copyFile('node_modules/onnxruntime-web/dist/'+file,'dist/coach-runtime/'+file)
}
