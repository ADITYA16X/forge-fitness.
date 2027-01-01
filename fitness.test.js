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
