import Assistant from './Assistant'
import {useState,useEffect,useRef} from 'react'
import {MessageCircle,ScanLine,Watch as Clock,Users,Trophy,Activity,X,CalendarDays,ChartSpline} from 'lucide-react'
import Coach from './Coach'
import Watch from './Watch'
import Club from './Club'
import {buildPlan,xp,reps} from './fitness'
function Planner({p,save,date}){
 const [draft,P]=useState(p.program)
 const day=new Date(date+'T12:00').getDay()
 return <><small>Choose training days per week, focus and available equipment. Preview a weekly template before replacing your split.</small>
 <form onSubmit={e=>{e.preventDefault();const a=Array.from(new FormData(e.target).values());P(buildPlan(+a[0],...a.slice(1)))}}>
 <div className="fields">{[[2,3,4,5],['General fitness','Strength','Build muscle','Endurance','Weight management'],['Home','Gym'],['Beginner','Experienced']].map((opts,i)=><label key={i}>{['Days','Goal','Equipment','Experience'][i]}<select name={'field'+i} defaultValue={[p.program?.count||3,p.program?.goal||p.focus,p.program?.gear,p.program?.level][i]}>{opts.map(x=><option key={x}>{x}</option>)}</select></label>)}</div>
 <button>Generate weekly plan</button></form>
 {draft&&<><h3>{draft.goal} · {draft.gear}</h3><small>{draft.sets} sets × {draft.range} reps per exercise. Adjust to a comfortable level.</small>
 {draft.split.map((x,i)=><div key={i} className="row"><b style={{color:i===day?'var(--orange)':''}}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]} · {x}</b><small>{draft.groups[x]?.join(' · ')}</small></div>)}
 <button className="primary" onClick={()=>save({program:draft,split:draft.split,focus:draft.goal},true)}>Apply to workout split</button></>}
 </>
}
function Recovery({date,records,shift}){
 const groups=[['Chest & triceps',/push|chest|tricep|upper|full|bench/i],['Shoulders',/push|shoulder|upper|full/i],['Back & biceps',/pull|back|bicep|upper|full|row/i],['Legs & glutes',/leg|squat|lower|glute|full/i],['Core',/core|abs|full|plank/i]]
 return <><small>Time since last logged training through {date}. Based on session names and counted sets over 30 days. These bars show rest days, not measured muscle readiness.</small>
 {groups.map(([name,pattern])=>{
 let i=0
 for(;i<30;i++){const day=records[shift(date,-i)]
 if(pattern.test([day?.workout?.name,...(day?.sets||[]).map(x=>x.type)].join(' ')))break}
 return <div key={name}><div className="line"><b>{name}</b><small>{i===30?'No recent log':i===0?'Trained today':i+'d ago'}</small></div>
 <div className="bar"><div style={{width:i===30?0:Math.min(100,6+i*31)+'%',background:i===0?'#fb7535':i===1?'#eebb63':'#52cfad'}}/></div></div>
 })}<small>Scale · today through 3+ days. Use descriptive workout names like Push, Pull or Legs.</small></>
}
function Timeline({d,date,records,save}){
 const [warning,W]=useState(false)
 const history=Object.keys(records).filter(k=>records[k].body).sort().reverse()
 const fields=['Weight (kg)','Waist (cm)','Chest (cm)','Arm (cm)']
 const weights=history.map(k=>records[k].body.values[0]).filter(Boolean).map(Number).reverse()
 const low=Math.min(...weights),high=Math.max(...weights)
 return <><small>Record at least one measurement for {date}. Select another date on the dashboard for past entries.</small>
 <form onSubmit={e=>{e.preventDefault();const values=Array.from(new FormData(e.target).values());if(!values.slice(0,4).some(Boolean))return W(true);W(false);save({body:{values}})}}>
 <div className="fields">{fields.map((x,i)=><label key={x}>{x}<input type="number" name={'m'+i} min=".1" max="1000" step=".1" defaultValue={d.body?.values[i]}/></label>)}</div>
 <input name="note" placeholder="How did training feel?" maxLength="300" defaultValue={d.body?.values[4]}/>
 {warning&&<small>Enter a measurement first.</small>}<button className="primary">Save measurements</button></form>
 {weights.length>1&&<><b>Weight · {(weights.at(-1)-weights[0]).toFixed(1)} kg change</b><svg className="trend" viewBox="0 0 320 92"><polyline fill="none" stroke="#ff7028" strokeWidth="3" points={weights.map((x,i)=>[5+i*310/(weights.length-1),85-78*(x-low)/(high-low||1)].join(',')).join(' ')}/></svg></>}
 {history.map(k=><div key={k} className="row"><b>{k}</b><small>{records[k].body.values.map((v,i)=>v?(fields[i]||'Note')+' '+v:null).filter(Boolean).join(' · ')}</small></div>)}</>
}
function Awards({records,streak,total}){
 const all=Object.values(records),count=all.reduce((s,x)=>s+reps(x),0)
 return <><div className="metric">Level {1+Math.floor(total/250)}</div><h3>{total} XP · {streak} day streak</h3>
 <div className="bar"><div style={{background:'var(--orange)',width:total%250/2.5+'%'}}/></div>
 <small>Daily XP · 5 per yoga session (max 20), 1 per rep (max 30), 25 for a session or watch workout, 5 per food (max 20), 5 per habit and 5 per completed task (max 10). Levels unlock every 250 XP.</small>
 {[['First meal',all.some(x=>x.items?.length)],['First set',count>0],['100 reps',count>=100],['7-day streak',streak>=7],['Five workouts',all.filter(x=>x.workout||x.watch?.minutes).length>=5],['All three habits',all.some(x=>x[4]&&x[5]&&x[6])]].map(([name,yes])=><div className="line" key={name}><b>{name}</b><small style={{color:yes?'#62d7af':''}}>{yes?'Earned':'Locked'}</small></div>)}</>
}
const tools=[['Live coach',ScanLine,Coach],['My plan',CalendarDays,Planner],['Recovery',Activity,Recovery],['Body timeline',ChartSpline,Timeline],['Watch',Clock,Watch],['Friends',Users,Club],['Rewards',Trophy,Awards],['AI coach',MessageCircle,Assistant]]
export default function Studio(props){
 const [tool,T]=useState(location.hash.startsWith('#race=')||sessionStorage.getItem('race')?5:null)
 const dialog=useRef()
 const total=Object.entries(props.records).filter(([k])=>k<=props.today).reduce((s,[,x])=>s+xp(x),0)
 const [name,Icon,View]=tools[tool]||[]
 useEffect(()=>{if(tool!==null)dialog.current.showModal()},[tool])
 return <><div className="studio">{tools.map(([x,I],i)=><button key={i} onClick={()=>T(i)}><I/>{i===6?total+' XP':x}</button>)}</div>
 {tool!==null&&<dialog className="toolbox" ref={dialog} onCancel={()=>T(null)} onClick={e=>{if(e.target===dialog.current)T(null)}}><div className="inside"><div className="line"><h2><Icon/>{name}</h2><button aria-label="Close" onClick={()=>T(null)}><X/></button></div>
 {tool!==5&&tool!==6&&<small>{props.date}</small>}
 <View {...props} total={total}/></div></dialog>}</>
}
