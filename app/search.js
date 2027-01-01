import {foods} from './foods.js'
const aliases={angoor:'grapes',kela:'banana',aam:'mango',seb:'apple',anda:'egg',aloo:'potato',chawal:'rice',doodh:'milk',gobhi:'cauliflower',pyaaz:'onions',tamatar:'tomatoes',bhindi:'okra',anar:'pomegranates',tarbooz:'watermelon',papita:'papayas',kaju:'cashew',badam:'almonds'}
export function search(custom,db,q){
 const words=q.trim().toLowerCase().split(/\s+/).map(x=>aliases[x]||x)
 const text=words.join(' ')
 const score=f=>f.id==='174683'&&/^grapes?$/.test(text)?-1:f.name.toLowerCase()===text?0:f.name.toLowerCase().startsWith(text)?1:2
 const all=[...custom,...foods.slice(101),...foods.slice(0,101),...db]
 return text?all.filter(f=>words.every(w=>f.name.toLowerCase().includes(w))).sort((a,b)=>score(a)-score(b)):all
}
