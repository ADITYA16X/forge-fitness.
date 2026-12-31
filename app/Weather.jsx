'use client'
import {useEffect,useRef} from 'react'
export default function Weather(){
 const canvas=useRef()
 useEffect(()=>{
  const c=canvas.current,ctx=c.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
  let w,h,frame,last=0,strike=0,next=1800,bolt=[],drops=[]
  const rand=Math.random
  function resize(){
   w=c.clientWidth;h=c.clientHeight
   const scale=Math.min(2,devicePixelRatio)
   c.width=w*scale;c.height=h*scale;ctx.scale(scale,scale)
   drops=Array.from({length:Math.min(390,w*h/1050)},()=>({x:rand()*w,y:rand()*h,s:rand()*.85+.25}))
  }
  const observer=new ResizeObserver(resize);observer.observe(c);resize()
  function fork(x,y,length,dir,depth){
   let path=new Path2D();path.moveTo(x,y)
   for(let i=0;i<length;i++){
    y+=h*.017*rand();x+=h*.034*(rand()-.5+dir);path.lineTo(x,y)
    if(depth&&i%14===5)fork(x,y,16,rand()-.5,0)
   }
   bolt.push([path,depth?1.6:.65])
  }
  function draw(t){
   frame=requestAnimationFrame(draw)
   if(t-last<30||motion.matches||!w)return
   const dt=Math.min(50,t-last);last=t
   ctx.clearRect(0,0,w,h)
   if(t>next){strike=t;next=t+5500+rand()*5200;bolt=[];fork(w*(.77+rand()*.2),-2,65,-.1,1)}
   const age=t-strike
   if(strike&&age<620){
    ctx.save();ctx.globalAlpha=Math.max(0,1-age/620)*(age>100&&age<185?.2:1)
    ctx.fillStyle='#ff8a351c';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#fff1bf';ctx.shadowColor='#ff7224';ctx.shadowBlur=11
    for(const [path,width] of bolt){ctx.lineWidth=width;ctx.stroke(path)}
    ctx.restore()
   }
   for(const r of drops){
    r.y+=dt*r.s*.69;r.x-=dt*r.s*.23
    if(r.y>h+25){r.y=-10;r.x=rand()*w}
    if(r.x<0)r.x=w
    ctx.strokeStyle='rgba(255,226,202,'+(.08+r.s*.25)+')'
    ctx.lineWidth=.35+r.s*.54
    ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+6*r.s,r.y-18*r.s);ctx.stroke()
   }
  }
  frame=requestAnimationFrame(draw)
  return ()=>{observer.disconnect();cancelAnimationFrame(frame)}
 },[])
 return <canvas className="weather" ref={canvas} aria-hidden="true"/>
}
