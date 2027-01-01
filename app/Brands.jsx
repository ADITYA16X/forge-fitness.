import {useEffect,useState} from 'react'
export default function Brands({q,auto,choose}){
 const [status,S]=useState(''),[products,P]=useState([]),[attempt,retry]=useState(0)
 const term=q.trim()
 useEffect(()=>{
 if(term.length<3||(!auto&&!attempt))return
 const controller=new AbortController()
 const timer=setTimeout(async()=>{
 S('Searching online…')
 try{
 const r=await fetch('/api/products?q='+encodeURIComponent(term),{signal:controller.signal})
 if(!r.ok)throw Error()
 const list=await r.json()
 if(controller.signal.aborted)return
 if(!Array.isArray(list))throw Error()
 P(list);S(list.length?'Check the package label before logging.':'No complete matches. Try Google or create a custom food.')
 }catch{if(!controller.signal.aborted)S('Online search unavailable. Try Google or enter nutrition manually.')}
 },attempt?0:850)
 return ()=>{controller.abort();clearTimeout(timer)}
 },[auto,attempt,term])
 if(term.length<3)return null
 return <><div className="wrap"><button type="button" className="link" disabled={status==='Searching online…'} onClick={()=>retry(n=>n+1)}>Search packaged foods online</button>
 <a target="_blank" rel="noreferrer" href={'https://www.google.com/search?q='+encodeURIComponent(term+' nutrition per 100g calories protein carbs fat')}>Google nutrition ↗</a></div>
 {(auto||status)&&<small role="status">{status||'Looking up the food name online…'} · <a target="_blank" rel="noreferrer" href="https://world.openfoodfacts.org/">Open Food Facts (ODbL)</a></small>}
 {products.length>0&&<div className="list">{products.map((x,i)=><button key={i} onClick={()=>choose(x)}>{x.name}<small>{x.v[0]} kcal / 100 g</small></button>)}</div>}</>
}
