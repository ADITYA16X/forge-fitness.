// Nearest-example intent classification for browsers without a language model.
const examples={
 week:'weekly progress report history week streak consistency sessions summary how am i doing|last seven days',
 sleep:'rest recovery sleep tired fatigue sore recovery day exhausted|neend thakan',
 water:'water hydration drink hydrate thirsty pani',
 protein:'protein left remaining hit target|how much protein is missing',
 meal:'meal idea dinner breakfast lunch snack food eat nutrition diet vegetarian vegan paneer kya khau|what should i eat',
 calories:'calories macros carbs fat kcal balance remaining calorie budget',
 workout:'training train today plan exercises workout gym routine muscle strength sets reps split push pull legs chest back home squat|aaj kya karu'
}
const tokens=s=>new Set(s.toLowerCase().match(/[a-z]+/g)?.filter(w=>!['a','is','the','i','am','how','my','should','much','what','me','to','do','can','of'].includes(w)))
const docs=Object.entries(examples).flatMap(([key,text])=>text.split('|').map(x=>[key,tokens(x)]))
export function intent(q){
 const words=tokens(q)
 let best=0,topic=''
 for(const [key,doc] of docs){
 const score=[...words].filter(w=>doc.has(w)).length/Math.sqrt(doc.size||1)
 if(score>best){best=score;topic=key}
 }
 return topic
}
export function snapshot({p,d,date,records,shift}){
 const day=new Date(date+'T12:00').getDay(),split=p.split[day]
 const week=Array.from({length:7},(_,i)=>records[shift(date,-i)]||{})
 return {date,split,focus:p.focus,exercises:p.program?.groups?.[split],sets:p.program?.sets,range:p.program?.range,
 trained:!!(d.workout||d.sets?.length||d.watch?.minutes),
 trainingDays:week.filter(x=>x.yoga?.length||x.workout||x.sets?.length||x.watch?.minutes).length,
 mealDays:week.filter(x=>x.items?.length).length,
 goals:p.goals,logged:[...[0,1,2,3].map(i=>Math.round(d.items.reduce((a,x)=>a+x.g*x.v[i]/100,0))),d[4],d[5],d[6]]}
}
export const safety=/\b(injur\w*|pain\w*|dizz\w*|faint\w*|hurt\w*|illness|medication|diabet\w*|pregnan\w*|steroids?|starv\w*|purge|disorder|dard)\b/i
export function guide(q,s){
 const {logged:l,goals:g}=s
 const left=i=>Math.max(0,Math.round(g[i]-l[i]))
 if(safety.test(q))return 'I can help with fitness logs. For symptoms, injuries or medical concerns, please consult a qualified clinician.'
 switch(intent(q)){
 case 'week':return 'Over the seven days ending '+s.date+', you logged training on '+s.trainingDays+' days and food on '+s.mealDays+' days. '+(s.trainingDays?'Review your last workout before your next session and record how it felt.':'Start by scheduling a session in My plan.')
 case 'water':return 'Logged water · '+l[4]+' ml of your '+g[4]+' ml goal. Use the Water + button to log your next drink.'
 case 'sleep':return (l[5]?l[5]+' hours of sleep logged against your '+g[5]+' hour goal. ':'No sleep logged for this date. ')+ 'If you feel tired, consider a lighter day. Open Recovery to see which muscles you recently trained.'
 case 'meal':return 'One plant-based option is 150 g of cooked chickpeas with 100 g cooked white rice. About 376 kcal and 16 g protein before extras. Adjust the portions in Log food to match your plate.'
 case 'protein':return l[1]+' g logged against '+g[1]+' g. '+(left(1)?left(1)+' g below your saved goal. For reference, 100 g of tofu has about 17 g protein.':'You reached your saved protein goal.')
 case 'calories':return l[0]+' of '+g[0]+' kcal logged. Protein '+l[1]+' g · carbs '+l[2]+' g · fat '+l[3]+' g. '+(left(0)?left(0)+' kcal remain against your target.':'You reached your saved calorie target.')
 case 'workout':return 'Scheduled · '+s.split+'. '+(s.trained?'Training already logged. Review the session or add any missing sets.':/rest/i.test(s.split)?'Keep this as a rest day.':s.exercises?.length?s.exercises.join(', ')+'. Your plan lists '+s.sets+' sets of '+s.range+' reps.':({push:'Try wall push-ups and light shoulder presses.',pull:'Try band rows and curls.',legs:'Try chair squats and glute bridges.'}[s.split.toLowerCase()]||'Use My plan to choose exercises for your equipment.')+' Keep movements comfortable.')
 default:return 'Try asking about your workout, calories, protein, a meal idea, water, recovery or weekly progress.'
 }
}
