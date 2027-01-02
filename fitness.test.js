import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {counter,buildPlan,xp} from './app/fitness.js'
import {search} from './app/search.js'
const db=JSON.parse(readFileSync('public/usda.json'))
test('raw grapes with portion weights',()=>{
 for(const q of ['grapes','angoor','grape']){
 const f=search([],db,q)[0]
 assert.equal(f.id,'174683')
 assert.equal(f.units.find(u=>u[0]==='10 grapes')[1],49)
 assert.equal(f.v[0],69)
 }
 assert.ok(db.length>7700)
})
for(const type of ['Push-ups','Squats'])test(type+' complete repetitions and visibility',()=>{
 const count=counter(type)
 let t=300
 function frame(bottom=false){
 const points=type==='Push-ups'?[[1,1],[1,2],bottom?[2,2]:[1,3],[3,1],[4,1],[5,1]]:[[1,0],[1,1],[1,2],[1,2],[1,3],bottom?[2,3]:[1,4]]
 const pts=[]
 ;[11,13,15,23,25,27].forEach((i,j)=>pts[i]={visibility:1,x:points[j][0],y:points[j][1]})
 count(pts,t);t+=300;return count(pts,t)
 }
 assert.equal(frame(true).n,0)
 frame();frame(true);frame(true)
 assert.equal(frame().n,1)
 assert.equal(frame().n,1)
 frame(true);count([],t)
 assert.equal(frame().n,1)
})
test('plans and XP',()=>{
 for(let i=2;i<=5;i++)assert.equal(buildPlan(i,'Strength','Gym','Beginner').split.filter(x=>x!=='Rest').length,i)
 assert.equal(xp({sets:[{count:90}],workout:{},items:[{}]}),60)
})
import {estimate,inspect} from './app/portion.js'
function plate(radius,fruit=false){
 const frame=new Uint8Array(224*224*4)
 for(let y=0;y<224;y++)for(let x=0;x<224;x++){
 const d=Math.hypot(x-112,y-112)
 const food=fruit?Array.from({length:10},(_,i)=>Math.hypot(x-(60+i%5*26),y-(96+Math.floor(i/5)*32))<10).some(Boolean):d<radius
 const v=food?70:d<100?245:15
 frame.fill(v,(x+y*224)*4,(x+y*224)*4+3)
 }
 return inspect(frame)
}
test('estimates respond to portion area and plate diameter',()=>{
 const food={name:'Rice'}
 const a=estimate(food,plate(31)),b=estimate(food,plate(48))
 assert.equal(a.mode,'plate');assert.ok(a.g<b.g);assert.ok(estimate(food,plate(48),30).g>b.g)
})
test('count separated grapes and label fallback on blank frame',()=>{
 const food={name:'Grapes'}
 assert.equal(estimate(food,plate(0,true)).g,49)
 assert.equal(estimate(food,inspect(new Uint8Array(224*224*4))).mode,'serving')
})
import {india,discover} from './app/india.js'
import {guide,snapshot} from './app/guidance.js'
import {rank} from './app/scan.js'
test('Indian dishes, transliterations and serving sizes',()=>{
 for(const query of ['chhole bhature','choley bhature','cholebhature','chana bhatura','chole bhatoore','छोले भटूरे']){
 const item=search([],db,query)[0]
 assert.equal(item.name,'Chhole Bhature')
 assert.equal(item.v[0]*item.units[0][1]/100,875)
 }
 assert.equal(search([],db,'aloo paratha')[0].name,'Aloo paratha')
 assert.equal(search([],db,'golgappe')[0].name,'Pani Puri')
 assert.ok(india.every(x=>x.v.length===4&&x.v.every(Number.isFinite)&&x.units[0][1]>0))
})
test('extra image embeddings align with catalog and preserve brand lookup',()=>{
 const a=new Float32Array(readFileSync('public/discover.bin').buffer)
 assert.equal(a.length,discover.length*512)
 for(const i of [0,india.length])assert.equal(rank(a.slice(i*512,i*512+512),a,discover)[0],discover[i])
})
test('coach respects logged quantities and training dates',()=>{
 const d={items:[{v:[250,7,30,11],g:200}],4:250,5:7,6:5}
 const s=snapshot({d,date:'2027-01-01',records:{'-2':{workout:{}},'-7':{workout:{}}},shift:(_,n)=>n,p:{goals:[2200,100],split:Array(7).fill('Legs')}})
 assert.equal(s.trainingDays,1)
 assert.match(guide('Protein left',s),/86 g/)
 assert.match(guide('What should I train today?',s),/Legs/)
 assert.match(guide('How many calories?',s),/500 of 2200/)
 assert.match(guide('wrist pain training',s),/clinician/)
})
import coach from './api/coach.js'
test('cloud coach restricts request fields, rejects missing prompts and handles provider errors',async t=>{
 const req={method:'POST',headers:{'content-type':'application/json','x-vercel-oidc-token':'test'},body:{}}
 const res={setHeader(){},status(n){this.code=n;return this},json(x){this.result=x}}
 await coach(req,res)
 assert.equal(res.code,400)
 req.body={question:'Ideas for legs?',recent:[],log:{goals:Array(7).fill(1),logged:Array(7).fill(0),name:'private',email:'personal'}}
 let sent
 t.mock.method(globalThis,'fetch',async(url,options)=>{
 sent=options.body
 return Response.json({choices:[{message:{content:'Chair squats'}}]})
 })
 await coach(req,res)
 assert.equal(res.result.answer,'Chair squats')
 assert.doesNotMatch(JSON.parse(sent).messages[1].content,/private|personal|email/)
 assert.match(sent,/Ideas for legs/)
 globalThis.fetch.mock.mockImplementation(async()=>new Response('internal',{status:429}))
 await coach(req,res)
 assert.equal(res.result.error,'gateway_429')
})
import {poses,flows,steps} from './app/poses.js'
import {recipes} from './app/recipes.js'
test('yoga flows have valid instructions and include both sides',()=>{
 assert.equal(poses.length,24)
 for(const p of poses)assert.equal(p[3].split('|').length,3)
 for(const [title,seconds,ids] of flows){
 assert.ok(title&&seconds>=30&&steps(ids).every(([id])=>!!poses[id]))
 }
 assert.deepEqual(steps([3]),[[3,'Right'],[3,'Left']])
 assert.equal(xp({yoga:[{}]}),5)
})
test('regional and world recipes plus survey portions',()=>{
 const dishes=JSON.parse(readFileSync('public/dishes.json'))
 assert.ok(dishes.length>5000&&dishes.every(x=>x[2].length===4&&x[2].every(Number.isFinite)))
 assert.ok(recipes.every(f=>f.v.length===4&&f.v.every(Number.isFinite)&&f.units[0][1]>0))
 for(const term of ['Indori Poha','Bhopali Chicken Rezala','Dal Bafla','Bibimbap','Kothu Parotta'])assert.equal(search([],[],term)[0].name,term)
})
