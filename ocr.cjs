const fs=require('node:fs');
const out='public/crm/ocr/';
fs.mkdirSync(out,{recursive:true});
for(const path of ['tesseract.js/dist/tesseract.min.js','tesseract.js/dist/worker.min.js','tesseract.js-core/tesseract-core-lstm.wasm.js','tesseract.js-core/tesseract-core-simd-lstm.wasm.js','@tesseract.js-data/spa/4.0.0_best_int/spa.traineddata.gz']){
 fs.copyFileSync('node_modules/'+path,out+path.split('/').pop());
}
