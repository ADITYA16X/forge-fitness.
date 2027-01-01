import {useEffect,useRef,useState} from 'react'
import {useCamera} from './Camera'
import {counter} from './fitness'
function Stream({type,onResult}){
 const v=useRef(),c=useRef(),error=useCamera(v,'user')
 const [msg,set]=useState('Loading pose model…')
 useEffect(()=>{
 let dead=false,tracker,frame,last=-1
 const update=counter(type)
 async function run(){
 try{
 const {FilesetResolver,PoseLandmarker}=await import('@mediapipe/tasks-vision')
 const files=await FilesetResolver.forVisionTasks('/pose')
 if(dead)return
 tracker=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'/pose/lite.task'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.6})
 if(dead){tracker.close();return}
 set('')
 function tick(time){
 if(dead)return
 try{
 const video=v.current,canvas=c.current
 if(video?.readyState>=2&&video.currentTime!==last){
 last=video.currentTime
 const points=tracker.detectForVideo(video,time).landmarks[0]
 canvas.width=video.videoWidth;canvas.height=video.videoHeight
 const result=update(points?.map(pt=>({...pt,x:pt.x*canvas.width,y:pt.y*canvas.height})),time)
 const ctx=canvas.getContext('2d')
 if(result.side){
 ctx.strokeStyle='#ff762c';ctx.lineWidth=canvas.width/170;ctx.lineCap='round'
 for(const [i,j] of [[0,1],[1,2],[0,3],[3,4],[4,5]]){
 const a=result.side[i],b=result.side[j];if(Math.min(a.visibility,b.visibility)<.55)continue
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
 ctx.fillStyle='white';ctx.beginPath();ctx.arc(a.x,a.y,canvas.width/150,0,7);ctx.fill()
 }
 }
 onResult(result)
 }
 frame=requestAnimationFrame(tick)
 }catch{set('Tracking paused. Stop and retry.')}
 }
 frame=requestAnimationFrame(tick)
 }catch{if(!dead)set('Pose model unavailable. Check your connection or use manual entry.')}
 }
 run()
 return ()=>{dead=true;cancelAnimationFrame(frame);tracker?.close()}
 },[type])
 return <><div className="feed"><video muted playsInline autoPlay ref={v}/><canvas ref={c}/></div><small>{error||msg}</small></>
}
export default function Coach({save,d}){
 const [type,T]=useState('Push-ups'),[live,L]=useState(false),[result,R]=useState({n:0}),[num,N]=useState('')
 function reset(){N('');R({n:0})}
 return <><div className="wrap">{['Push-ups','Squats'].map(x=><button key={x} disabled={live} className={x===type?'chosen':''} onClick={()=>{T(x);reset()}}>{x}</button>)}</div>
 <small>Prop your device sideways to your body. Keep shoulders to feet in frame. Video stays on device. Cues are estimates. Stop if uncomfortable.</small>
 {live&&<Stream type={type} onResult={R}/>}
 <div className="metric">{result.n} <small>reps · {result.phase||type} {result.deg?result.deg+'°':''}</small></div>
 {live?<><p aria-live="polite">{result.tip}</p><button className="primary" onClick={()=>{L(false);N(result.n||'')}}>Stop camera</button></>:<>
 <button className="primary" onClick={()=>{reset();L(true)}}>Start live camera</button>
 <form onSubmit={e=>{e.preventDefault();save({sets:[...(d.sets||[]),{type,count:+num}]});reset()}}><label>Confirm reps or enter manually<input required min="1" max="1000" type="number" value={num} onChange={e=>N(e.target.value)}/></label><button>Log set</button></form></>}
 {d.sets?.map((x,i)=><div className="line" key={i}>{x.type} × {x.count}<button disabled={live} onClick={()=>save({sets:d.sets.filter((_,j)=>j!==i)})}>Remove</button></div>)}</>
}
