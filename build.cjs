const fs=require('fs')
if(process.env.VERCEL_ENV==='production')throw Error('Preview only')
let src=fs.readFileSync('comparador.html','utf8')
let deps=['tesseract.js@6.0.1','tesseract.js-core@6.1.2','@tesseract.js-data/spa@1.0.0','pdfjs-dist@4.10.38']
if(process.env.VERCEL)require('child_process').execFileSync('npm',['install','--no-save','--ignore-scripts','--no-audit','--no-fund','--omit=optional',...deps],{stdio:'inherit'})
const dir=process.env.VERCEL?'node_modules/':'../node_modules/'
for(let [id,file] of Object.entries({SPA:'@tesseract.js-data/spa/4.0.0_best_int/spa.traineddata.gz',CORE:'tesseract.js-core/tesseract-core-lstm.wasm.js',WORKER:'tesseract.js/dist/worker.min.js',PDF:'pdfjs-dist/build/pdf.min.mjs',PDFWORK:'pdfjs-dist/build/pdf.worker.min.mjs'})){
 let data=fs.readFileSync(dir+file)
 if(id==='WORKER')data=Buffer.from(data.toString().replace('t:t.data})).join("+")','t:t.code})).join("+")'))
 src=src.replace(id+'_DATA',()=>data.toString('base64'))
}
src=src.replace('TESSERACT_SCRIPT',()=>fs.readFileSync(dir+'tesseract.js/dist/tesseract.min.js','utf8'))
fs.mkdirSync('preview',{recursive:true})
fs.writeFileSync('preview/index.html',src)
