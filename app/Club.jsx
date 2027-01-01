import {useEffect,useState} from 'react'
import {client} from './storage'
import {reps,xp} from './fitness'
const events=['Push-ups','Squats','Workout days','XP']
export default function Club({p,records,save,today,shift}){
 const clubs=p.clubs||[],friends=p.friends||[]
 const [idx,I]=useState(0),[users,U]=useState([]),[info,S]=useState(''),[notice,N]=useState(''),[invite,V]=useState(new URLSearchParams((location.hash||sessionStorage.getItem('race')||'').slice(1)).get('race')||'')
 const club=clubs[idx]
 const key=club?.code||''
 const [id,type,start,goal]=key.split('.')
 const score=club?Array.from({length:7},(_,i)=>records[shift(start,i)]).reduce((n,x)=>n+(type==='3'?xp(x):type==='2'?Number(!!(x?.workout||x?.sets?.length||x?.watch?.minutes)):reps(x,events[type])),0):0
 useEffect(()=>{
 if(!club)return
 if(!client){S('Local challenge · cloud connection unavailable');return}
 U([]);S('Joining room…')
 const channel=client.channel('challenge-'+id,{config:{presence:{key:club.me}}})
 let active=true
 channel.on('presence',{event:'sync'},()=>{
 if(!active)return
 const entries=Object.values(channel.presenceState()).map(a=>a.at(-1)).filter(x=>typeof x?.name==='string'&&Number.isFinite(x.score))
 U(entries.sort((a,b)=>b.score-a.score))
 }).subscribe(async status=>{
 if(!active)return
 if(status==='SUBSCRIBED'){S('Live');await channel.track({name:club.name,score,member:club.me})}
 else if(status!=='CLOSED')S('Room offline. Reopen to reconnect.')
 })
 return ()=>{active=false;client.removeChannel(channel)}
 },[key,score])
 function add(code,name){
 if(!/^[a-f0-9-]{36}\.[0-3]\.20\d\d-\d\d-\d\d\.[1-9]\d{0,4}$/.test(code))return N('Invalid challenge link.')
 const date=code.split('.')[2]
 if(!Number.isFinite(Date.parse(date))||shift(date,0)!==date)return N('Invalid challenge date.')
 if(!name.trim())return N('Choose a nickname.')
 const same=clubs.findIndex(x=>x.code===code)
 if(same>=0){I(same);return}
 save({clubs:[...clubs,{me:crypto.randomUUID(),code,name:name.trim()}]},true)
 I(clubs.length);N('');V('')
 sessionStorage.removeItem('race');if(location.hash.startsWith('#race='))history.replaceState(null,'',location.pathname)
 }
 const link=location.origin+'/#race='+key
 return <><small>Compete with friends in seven-day rooms. Anyone with the invite can see your nickname and total while you both have Friends open. Scores are self-reported. Save friends to keep their last shared score. Invite links work for anyone who has them.</small>
 {clubs.length>0&&<select aria-label="Saved challenges" value={idx} onChange={e=>I(+e.target.value)}>{clubs.map(({code},i)=><option value={i} key={code}>{events[code.split('.')[1]]} · {code.split('.')[2]} · {code.slice(0,4)}</option>)}</select>}
 {club&&<><div className="line"><h3>{events[type]} · {score} / {goal}</h3><small>{info}</small></div><small>{start} through {shift(start,6)} {score>=Number(goal)?' · Goal reached!':''}</small>
 {users.map((x,i)=><div key={i} className="line"><b>{x.name.slice(0,24)} · {x.score}</b>{x.member!==club.me&&typeof x.member==='string'&&x.member.length===36&&<button className="link" onClick={()=>save({friends:[...friends.filter(f=>f.id!==x.member),{id:x.member,name:x.name.slice(0,24),score:x.score,room:key}]},true)}>{friends.some(f=>f.id===x.member)?'Update score':'Save friend'}</button>}</div>)}
 <input readOnly aria-label="Invite link" value={link} onFocus={e=>e.target.select()}/><div className="line"><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(link);N('Invite copied')}catch{N('Copy the link above.')}}}>Copy invite</button><button onClick={()=>{save({clubs:clubs.filter((_,i)=>i!==idx)},true);I(0)}}>Leave room</button></div></>}
 {friends.length>0&&<><h3>Saved friends</h3>{friends.map(f=><div className="line" key={f.id}><div><b>{f.name}</b><small>{events[f.room.split('.')[1]]} · {f.score} last saved</small></div><button onClick={()=>save({friends:friends.filter(x=>x.id!==f.id)},true)}>Remove</button></div>)}</>}
 <form onSubmit={e=>{e.preventDefault();const a=new FormData(e.target);add(invite.trim().split('#race=').at(-1)||[crypto.randomUUID(),a.get('type'),today,a.get('goal')].join('.'),a.get('name'))}}>
 <label>Nickname<input name="name" defaultValue={p.name.split(' ')[0]} required maxLength={24}/></label>
 <label>Friend’s invite link (leave blank to create)<input value={invite} onChange={e=>V(e.target.value)} placeholder="Paste invite"/></label>
 {!invite&&<div className="fields"><label>Challenge<select name="type">{events.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label><label>Target<input required name="goal" type="number" min="1" max="99999" defaultValue="50"/></label></div>}
 <button className="primary">{invite?'Join friends':'Create challenge'}</button></form><small role="status">{notice}</small></>
}
