import {useEffect,useState} from 'react'
import {client,googleEnabled} from './storage'

export function Access({busy,setBusy,error,H,hydrate}){
 const [google,G]=useState(null)
 useEffect(()=>{googleEnabled().then(G)},[])
 async function submit(e){
  e.preventDefault()
  const email=new FormData(e.currentTarget).get('email').trim()
  H('');setBusy(true)
  try{
   const {data,error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/'}})
   if(error)throw error
   if(data.session)await hydrate()
   else H('Check your email to finish signing in.')
  }catch(err){H(err.message||'Unable to send the link. Try again.')}
  finally{setBusy(false)}
 }
 async function oauth(){
 setBusy(true);H('')
 try{
 const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}})
 if(error)throw error
 }catch{setBusy(false);H('Google sign-in unavailable. Please reload and try again.')}
 }
 return <div className="access">
 <button className="google" disabled={busy||!google} onClick={oauth}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2q0-1-.2-2H12v4.1h6a5 5 0 0 1-2.2 3.3v2.8h3.6q3.2-3 3.2-8.2"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.4-2.6l-3.6-2.8A6.6 6.6 0 0 1 5.7 14H2v2.9A11 11 0 0 0 12 23"/><path fill="#FBBC05" d="M5.7 14a7 7 0 0 1 0-4V7H2a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.7 0 3 .6 4.3 1.7l3.2-3.2A11 11 0 0 0 2 7l3.7 3A6.6 6.6 0 0 1 12 5.4"/></svg>Continue with Google</button>
 {google===null&&<small>Checking Google sign-in…</small>}
 {google===false&&<>
  <small>Google sign-in isn’t available yet. Use a one-time email link for now.</small>
  <form onSubmit={submit}>
   <label>Email address<input type="email" name="email" required autoComplete="email" placeholder="you@example.com"/></label>
   <button className="primary" disabled={busy}>{busy?'Sending…':'Send sign-in link'}</button>
  </form>
 </>}
 {error&&<small role="status">{error}</small>}
 </div>
}
