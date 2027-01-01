export default async function handler(req,res){
 const query=String(req.query.q||'').trim()
 if(query.length<3||query.length>80)return res.status(400).json([])
 const params=new URLSearchParams({search_terms:query,search_simple:'1',action:'process',json:'1',page_size:'20',fields:'product_name,brands,nutriments,code'})
 try{
 const r=await fetch('https://world.openfoodfacts.org/cgi/search.pl?'+params,{headers:{'User-Agent':'ForgeFitness/2.0 (https://forge-fitness-aditya.vercel.app)'},signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error()
 const {products}=await r.json()
 const list=products.map(x=>({name:[x.product_name,x.brands].filter(Boolean).join(' · ').slice(0,130),code:x.code,v:['energy-kcal','proteins','carbohydrates','fat'].map(k=>x.nutriments?.[k+'_100g'])})).filter(f=>f.name&&f.v.every(n=>Number.isFinite(n)&&n>=0))
 res.setHeader('Cache-Control','public, s-maxage=86400')
 return res.status(200).json(list)
 }catch{return res.status(503).json([])}
}
