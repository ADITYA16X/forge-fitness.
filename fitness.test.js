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
