export function angle(a,b,c){
 const u=Math.atan2(a.y-b.y,a.x-b.x),v=Math.atan2(c.y-b.y,c.x-b.x)
 return Math.acos(Math.cos(u-v))*180/Math.PI
}
export function counter(type){
 let phase='Find start',last=0,n=0,frames=0
 return (pts,time)=>{
 const push=type==='Push-ups'
 const sides=[0,1].map(k=>[11,13,15,23,25,27].map(i=>pts?.[i+k]))
 const quality=arr=>Math.min(...arr.filter((_,i)=>push||![1,2].includes(i)).map(x=>x?.visibility??0))
 const side=sides.sort((a,b)=>quality(b)-quality(a))[0]
 if(quality(side)<.55){phase='Find start';frames=0;return {n,phase,tip:'Show your whole body from the side.'}}
 const [s,e,w,h,k,a]=side
 const horizontal=Math.abs(s.x-h.x)>Math.abs(s.y-h.y)
 if(horizontal!==push){phase='Find start';frames=0;return {n,phase,tip:push?'Start in a side-on plank.':'Stand upright, side to the camera.'}}
 const deg=Math.round(push?angle(s,e,w):angle(h,k,a))
 const top=deg>=155,low=deg<=(push?100:108)
 const ready=phase==='Lower'?low:top
 frames=ready?frames+1:0
 if(frames>=2&&time-last>250){
 if(phase==='Rise')n++
 phase=phase==='Lower'?'Rise':'Lower';last=time;frames=0
 }
 let tip=phase==='Find start'?'Reach the start position.':phase==='Lower'?'Lower slowly within a comfortable range.':'Return to the start.'
 if(push&&angle(s,h,a)<155)tip='Check shoulder, hip and ankle alignment.'
 if(!push&&Math.abs(s.x-h.x)>Math.abs(s.y-h.y)*.85)tip='Check forward lean and balance.'
 return {n,phase,tip,deg,side}
 }
}
export const reps=(x,type)=>x?.sets?.reduce((a,s)=>a+(!type||type===s.type?s.count:0),0)||0
export function xp(x){
 if(!x)return 0
 return Math.min(20,(x.yoga?.length||0)*5)+Math.min(30,reps(x))+Math.min(20,(x.items?.length||0)*5)+(x.workout||x.watch?.minutes?25:0)+[4,5,6].filter(i=>x[i]>0).length*5+Math.min(10,(x.tasks||[]).filter(t=>t.done).length*5)
}
export function buildPlan(count,goal,gear,level){
 const days={2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,5,6]}[count]
 const split=Array(7).fill('Rest')
 const types=count<=3?['Full A','Full B','Full A']:['Upper','Lower','Upper','Lower','Full B']
 const gym=gear==='Gym'
 const groups={
 Upper:gym?['Dumbbell press','Cable row','Lat pulldown']:['Incline push-up','Prone Y raise','Wall slide'],
 Lower:gym?['Goblet squat','Leg curl','Calf raise']:['Chair squat','Glute bridge','Calf raise'],
 }
 groups['Full A']=[groups.Lower[0],groups.Upper[0],groups.Upper[1]]
 groups['Full B']=[groups.Lower[1],groups.Upper[2],'Bird dog']
 days.forEach((i,j)=>split[i]=types[j])
 const range=goal==='Strength'?'6–8':goal==='Endurance'?'12–15':goal==='Build muscle'?'8–12':'8–10'
 if(goal==='Weight management'||goal==='Endurance')for(const list of Object.values(groups))list.push('March in place')
 return {split,groups,range,sets:level==='Beginner'?2:3,goal,gear,level,count}
}
