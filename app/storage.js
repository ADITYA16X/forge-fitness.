import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL,token=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const client=url&&token?createClient(url,token):null
let owner
export async function load(){
 if(!client)return null
 const {data:{session},error}=await client.auth.getSession()
 if(error)throw error
 if(!session)return null
 owner=session.user.id
 const result={}
 for(let i=0;;i+=500){
 const {data,error}=await client.from('forge_entries').select('day,payload').eq('owner',owner).order('day').range(i,i+499)
 if(error)throw error
 for(const row of data)result[row.day]=row.payload
 if(data.length<500)break
 }
 return result
}
export async function store(day,payload){
 const {error}=await client.from('forge_entries').upsert({owner,day,payload},{onConflict:'owner,day'})
 if(error)throw error
}
export const guestKey='forge.aditya.device'
export async function googleEnabled(){
 try{
 const r=await fetch(url+'/auth/v1/settings',{headers:{apikey:token},cache:'no-store',signal:AbortSignal.timeout(5000)})
 return r.ok&&(await r.json()).external?.google===true
 }catch{return false}
}
export async function suggestedName(){
 const {data}=await client.auth.getSession()
 return String(data.session?.user.user_metadata?.full_name||'').slice(0,35)
}
