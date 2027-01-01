import {useState,useEffect,useRef} from 'react'
export default function Watch({d,save,date}){
 const [status,S]=useState(''),[bpm,B]=useState(0),[data,D]=useState(null),[connected,C]=useState(false)
 const device=useRef(),samples=useRef([]),alive=useRef(true)
 function stop(){device.current?.gatt?.disconnect();C(false)}
 useEffect(()=>()=>{alive.current=false;device.current?.gatt?.disconnect()},[])
 async function connect(){
 try{
 if(!navigator.bluetooth)return S('Bluetooth unavailable here. Use a supported Chrome browser or import a workout below.')
 const dev=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]})
 if(!alive.current)return
 device.current=dev
 const server=await dev.gatt.connect()
 if(!alive.current){dev.gatt.disconnect();return}
 const svc=await server.getPrimaryService('heart_rate'),sensor=await svc.getCharacteristic('heart_rate_measurement')
 samples.current=[];C(true);S('Connected · '+(dev.name||'Heart rate'))
 dev.addEventListener('gattserverdisconnected',()=>{if(alive.current){C(false);S('Disconnected')}} ,{once:true})
 sensor.addEventListener('characteristicvaluechanged',e=>{
 const v=e.target.value,n=v.getUint8(0)&1?v.getUint16(1,true):v.getUint8(1)
 if(n>0&&n<300){samples.current.push(n);B(n)}
 })
 await sensor.startNotifications()
 }catch{stop();S('Could not connect. Check heart rate broadcast mode and try again.')}
 }
 async function read(file){
 if(!file)return
 D(null)
 try{
 if(file.size>15000000)throw Error()
 const doc=new DOMParser().parseFromString(await file.text(),'application/xml')
 const nodes=(tag,root=doc)=>Array.from(root.getElementsByTagNameNS('*',tag))
 if(nodes('parsererror').length)throw Error()
 const val=(tag)=>nodes(tag).map(x=>Number(x.textContent)).filter(Number.isFinite)
 const total=tag=>val(tag).reduce((a,b)=>a+b,0)
 const times=[...nodes('Time'),...nodes('time')].map(x=>Date.parse(x.textContent)).filter(Number.isFinite).sort((a,b)=>a-b)
 const hr=[...val('HeartRateBpm'),...val('hr')].filter(x=>x>0&&x<300)
 const minutes=Math.round((total('TotalTimeSeconds')||(times.at(-1)-times[0])/1000)/60)
 if(!minutes||minutes<0||minutes>1440)throw Error()
 D({minutes,bpm:hr.length?Math.round(hr.reduce((a,b)=>a+b,0)/hr.length):0,kcal:Math.round(total('Calories'))||0})
 S('Review the file total before saving. GPS locations are discarded.')
 }catch{S('Choose a valid TCX or timed GPX file under 15 MB.')}
 }
 function summary(x){return [x.minutes&&x.minutes+' min',x.bpm&&x.bpm+' bpm average',x.kcal&&x.kcal+' kcal'].filter(Boolean).join(' · ')}
 return <><small>Enable heart rate broadcast on a compatible watch or chest strap. Only the standard Bluetooth Heart Rate service is supported.</small>
 <button className="primary" onClick={connected?stop:connect}>{connected?'Disconnect':'Pair heart rate monitor'}</button>
 {bpm>0&&<><div className="metric">{bpm} bpm</div><button onClick={()=>{const a=samples.current;if(a.length)save({watch:{...d.watch,bpm:Math.round(a.reduce((n,x)=>n+x,0)/a.length)}})}}>Save average for {date}</button></>}
 <label className="upload">Import TCX / GPX workout<input type="file" hidden accept=".tcx,.gpx" onChange={e=>{read(e.target.files[0]);e.target.value=''}}/></label>
 <small role="status">{status}</small>
 {data&&<><b>{summary(data)}</b><button className="primary" onClick={()=>{save({watch:data});D(null)}}>{d.watch?'Replace':'Save'} watch summary · {date}</button></>}
 {d.watch&&<><small>Saved · {summary(d.watch)}</small><button onClick={()=>save({watch:null})}>Clear watch summary</button></>}</>
}
