import {defineConfig} from 'vite'
import {cpSync} from 'node:fs'
export default defineConfig({plugins:[{name:'pose-runtime',closeBundle(){cpSync('node_modules/@mediapipe/tasks-vision/wasm','dist/pose',{recursive:true})},configureServer(s){s.middlewares.use((req,res,next)=>{if(req.url.startsWith('/pose/vision_wasm'))req.url=req.url.replace('/pose/','/node_modules/@mediapipe/tasks-vision/wasm/');next()})}}]})
