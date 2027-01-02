import {recipes} from './recipes.js'
import {foods} from './foods.js'
const aliases={angoor:'grapes',kela:'banana',aam:'mango',seb:'apple',anda:'egg',aloo:'potato',chawal:'rice',doodh:'milk',gobhi:'cauliflower',pyaaz:'onions',tamatar:'tomatoes',bhindi:'okra',anar:'pomegranates',tarbooz:'watermelon',papita:'papayas',kaju:'cashew',badam:'almonds'}
import {india} from './india.js'
Object.assign(aliases,{
 'छोले':'chole','छोला':'chole','भटूरे':'bhatura','भटूरा':'bhatura','भटुरे':'bhatura','राजमा':'rajma','चावल':'rice','रोटी':'roti','पनीर':'paneer','दाल':'dal','आलू':'potato','पराठा':'paratha',
 chhole:'chole',choley:'chole',chholey:'chole',chola:'chole',chhola:'chole',channa:'chana',poori:'puri',sabji:'sabzi',subzi:'sabzi',bhajiya:'pakora',pakoda:'pakora',parantha:'paratha',pratha:'paratha',gobi:'cauliflower',mutter:'matar',daal:'dal',kadhai:'kadai',karahi:'kadai',biriyani:'biryani',pulav:'pulao',cheela:'chilla',chila:'chilla',momo:'momos',chai:'tea',chaas:'buttermilk',laddu:'ladoo',laddoo:'ladoo',curd:'dahi',chapathi:'chapati',veg:'vegetable',chowmein:'chow mein',paav:'pav',bhaturey:'bhatura'
})
const cache=new WeakMap()
function normalize(s){
 return s.toLowerCase().replace(/[^\p{L}\p{M}\d]+/gu,' ').trim()
 .replace(/(chh?ol(?:ey?|a))(?=bh)/g,'$1 ')
 .replace(/\bbh?at+[uo]+r(?:a|ey?)\b/g,'bhatura')
 .replace(/\bchann?a bhatura\b/g,'chole bhatura').replace(/\bgol ?gapp[ae]s?\b|\bpuchka\b/g,'pani puri')
 .split(' ').map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).join(' ')
}
export function search(custom,db,q){
 const text=normalize(q),words=text.split(' ')
 const all=[...custom,...foods.slice(101),...india,...recipes,...foods.slice(0,101),...db]
 if(!text)return all
 const name=f=>{
 if(!cache.has(f))cache.set(f,normalize(f.name))
 return cache.get(f)
 }
 const score=f=>f.id==='174683'&&/^grapes?$/.test(text)?-1:name(f)===text?0:name(f).startsWith(text)?1:2
 return all.filter(f=>words.every(w=>name(f).includes(w))).sort((a,b)=>score(a)-score(b))
}
