import {useEffect,useState} from 'react'
import {client,googleEnabled} from './storage'
export function Access({busy,setBusy,error,H,hydrate}){
 const [mode,set]=useState('login'),[google,G]=useState(false)
 useEffect(()=>{googleEnabled().then(G)},[])
 async function submit(e){
 e.preventDefault()
 const data=new FormData(e.currentTarget),email=data.get('email').trim(),password=data.get('password')
 H('');setBusy(true)
 try{
 const options={emailRedirectTo:location.origin+'/'}
 const r=mode==='login'?await client.auth.signInWithPassword({email,password}):
 mode==='new'?await client.auth.signUp({email,password,options}):
 await client.auth.signInWithOtp({email,options})
 if(r.error)throw r.error
 if(r.data.session){await hydrate();return}
 H('Check your email to finish signing in.')
 }catch(err){H(err.message||'Unable to sign in. Please try again.')}
 finally{setBusy(false)}
 }
 async function oauth(){
 setBusy(true);H('')
 try{
 const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}})
 if(error)throw error
 }catch{setBusy(false);H('Google sign-in unavailable. Please try email.')}
 }
 return <div className="access">
 {google&&<button className="google" disabled={busy} onClick={oauth}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2q0-1-.2-2H12v4.1h6a5 5 0 0 1-2.2 3.3v2.8h3.6q3.2-3 3.2-8.2"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.4-2.6l-3.6-2.8A6.6 6.6 0 0 1 5.7 14H2v2.9A11 11 0 0 0 12 23"/><path fill="#FBBC05" d="M5.7 14a7 7 0 0 1 0-4V7H2a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.7 0 3 .6 4.3 1.7l3.2-3.2A11 11 0 0 0 2 7l3.7 3A6.6 6.6 0 0 1 12 5.4"/></svg>Continue with Google</button>}
 <div className="tabs">{['login','new','email'].map((v,i)=><button type="button" className={mode===v?'chosen':''} key={v} disabled={busy} onClick={()=>{set(v);H('')}}>{['Sign in','Sign up','Email link'][i]}</button>)}</div>
 <form onSubmit={submit}><label>Email address<input type="email" name="email" required autoComplete="email" placeholder="you@example.com"/></label>
 {mode!=='email'&&<label>Password<input key={mode} type="password" autoComplete={mode==='login'?'current-password':'new-password'} name="password" required minLength={mode==='new'?10:1} placeholder={mode==='new'?'At least 10 characters':'Your password'}/></label>}
 <button className="primary" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':mode==='new'?'Create account':'Send sign-in link'}</button>
 <small role="status">{error||(mode==='login'?'Forgot your password or used email links before? Use Email link, then set a password in Profile & goals.':mode==='new'?'Confirm your email once, then sign in with your password.':'Use a secure link to sign in or create your profile.')}</small></form></div>
}
export function Password(){
 const [msg,M]=useState(''),[busy,B]=useState(false)
 return <form onSubmit={async e=>{
 e.preventDefault()
 const f=e.currentTarget,a=new FormData(f)
 if(a.get('password')!==a.get('repeat'))return M('Passwords don’t match.')
 B(true)
 try{
 const {error}=await client.auth.updateUser({password:a.get('password')})
 if(error)throw error
 f.reset();M('Password saved. Use it next time you sign in.')
 }catch(err){M(err.message||'Try signing in with an email link again.')}finally{B(false)}
 }}>
 {['password','repeat'].map((n,i)=><label key={n}>{i?'Repeat password':'New password'}<input type="password" name={n} autoComplete="new-password" minLength="10" required placeholder="At least 10 characters"/></label>)}
 <button className="primary" disabled={busy}>Save password</button><small role="status">{msg}</small></form>
}
