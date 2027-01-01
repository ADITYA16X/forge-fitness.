import {useEffect,useRef,useState} from 'react'
import {Camera,SwitchCamera} from 'lucide-react'
export function useCamera(video,facing){
 const [error,setError]=useState('')
 useEffect(()=>{
 let stopped=false,stream
 setError('')
 async function start(){
 try{
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280}},audio:false})
 if(stopped){stream.getTracks().forEach(t=>t.stop());return}
 video.current.srcObject=stream
 await video.current.play()
 }catch{if(!stopped)setError('Camera unavailable. Allow camera access in your browser and try again.')}
 }
 start()
 return ()=>{stopped=true;stream?.getTracks().forEach(t=>t.stop())}
 },[facing])
 return error
}
export function Snap({take,cancel}){
 const v=useRef(),[side,set]=useState('environment'),error=useCamera(v,side)
 function shoot(){
 const el=v.current,c=document.createElement('canvas')
 if(!el.videoWidth)return
 c.width=el.videoWidth;c.height=el.videoHeight;c.getContext('2d').drawImage(el,0,0)
 c.toBlob(file=>file&&take(file),'image/jpeg',.93)
 }
 return <div className="snap">{error?<small>{error}</small>:null}<video ref={v} muted playsInline autoPlay/><div className="line"><button onClick={cancel}>Cancel</button>{!error&&<button className="primary" onClick={shoot}><Camera/>Capture</button>}<button aria-label="Switch camera" onClick={()=>set(side==='user'?'environment':'user')}><SwitchCamera/></button></div>{error&&<label className="upload">Open phone camera<input hidden type="file" capture="environment" accept="image/*" onChange={e=>e.target.files[0]&&take(e.target.files[0])}/></label>}</div>
}
