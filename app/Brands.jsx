import {useState} from 'react'
export default function Brands({q,choose}){
 const [status,S]=useState(''),[products,P]=useState([])
 async function find(){
 S('Searching…')
 try{
 const r=await fetch('/api/products?q='+encodeURIComponent(q.trim()))
 if(!r.ok)throw Error()
 const list=await r.json()
 if(!Array.isArray(list))throw Error()
 P(list);S(list.length?'Check the package label before logging.':'No complete matches. Try the brand or create a custom food.')
 }catch{S('Online search unavailable. Use local results or add your own food.')}
 }
 if(q.trim().length<3)return null
 return <><button type="button" className="link" disabled={status==='Searching…'} onClick={find}>Search packaged foods online</button>
 {status&&<small>{status} · <a target="_blank" rel="noreferrer" href="https://world.openfoodfacts.org/">Open Food Facts (ODbL)</a></small>}
 {products.length>0&&<div className="list">{products.map((x,i)=><button key={i} onClick={()=>choose(x)}>{x.name}<small>{x.v[0]} kcal / 100 g</small></button>)}</div>}</>
}
