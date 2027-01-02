import {useState,useEffect,useRef} from 'react'
import {Heart,Play,Flower2,Volume2,VolumeX} from 'lucide-react'
import {poses,flows,steps} from './poses'
import './yoga.css'
const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
function Figure({pose}){
 const [h,...lines]=pose[4].split(';')
 const [cx,cy]=h.split(' ')
 return <svg className="figure" viewBox="0 0 180 130" aria-hidden="true">
 <circle cx="90" cy="70" r="52" fill="currentColor" opacity=".09"/>
 <path d="M14 122H166" stroke="currentColor" opacity=".45" strokeWidth="2"/>
 <circle cx={cx} cy={cy} r="10" fill="currentColor"/>
 {lines.map((line,i)=><polyline key={i} points={line} stroke="currentColor" strokeWidth={i?7:13} fill="none" strokeLinejoin="round" strokeLinecap="round"/>)}
 </svg>
}
function Practice({flow,finish,close}){
 const [title,duration,ids]=flow,sequence=steps(ids)
 const [t,T]=useState(0),[running,R]=useState(false),[voice,V]=useState(false)
 const total=duration*sequence.length,done=t>=total,index=Math.min(sequence.length-1,Math.floor(t/duration))
 const [id,side]=sequence[index],pose=poses[id],next=sequence[index+1]
 const box=useRef()
 useEffect(()=>{box.current?.scrollIntoView({block:'start'})},[])
 useEffect(()=>{
 if(!running||done)return
 const tick=setInterval(()=>T(x=>Math.min(total,x+1)),1000)
 function pause(){if(document.hidden)R(false)}
 document.addEventListener('visibilitychange',pause)
 return ()=>{clearInterval(tick);document.removeEventListener('visibilitychange',pause)}
 },[running,done,total])
 useEffect(()=>{
 if(!voice||!running||done)return
 const cue=new SpeechSynthesisUtterance([pose[0],side,pose[3].replaceAll('|',' ')].join('. '))
 cue.lang='en-IN'
 speechSynthesis.speak(cue)
 return ()=>speechSynthesis.cancel()
 },[index,voice,running,done])
 return <section ref={box} className="practice">
 <div className="line"><b>{title}</b><button onClick={close}>Exit</button></div>
 {done?<><h2>Practice complete · {time(total)}</h2><button className="primary" onClick={()=>finish({title,seconds:total})}>Save session</button></>:<>
 <progress value={t} max={total}/>
 <div className="yfocus"><Figure pose={pose}/><div>
 <small>{index+1} of {sequence.length} · {pose[1]} {side&&' · '+side+' side'}</small>
 <h2>{pose[0]}</h2><ol>{pose[3].split('|').map(x=><li key={x}>{x}</li>)}</ol>
 <small>{next?'Next · '+poses[next[0]][0]+' '+next[1]:'Last pose'} · {time(total-t)} left</small>
 </div></div>
 <div className="wrap"><strong>{time(duration-t%duration)}</strong>
 <button className="primary" onClick={()=>R(!running)}>{running?'Pause':t?'Resume':'Start timer'}</button>
 {'speechSynthesis' in window&&<button aria-pressed={voice} onClick={()=>V(!voice)}>{voice?<Volume2/>:<VolumeX/>} Voice {voice?'on':'off'}</button>}</div>
 <small>Pause to change positions. Move gently, skip uncomfortable movements and stop if you feel pain.</small>
 </>}
 </section>
}
export default function Yoga({d,p,save,records,date,shift}){
 const [flow,F]=useState(null),[filter,C]=useState('All'),[q,Q]=useState('')
 const fav=p.poses||[],history=d.yoga||[]
 const week=Array.from({length:7},(_,i)=>records[shift(date,-i)]?.yoga||[]).flat()
 const shown=poses.map((v,i)=>i).filter(i=>(filter==='All'||filter===poses[i][2]||filter==='Saved'&&fav.includes(i))&&poses[i].slice(0,3).join(' ').toLowerCase().includes(q.toLowerCase().trim()))
 if(flow)return <div className="yoga"><Practice flow={flow} close={()=>F(null)} finish={entry=>{save({yoga:[...history,entry]},false,'Yoga saved');F(null)}}/></div>
 return <div className="yoga">
 <div className="line"><h2><Flower2/> Guided flows</h2><small>Last 7 days · {week.length} sessions · {time(week.reduce((n,x)=>n+x.seconds,0))}</small></div>
 <div className="flows">{flows.map((x,i)=><button key={x[0]} onClick={()=>F(x)}><div><b>{x[0]}</b><small>{time(steps(x[2]).length*x[1])} · {x[2].length} poses</small></div><Play size={18}/></button>)}</div>
 <div className="line"><h2>Pose library</h2><small>{shown.length} tutorials</small></div>
 <input aria-label="Search poses" placeholder="Search poses in English or Sanskrit" value={q} onChange={e=>Q(e.target.value)}/>
 <div className="wrap">{['All','Saved',...new Set(poses.map(x=>x[2]))].map(x=><button className={filter===x?'chosen':''} key={x} onClick={()=>C(x)}>{x}</button>)}</div>
 {!shown.length&&<p>{filter==='Saved'?'Tap the heart on a pose to save it here.':'Try another pose or category.'}</p>}
 <div className="poses">{shown.map(i=><div key={i}>
 <button className="heart" aria-label={'Favorite '+poses[i][0]} aria-pressed={fav.includes(i)} onClick={()=>save({poses:fav.includes(i)?fav.filter(v=>v!==i):[...fav,i]},true)}><Heart size={18} fill={fav.includes(i)?'currentColor':'none'}/></button>
 <button className="pose" onClick={()=>F([poses[i][0],30,[i]])}><Figure pose={poses[i]}/><b>{poses[i][0]}</b><small>{poses[i][1]}</small></button>
 </div>)}</div>
 {history.length>0&&<section><h2>Practice log · {date}</h2>{history.map((x,i)=><div className="line" key={i}><b>{x.title} · {time(x.seconds)}</b><button onClick={()=>save({yoga:history.filter((_,j)=>i!==j)})}>Remove</button></div>)}</section>}
 </div>
}
