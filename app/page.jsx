import {client,load,store,guestKey,suggestedName} from './storage'
import {useState as state,useEffect,useRef} from 'react'
import {Volume2,VolumeX,LayoutDashboard,Utensils,Dumbbell,ChartNoAxesCombined,CloudLightning,ChevronDown,ChevronLeft,ChevronRight,CalendarDays,ScanLine,Plus,Flame,Target,EggFried,Wheat,Droplet,GlassWater,Moon,Flower2,Check,Trash2,X,Camera,Search,Settings2,Beef,ListChecks,Clock3,Ellipsis,Minus,Pencil,CloudRain,Zap} from 'lucide-react'
import Weather from './Weather'
import {search} from './search'
import {Snap} from './Camera'
import Brands from './Brands'
import {Access,Password} from './Access'
import {lazy,Suspense} from 'react'
const Yoga=lazy(()=>import('./Yoga'))
import Studio from './Studio'
import './studio.css'
import {estimate} from './portion'
import {recognize,identify} from './scan'
const meals=['Breakfast','Lunch','Dinner','Snacks'],labels=['Calories','Protein','Carbs','Fat','Water','Sleep','Meditation'],units=['kcal','g','g','g','ml','h','min'],colors=['#ff702d','#61b5ff','#b193ff','#ffc052','#58b6ff','#ac91ff','#54d4b0']
const nav=['Overview','Nutrition','Workout','Habits','Progress','Yoga'],navIcons=[LayoutDashboard,Utensils,Dumbbell,ListChecks,ChartNoAxesCombined,Flower2]
const defaults={name:'Athlete',goals:[2400,150,285,73,3000,8,15],split:['Rest','Push','Pull','Legs','Push','Pull','Legs'],custom:[]}
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function shift(day,i){let d=new Date(day+'T12:00');d.setDate(d.getDate()+i);return key(d)}
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:1})
function totals(d){return [0,1,2,3].map(i=>(d?.items||[]).reduce((s,f)=>s+f.v[i]*f.g/100,0))}
const pct=(a,b)=>Math.min(100,a*100/b)
function Bar({a,b,color}){return <div className="bar"><div style={{background:color,width:pct(a,b)+'%'}}/></div>}
function Modal({title,close,children}){
const ref=useRef()
useEffect(()=>{const el=ref.current;el.showModal();return ()=>el.close()},[])
return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div className="inside"><div className="line"><h2>{title}</h2><button aria-label="Close" onClick={close}><X/></button></div>{children}</div></dialog>}
let catalog
function MealForm({initial,scan,custom,save,create,records,date}){
const [meal,M]=state(initial),[food,F]=state(null),[q,Q]=state(''),[grams,G]=state(''),[cam,C]=state(false),[db,J]=state([]),[limit,more]=state(40),[photo,P]=state(''),[status,S]=state(''),[matches,A]=state([]),[manual,U]=state(false)
const ref=useRef(0)
const [image,setImage]=state(null),[diameter,resize]=state(26)
const guess=food&&photo?estimate(food,image,diameter):null
useEffect(()=>{
 catalog??=Promise.all(['/usda.json','/dishes.json'].map(path=>fetch(path).then(r=>r.json()).catch(()=>null))).then(([a,b])=>{
 if(!a||!b)catalog=null
 return a||b?[...(a||[]),...(b||[]).map(([id,name,v,units])=>({id,name,v,units}))]:null
 })
 catalog.then(J)
},[])
const recent=[]
for(const k of Object.keys(records).filter(k=>k<=date).sort().reverse()){
 for(const f of [...(records[k].items||[])].reverse())if(recent.length<5&&!recent.some(x=>x.name===f.name))recent.push(f)
 if(recent.length===5)break
}
function choose(f){ref.current++;if(f.lookup){Q(f.name);S('Checking possible online matches. Confirm the label before logging.');return}G(photo?estimate(f,image,diameter).g:'');F(f);U(false);if(photo)S('') }

useEffect(()=>()=>{if(photo)URL.revokeObjectURL(photo)},[photo])
async function secondLook(file,id){
 const name=await identify(file)
 if(id!==ref.current)return
 if(name){Q(name);S('Possible match · '+name+'. Check the food and portion.')}
 else S('Type a dish name to look it up or use Google Lens.')
}
async function analyze(file){
 if(!file)return;C(false);G('');setImage(null);resize(26)
 const id=++ref.current;P(URL.createObjectURL(file));S('Scanning on device… First scan downloads an 85 MB model.');A([]);F(null);Q('');U(false)
 let frame;try{const res=await recognize(file,x=>{if(id===ref.current){frame=x;setImage(x)}});if(id===ref.current){if(!res.length){await secondLook(file,id);return}if(res[0]?.lookup){Q(res[0].name);A(res);S("Possible brand detected. Checking online by name only.");return}if(res.length===1){F(res[0]);G(estimate(res[0],frame,26).g);S('');A(res);return}S(res.length?'Select a food to review its estimated weight.':'No confident match. Type the dish name to look it up or use Google Lens.');A(res)}}catch{if(id===ref.current)await secondLook(file,id)}
}
let list=search(custom,db||[],q)
if(cam)return <Snap take={analyze} cancel={()=>C(false)}/>
return <><div className="tabs">{meals.map((m,i)=><button key={m} className={meal===i?'chosen':''} onClick={()=>M(i)}>{m}</button>)}</div>
<div className="shoot"><button className="primary" onClick={()=>C(true)}><Camera/>{photo?'Retake':'Take photo'}</button><label className="upload">Upload from gallery<input type="file" accept="image/*" hidden onChange={e=>{analyze(e.target.files[0]);e.target.value=''}}/></label></div>
{photo&&<img className="preview" src={photo} alt="Meal preview"/>}
{(scan||photo)&&!food&&<small>{status||'Photos stay on this device. Unmatched food names may be searched online. First scan downloads 85 MB. For best results, photograph one food from above with the whole plate visible.'}</small>}
{scan&&!photo&&<button className="link" onClick={async()=>analyze(await (await fetch('/salmon.webp')).blob())}>Try a sample photo</button>}
{matches.length>0&&!food&&<div className="wrap">{matches.map(f=><button className={food===f?'chosen':''} key={f.name} onClick={()=>{choose(f)}}>{f.name} {f.lookup?'· online':'· ≈ '+estimate(f,image,diameter).g+' g'}</button>)}</div>}
{photo&&!food&&!manual&&matches.length>0&&window.LanguageModel&&<button type="button" onClick={async()=>{const id=++ref.current;S('Checking another match…');await secondLook(await (await fetch(photo)).blob(),id)}}>Try another identification</button>}
{manual?<form onSubmit={e=>{e.preventDefault();let a=Array.from(new FormData(e.target).values());const f={name:a[0].trim(),v:a.slice(1).map(Number)};if(!f.name)return;create(f);choose(f)}}><label>Food name<input name="name" required maxLength="50" defaultValue={q}/></label><small>Enter nutrition per 100 g</small><div className="fields">{labels.slice(0,4).map((l,i)=><label key={l}>{l} ({units[i]})<input required type="number" step="0.1" min="0" max="1000" name={l}/></label>)}</div><button className="primary">Save food</button><button type="button" onClick={()=>U(false)}>Cancel</button></form>:food?<form onSubmit={e=>{e.preventDefault();save({...food,meal,g:+grams})}}>
<div className="line"><b>{food.name}</b><button type="button" className="link" onClick={()=>{F(null);Q('')}}>Change food</button></div>
<div className="wrap">{(food.units||[]).map(([unit,g],i)=><button type="button" key={i} onClick={()=>G(+g.toFixed(1))}>{unit} ≈ {g} g</button>)}</div>
{guess&&<div style={{background:'#272321',borderRadius:12,padding:14}}>
<div className="line"><b style={{color:'var(--orange)'}}>{guess.mode==='serving'?'Typical serving':'Photo estimate'} · ≈ {guess.g} g</b>{Number(grams)!==guess.g&&<button type="button" className="link" onClick={()=>G(guess.g)}>Reset</button>}</div>
<small style={{marginTop:6}}>{guess.note}</small>
{guess.mode==='plate'&&<label style={{display:'block',marginTop:10}}>Assumed plate diameter · {diameter} cm<input style={{padding:0,accentColor:'var(--orange)'}} type="range" min="15" max="36" value={diameter} onChange={e=>{resize(+e.target.value);G(estimate(food,image,+e.target.value).g)}}/></label>}
</div>}
{food.code&&!custom.some(x=>x.code===food.code)&&<button type="button" onClick={()=>create(food)}>Save to my foods</button>}
<label>Portion in grams<input required type="number" min="0.1" step="0.1" max="10000" placeholder="Enter weight" value={grams} onChange={e=>G(e.target.value)}/></label>
<div className="tabs">{food.v.map((n,i)=><div key={i}><small>{labels[i]}</small><b style={{color:colors[i]}}>{grams?fmt(n*grams/100):"—"} {units[i]}</b></div>)}</div><small>Estimated values. Ingredients and serving sizes vary.</small><button className="primary">Add to {meals[meal].toLowerCase()}</button></form>:<>
{!photo&&!q&&recent.length>0&&<><small>Recent foods · reuse a portion</small><div className="wrap">{recent.map(x=><button key={x.name} onClick={()=>{choose(x);G(x.g)}}>{x.name} · {x.g} g</button>)}</div></>}
<input maxLength={80} placeholder="Search foods, e.g. chhole bhature" value={q} onChange={e=>{if(photo){ref.current++;S("Choose a food for this photo.")}Q(e.target.value);more(40)}}/><Brands key={q} q={q} auto={(!list.length&&(db===null||db.length>0))||matches.some(f=>f.lookup&&f.name===q)} choose={choose}/>
{photo&&<small>Unrecognized dish? <a target="_blank" rel="noreferrer" href="https://lens.google.com/">Open Google Lens</a> and upload it there if you want Google to identify it. Search the name here.</small>}<small>{list.length} results · {db===null?'USDA offline':db.length?'Includes USDA FoodData Central':'Loading USDA…'}</small><div className="list">{list.slice(0,limit).map((f,i)=><button key={i} onClick={()=>choose(f)}>{f.name}<small>{f.v[0]} kcal / 100 g</small></button>)}{list.length>limit&&<button onClick={()=>more(limit+50)}>More results</button>}{!list.length&&<small>No foods found</small>}</div><button onClick={()=>{ref.current++;U(true)}}><Plus/>Create custom food</button></>}
</>}
function LoggedFood({f,update,remove}){
 const [editing,E]=state(false),[g,G]=state(f.g)
 if(editing)return <form onSubmit={e=>{e.preventDefault();update(+g);E(false)}}>
 <label>{f.name} · grams<input type="number" step="0.1" min="0.1" max="10000" required value={g} onChange={e=>G(e.target.value)}/></label>
 <small>{f.v.map((v,i)=>fmt(v*g/100)+' '+units[i]+' '+labels[i]).join(' · ')}</small>
 <div className="line"><button type="button" onClick={()=>{G(f.g);E(false)}}>Cancel</button><button className="primary">Save portion</button></div></form>
 return <div className="line task"><div>{f.name}<small>{f.g} g · {fmt(f.g*f.v[0]/100)} kcal</small></div><button className="link" onClick={()=>E(true)}>Edit</button><button aria-label="Remove food" onClick={remove}><Trash2/></button></div>
}
export default function Home(){
const [sound,V]=state(false),[records,R]=state({}),[date,D]=state(''),[tab,T]=state(0),[modal,B]=state(''),[slot,L]=state(0),[storm,E]=state(true),[note,N]=state(''),[error,H]=state(''),[ready,Y]=state(false)
const [stage,setStage]=state('loading'),[busy,setBusy]=state(false)
const audio=useRef(),timer=useRef(),queue=useRef(Promise.resolve()),local=useRef(false)
async function hydrate(){
try{
const records=await load()
if(!records){
 if(location.hash.includes('error=')){H('Sign-in was cancelled or expired. Try again.');history.replaceState(null,'',location.pathname)}
 setStage('guest');return}
R({profile:{...defaults,name:records.profile?'':await suggestedName()},...records})
setStage(records.profile?'dashboard':'create')
Y(true)
}catch{H('Could not load your profile. Reload to retry.');setStage('failed')}
}
useEffect(()=>{
if(location.hash.startsWith('#race='))sessionStorage.setItem('race',location.hash);D(key(new Date()));E(localStorage.getItem('storm')!=='off')
hydrate()
const subscription=client?.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.reload()})
function reset(e){if(e.persisted)location.reload()}
window.addEventListener('pageshow',reset)
return ()=>{subscription?.data.subscription.unsubscribe();window.removeEventListener('pageshow',reset)}
},[])
function device(){
 local.current=true
 const records=JSON.parse(localStorage.getItem(guestKey)||'{}')
 R({profile:{...defaults,name:''},...records})
 setStage(records.profile?'dashboard':'create')
 Y(true)
}
async function signOut(){
 await queue.current
 if(!local.current){const {error}=await client.auth.signOut({scope:'local'});if(error){H(error.message);return}}
 location.reload()
}
async function createProfile(e){
 e.preventDefault()
 const data=new FormData(e.currentTarget)
 const name=data.get('name').trim()
 if(!name){H('Enter a display name.');return}
 const value={...defaults,name,focus:data.get('focus'),goals:goals.map((n,i)=>Number(data.get('goal'+i)||n))}
 setBusy(true);H('')
 try{
 if(local.current)localStorage.setItem(guestKey,JSON.stringify({profile:value}))
 else await store('profile',value)
 R({profile:value});setStage('dashboard');Y(true)
 }catch{H('Profile could not be saved. Please reload and try again.')}
 finally{setBusy(false)}
}
const p=records.profile||defaults,goals=p.goals,d={items:[],4:0,5:0,6:0,tasks:[],...records[date]},t=totals(d),today=key(new Date()),dt=new Date((date||today)+'T12:00'),day=dt.getDay(),plan=d.workout?.name||p.split[day]
function toggleAudio(){
 if(sound){audio.current.close();V(false);return}
 const ctx=new AudioContext();audio.current=ctx
 const buf=ctx.createBuffer(1,ctx.sampleRate*18,ctx.sampleRate),data=buf.getChannelData(0)
 let rumble=0,rain=0
 for(let i=0;i<data.length;i++){
 const t=i/ctx.sampleRate,n=Math.random()*2-1
 rumble=rumble*.984+n*.016;rain=rain*.7+n*.3
 const envelope=t<1?0:Math.min(1,(t-1)*6)*Math.exp(-(t-1)*.47)
 data[i]=rain*.07+rumble*envelope*1.3
 }
 const source=ctx.createBufferSource();source.buffer=buf;source.loop=true;source.connect(ctx.destination);source.start();V(true)
}
function save(v,profile=false,msg='Saved'){
 if(!ready)return
 const k=profile?'profile':date,value={...(profile?p:d),...v}
 const updated={...records,[k]:value};R(updated)
 if(local.current){try{localStorage.setItem(guestKey,JSON.stringify(updated))}catch{H('Storage full. Changes could not be saved.');return}}
 else queue.current=queue.current.then(()=>store(k,value)).catch(()=>H('Changes may not have synced. Check your connection and retry.'))
 N(msg);clearTimeout(timer.current);timer.current=setTimeout(()=>N(''),2200)
}
function open(m,i=0){L(i);B(m)}
const close=()=>B('')
let remaining=goals[0]-Math.round(t[0]),streak=0
function active(x){return x&&(x.yoga?.length||x.sets?.length||x.watch||x.items?.length||x.workout||x[4]||x[5]||x[6]||x.tasks?.some(z=>z.done))}
for(let i=active(records[today])?0:-1;active(records[shift(today,i)]);i--)streak++
const add=(i,n)=>save({[i]:Math.max(0,d[i]+n)},false,'Water updated')
const entries=i=>d.items.filter(f=>f.meal===i)
const dateControl=<div className="date"><button aria-label="Previous day" onClick={()=>D(shift(date,-1))}><ChevronLeft/></button><label><CalendarDays/>{date===today?'Today, ':''}{dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}<input aria-label="Select date" type="date" value={date} onChange={e=>e.target.value&&D(e.target.value)}/></label><button aria-label="Next day" onClick={()=>D(shift(date,1))}><ChevronRight/></button></div>
const effects=<><button aria-label="Rain and thunder audio" title={sound?'Mute rain and thunder':'Play rain and thunder'} onClick={toggleAudio}>{sound?<Volume2/>:<VolumeX/>}</button><button title={storm?'Turn storm off':'Turn storm on'} aria-label="Storm effects" aria-pressed={storm} onClick={()=>{localStorage.setItem('storm',storm?'off':'on');E(!storm)}}><CloudLightning/></button></>
if(stage!=='dashboard')return <div className="welcome">
<header><div className="shell head"><div className="logo"><img src="/favicon.svg" alt=""/>FORGE</div><div className="tools">{effects}{stage==='create'?<button onClick={signOut}>Back</button>:<span className="creator">by Aditya</span>}</div></div></header>
<main className="shell">
<section className={'intro hero '+(storm?'storm':'')}>{storm&&<Weather/>}
{stage==='create'?<form onSubmit={createProfile} className="setup">
<h1>Create your profile<em>.</em></h1>
<p>{local.current?'Saved in this browser. Anyone using this browser profile can access these logs.':'Your logs and targets are private to your account.'}</p>
<label>Display name<input name="name" required maxLength="35" defaultValue={p.name} placeholder="Your name"/></label>
<label>Training focus<select name="focus"><option>General fitness</option><option>Build muscle</option><option>Strength</option><option>Endurance</option><option>Weight management</option></select></label>
<div className="fields">{labels.slice(0,2).map((label,i)=><label key={i}>{label} ({units[i]}/day)<input name={'goal'+i} type="number" min="1" max={i?1000:20000} required defaultValue={goals[i]}/></label>)}</div>
<small>These are sample targets. You can edit all goals later.</small>
{error&&<p role="alert">{error}</p>}<button disabled={busy} className="primary">{busy?'Saving…':'Create profile'}</button>
</form>:<div className="pitch"><h1>Fuel your training<em>.</em><br/>Track your <em>progress.</em></h1>
<p>Scan meals, plan your workout split and track daily habits in one personal dashboard.</p>
{stage==='guest'?<>{client?<Access {...{busy,setBusy,error,H,hydrate}}/>:null}
<button className={client?'link':'primary'} onClick={device}>{localStorage.getItem(guestKey)?'Open device profile':client?'Continue on this device':'Create device profile'}</button>
<small>Device profiles stay in this browser and don’t sync.</small>
</>:stage==='failed'?<button className="primary" onClick={()=>location.reload()}>{error}</button>:<small>Loading your tracker…</small>}</div>}
</section>
{stage==='guest'&&<div className="habits highlights">{[[ScanLine,'Nutrition','Scan a meal or search 13,300+ foods. Check portions and macros before logging.'],[Dumbbell,'Training','Plan your week and record exercises, sets and session length.'],[Moon,'Recovery','Track water, sleep and meditation alongside your daily tasks.']].map(([Icon,name,description])=><section key={name}><h2><Icon/>{name}</h2><p>{description}</p></section>)}</div>}
<footer>FORGE Fitness · Aditya</footer></main></div>
return <><header><div className="shell head"><button className="logo" onClick={()=>T(0)}><img src="/favicon.svg"/>FORGE</button><nav>{nav.map((name,i)=>{const Icon=navIcons[i];return <button key={name} className={tab===i?'active':''} onClick={()=>T(i)}><Icon/>{name}</button>})}</nav>
<div className="tools">{effects}<span className="streak" title="Consecutive days logged"><Flame/>{streak}</span><button className="avatar" aria-label="Edit profile" onClick={()=>open('Profile & goals')}><span>{p.name.split(' ').map(a=>a[0]).join('').slice(0,2).toUpperCase()}</span><ChevronDown/></button></div></div></header>
<main className="shell">{error&&<p role="alert">{error}</p>}
<section className={'hero '+(storm?'storm ':'')+(tab===5?'zen':'')}>{storm&&<Weather/>}{dateControl}<h1>{tab?nav[tab]:<>Welcome back, {p.name.split(' ')[0]}</>}<em>.</em></h1>
{tab===5?<p>{d.yoga?.length?d.yoga.length+' sessions logged':'Find a quiet space and roll out your mat.'}</p>:<div className="actions"><button className="primary" onClick={()=>open('Scan meal')}><ScanLine/>Scan meal</button><button onClick={()=>open('Log food')}><Plus/>Log food</button></div>}</section>
{tab===5&&<Suspense fallback={<p>Opening yoga…</p>}><Yoga key={date} {...{d,date,p,save,records,shift}}/></Suspense>}
{[0,2,4].includes(tab)&&<Studio key={date+':'+tab} {...{date,records,d,p,save,streak,shift,tab,today}}/>}
{tab<2&&<div className="grid">
<section><div className="line"><h2><Flame/>Daily nutrition</h2><button className="edit" onClick={()=>open('Profile & goals')}><Settings2/>Edit goals</button></div>
<div className="nutrition"><div className="ring" style={{'--progress':pct(t[0],goals[0])+'%'}}><div><Flame fill="currentColor"/><strong>{fmt(Math.abs(remaining))}</strong><small>kcal {remaining<0?'over':'left'}</small></div></div>
<div className="macros">{[Beef,Wheat,Droplet].map((Icon,k)=>{let i=k+1;return <div key={i}><div className="line"><b><Icon color={colors[i]}/>{labels[i]}</b><span><b>{fmt(t[i])}</b> / {goals[i]}g</span></div><Bar a={t[i]} b={goals[i]} color={colors[i]}/></div>})}</div></div>
<div className="summary"><span><Utensils/>Eaten <b>{fmt(Math.round(t[0]))} kcal</b></span><span><Target/>Goal <b>{fmt(goals[0])} kcal</b></span></div>
</section>
<section className="meals"><div className="line"><h2><Utensils/>Meal log</h2><small>{d.items.length} item{d.items.length===1?'':'s'}</small></div>
{meals.map((m,i)=><div className="meal" key={m}><button onClick={()=>open(entries(i).length?m:'Log food',i)}><div className="dish" style={{backgroundPosition:(i%2)*100+'% '+Math.floor(i/2)*100+'%'}}/><div><b>{m}</b>{entries(i).length>0&&<small>{entries(i).map(f=>f.name).join(', ')}</small>}</div><span>{fmt(Math.round(totals({items:entries(i)})[0]))} kcal</span></button><button className="plus" aria-label={'Add to '+m} onClick={()=>open('Log food',i)}><Plus/></button></div>)}</section></div>}
{(tab===0||tab===3)&&<><h2 className="sub">Daily habits</h2><div className="habits">{[GlassWater,Moon,Flower2].map((Icon,k)=>{let i=k+4;return <section key={i} style={{'--tone':colors[i]}}><div className="line"><h3><Icon/>{labels[i]}{i===4?' intake':''}</h3><button className="plus" aria-label={'Log '+labels[i]} onClick={()=>open(labels[i],i)}><Plus/></button></div><p><strong>{fmt(d[i])}</strong> / {fmt(goals[i])} {units[i]}</p><Bar a={d[i]} b={goals[i]} color={colors[i]}/>{i===4&&<button className="quick" onClick={()=>add(4,250)}>+ 250 ml</button>}</section>})}</div></>}
<div className="grid bottom">
{(tab===0||tab===2)&&<section><div className="line"><h2><Dumbbell/>Workout split</h2><button className="edit" onClick={()=>open('Edit split')}><Pencil/>Edit split</button></div>
<div className="week">{['S','M','T','W','T','F','S'].map((v,i)=><button title={p.split[i]} key={i} className={day===i?'chosen':''} onClick={()=>D(shift(date,i-day))}>{v}<small>{p.split[i]}</small></button>)}</div><div className="line"><div><b>{plan}</b><small>{d.workout?d.workout.min+' min · '+d.workout.notes:'Scheduled'}</small></div><button className="primary" onClick={()=>open('Workout')}>{d.workout?'Edit workout':'Log workout'}</button></div></section>}
{(tab===0||tab===3)&&<section><div className="line"><h2><ListChecks/>Daily tasks</h2><small>{d.tasks.filter(a=>a.done).length} / {d.tasks.length} complete</small></div>
{d.tasks.map((a,i)=><div className="line task" key={i}><label><input type="checkbox" checked={a.done} onChange={()=>save({tasks:d.tasks.map(x=>x===a?{...a,done:!a.done}:x)})}/>{a.name}</label><button aria-label="Delete task" onClick={()=>save({tasks:d.tasks.filter(x=>x!==a)})}><Trash2/></button></div>)}
<form className="line task" onSubmit={e=>{e.preventDefault();let input=e.target.elements.task;if(input.value.trim())save({tasks:[...d.tasks,{name:input.value.trim(),done:false}]});input.value=''}}><input name="task" placeholder="Add a task for this day" required maxLength="100"/><button className="plus" aria-label="Add task"><Plus/></button></form></section>}
</div>
{tab===4&&<section className="history"><h2><ChartNoAxesCombined/>Last 7 days</h2>{Array.from({length:7},(_,i)=>{let k=shift(date,-i),x=records[k]||{},a=totals(x);return <button key={k} onClick={()=>{D(k);T(0)}}><b>{k}</b><span>{fmt(Math.round(a[0]))} kcal · {fmt(a[1])}g protein · {fmt(a[2])}g carbs · {fmt(a[3])}g fat</span><small>{x[4]||0} ml water · {x[5]||0} h sleep · {x[6]||0} min meditation · {x.workout?.name||'No workout'}</small></button>})}</section>}
<footer>FORGE Fitness · Aditya</footer></main>
{modal&&<Modal key={modal} title={modal} close={close}>
{!ready?<p>{error||'Loading profile…'}</p>:modal==='Set password'?<Password/>:modal==='Log food'||modal==='Scan meal'?<MealForm records={records} date={date} initial={slot} scan={modal==='Scan meal'} custom={p.custom} create={f=>save({custom:[f,...p.custom]},true)} save={f=>{save({items:[...d.items,f]},false,'Meal updated');close()}}/>:meals.includes(modal)?<>
{entries(slot).map((f,i)=><LoggedFood key={i+f.name+':'+f.g} f={f} update={g=>save({items:d.items.map(x=>x===f?{...f,g}:x)},false,'Portion updated')} remove={()=>save({items:d.items.filter(x=>x!==f)})}/>)}<button className="primary" onClick={()=>open('Log food',slot)}>Add food</button></>:<form onSubmit={e=>{
e.preventDefault();const a=Array.from(new FormData(e.target).values())
if(modal==='Profile & goals')save({name:a[0].trim()||p.name,goals:a.slice(1,8).map(Number),focus:a[8]},true)
else if(modal==='Edit split')save({split:a},true)
else if(modal==='Workout')save({workout:{name:a[0],min:a[1],notes:a[2]}})
else save({[slot]:+a[0]})
close()
}}>
{modal==='Profile & goals'?<><label>Display name<input required maxLength="35" name="user" defaultValue={p.name}/></label><small>Set your personal daily targets. Defaults are examples.</small><div className="fields">{labels.map((l,i)=><label key={l}>{l} ({units[i]})<input name={l} type="number" min={i===5?0.1:1} max={[20000,1000,3000,1000,30000,24,1440][i]} step={i===5?0.1:1} required defaultValue={goals[i]}/></label>)}</div><label>Training focus<input name="focus" maxLength="50" defaultValue={p.focus||'General fitness'}/></label>{!local.current&&<button type="button" onClick={()=>open('Set password')}>Set or change password</button>}<button type="button" onClick={signOut}>{local.current?'Return to home':'Sign out'}</button></>:modal==='Edit split'?<div className="fields">{['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((n,i)=><label key={n}>{n}<input name={n} required maxLength="30" defaultValue={p.split[i]}/></label>)}</div>:modal==='Workout'?<><label>Session<input required name="session" maxLength="50" defaultValue={plan}/></label><label>Minutes<input required type="number" name="duration" min="0" max="1440" defaultValue={d.workout?.min??45}/></label><label>Exercises and sets<textarea name="notes" maxLength="2000" defaultValue={d.workout?.notes} placeholder="Bench press, 3 × 10…"/></label>{d.workout&&<button type="button" onClick={()=>{save({workout:null});close()}}>Remove workout</button>}</>:<><label>Daily total ({units[slot]})<input name="total" required type="number" step={slot===5?0.1:1} min="0" max={slot===5?24:slot===6?1440:50000} defaultValue={d[slot]}/></label>{slot===4&&<div className="tabs">{[250,500,750].map(n=><button key={n} type="button" onClick={()=>{add(4,n);close()}}>+ {n} ml</button>)}</div>}</>}
<button className="primary">Save changes</button></form>}</Modal>}
{note&&!modal&&<div className="toast" role="status"><Check/>{note}</div>}</>}
