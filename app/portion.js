// 224 px centre crop shared with the classifier. Find a centred rim, then
// estimate foreground relative to a robust sample of the plate surface.
const N=224,C=N/2
const median=a=>a.sort((x,y)=>x-y)[a.length>>1]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function circles(mask){
 // Peaks of the interior distance map approximate separated round pieces.
 const d=Float32Array.from(mask,x=>x?N:0)
 for(const sign of [1,-1]){
 for(let i=sign===1?N+1:d.length-N-2;i>=N+1&&i<d.length-N-1;i+=sign){
 if(d[i])d[i]=Math.min(d[i],1+d[i-sign],1+d[i-N*sign],1.414+d[i-N*sign-1],1.414+d[i-N*sign+1])
 }}
 const peaks=[]
 for(let i=N;i<d.length-N;i++){
 const r=d[i]
 if(r>=3.5&&r<=28&&r>=d[i-1]&&r>=d[i+1]&&r>=d[i-N]&&r>=d[i+N])peaks.push({x:i%N,y:i/N|0,r})
 }
 const keep=[]
 for(const p of peaks.sort((a,b)=>b.r-a.r)){
 if(keep.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>.85*(p.r+q.r)))keep.push(p)
 if(keep.length>120)return 0
 }
 return keep.length
}
export function inspect(pixels){
 const rgb=i=>[pixels[i*4],pixels[i*4+1],pixels[i*4+2]]
 const diff=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 const rays=Array.from({length:72},(_,i)=>{
 const a=Math.PI*i/36
 return r=>rgb(Math.round(C+r*Math.cos(a))+N*Math.round(C+r*Math.sin(a)))
 })
 let rim=0,strength=0
 for(let r=109;r>=63;r--){
 let hits=0
 for(const at of rays)if(Math.max(diff(at(r),at(r+2)),diff(at(r-2),at(r)))>55)hits++
 if(hits>strength){strength=hits;rim=r}
 if(hits>=42)break
 }
 const plate=strength>=38
 const radius=plate?rim*.91:108
 const samples=rays.flatMap(at=>[at(radius*.93),at(radius*.99)])
 const neutral=samples.filter(a=>Math.max(...a)-Math.min(...a)<32)
 if(plate&&neutral.length>=samples.length*.3)samples.splice(0,samples.length,...neutral)
 const bg=[0,1,2].map(k=>median(samples.map(x=>x[k])))
 const noise=median(samples.map(x=>diff(x,bg)))
 const threshold=clamp(noise*2.4,48,115)
 const mask=new Uint8Array(N*N)
 let count=0,area=0,edge=0
 for(let i=0;i<mask.length;i++){
 const distance=Math.hypot(i%N-C,(i/N|0)-C)
 if(distance>radius)continue
 area++
 if(diff(rgb(i),bg)>threshold){
 mask[i]=1;count++
 if(distance>radius*.96)edge++
 }
 }
 const fraction=count/area
 const usable=noise<65&&fraction>.012&&fraction<.88&&edge/area<.048
 return {plate,fraction,usable,pieces:usable?circles(mask):0,pixels}
}
function serving(food){
 const n=food.name.toLowerCase()
 const unit=food.units?.find(([u,g])=>/^1 (medium|cup|serving|piece|slice)\b/i.test(u)&&g>0&&g<=500)
 if(unit)return unit[1]
 for(const [pattern,g] of [
 [/oil|ghee|butter|honey|sugar|sauce|dressing/,15],
 [/nuts|almonds|seeds|whey|cheese|raisins/,30],
 [/bread|roti|chapati|idli|egg\b|biscuit|cookie/,50],
 [/banana|mango|orange|apple$|avocado/,140],
 [/salmon|chicken breast|steak|paneer|tofu|fish|grapes/,150],
 [/soup|milk|coffee|tea\b|juice|smoothie/,240],
 [/biryani|pasta|noodles|curry|rice|dal |ramen/,220],
 [/salad|spinach|lettuce|broccoli/,90]
 ])if(pattern.test(n))return g
 return 125
}
export function estimate(food,image,diameter=26){
 const typical=serving(food)
 const fallback={g:Math.max(1,Math.round(typical)),note:'Serving suggestion only. The photo has no clear scale.',mode:'serving'}
 if(!image)return fallback
 const {fraction,plate,pieces}=image
 if(/^grapes\b/i.test(food.name)){
 const count=pieces>=2&&pieces<=100&&fraction/pieces<.05?pieces:berries(image.pixels)
 if(count<2)return fallback
 return {g:Math.round(count*4.9*10)/10,mode:'count',note:'About '+count+' visible grapes × 4.9 g. Hidden or overlapping grapes may be missed.'}
 }
 if(/soup|milk|coffee|tea\b|juice|smoothie|oil|sauce|drink|water\b/i.test(food.name))return fallback
 if(!plate||!image.usable)return fallback
 // A very rough single-layer mass prior (g/cm²) adjusted by food type.
 const density=/lettuce|spinach|salad|greens/i.test(food.name)?.32:/bread|roti|chapati|crepe|dosa/i.test(food.name)?.24:/rice|pasta|biryani|potato|noodles/i.test(food.name)?1.35:1
 const mass=fraction*Math.PI*(diameter*.91/2)**2*density
 return {g:Math.max(1,Math.round(clamp(mass,typical*.25,typical*3)/5)*5),mode:'plate',note:'Rough estimate from visible plate coverage. Depth and other foods can affect it.'}
}

// Look for repeated round boundaries in a cluster when the plate cannot be segmented.
const memo=new WeakMap()
function berries(pixels){
 if(!pixels)return 0
 if(memo.has(pixels))return memo.get(pixels)
 const candidates=[]
 for(const r of [4,6,8,11,15,20]){
 const dirs=Array.from({length:16},(_,k)=>{
 const t=Math.PI*k/8,delta=d=>4*(Math.round(Math.cos(t)*d)+224*Math.round(Math.sin(t)*d))
 return [delta(r*.62),delta(r*1.12)]
 })
 const m=Math.ceil(1.2*r)
 for(let y=m;y<N-m;y+=2)for(let x=m;x<N-m;x+=2){
 const i=(y*N+x)*4
 let score=0,edges=0
 for(const [u,v] of dirs){
 let a=0,b=0
 for(let c=0;c<3;c++){a+=Math.abs(pixels[i+u+c]-pixels[i+v+c]);b+=Math.abs(pixels[i+c]-pixels[i+u+c])}
 if(a>44&&a>b*.7)edges++
 score+=Math.min(a,160)-Math.min(b,150)*.55
 }
 if(edges>=12&&score>850)candidates.push({x,y,r,score})
 }
 }
 const keep=[]
 for(const p of candidates.sort((a,b)=>b.score-a.score)){
 if(keep.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>.85*(p.r+q.r)))keep.push(p)
 if(keep.length>180)break
 }
 const n=keep.filter(p=>keep.filter(q=>q!==p&&Math.abs(p.r-q.r)<p.r*.6&&Math.hypot(p.x-q.x,p.y-q.y)<p.r*4.6).length>=2).length
 const count=n>=4&&n<=120?n:0
 memo.set(pixels,count)
 return count
}
