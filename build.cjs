const fs=require('fs')
if(process.env.VERCEL_ENV==='production')throw Error('Preview only')
fs.mkdirSync('preview',{recursive:true})
fs.copyFileSync('comunidades.html','preview/index.html')
