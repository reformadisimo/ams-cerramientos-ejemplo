const {extract}=require('./api/leer.js')
;(async()=>{
 const token=process.env.AI_GATEWAY_API_KEY||process.env.VERCEL_OIDC_TOKEN
 if(!token)throw Error('Missing auth')
 for(const [i,total] of [756.25,1548.8].entries()){
 const jpeg=require('fs').readFileSync('oferta'+i+'.jpg').toString('base64')
 const r=await extract(['data:image/jpeg;base64,'+jpeg],token)
 if(r.partidas.length!==2||r.total!==total||r.ivaPorcentaje!==21||Math.round(r.partidas.reduce((s,p)=>s+p.cantidad*p.unitario,0)*121)!==Math.round(total*100))throw Error('Invalid test '+i)
 }
 console.log('2/2')
})().catch(err=>{console.error(err.message);process.exitCode=1})
