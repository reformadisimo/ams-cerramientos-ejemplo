const fs=require('fs');const out='javi-demo/';
if(process.env.VERCEL_ENV==='production')throw Error('Preview only');
for(const n of ['presupuesto-fiel.html','presupuesto-fiel-core.js','presupuesto-fiel.js','presupuesto-fiel-pdf.js'])fs.copyFileSync(n,out+n);
const old=fs.readFileSync(out+'taller.html','utf8');
const token=old.match(/['"]X-AMS['"]\s*:\s*['"]([^'"]+)['"]/)?.[1];if(!token)throw Error('Missing existing preview access token');
fs.writeFileSync(out+'presupuesto-fiel.js',fs.readFileSync(out+'presupuesto-fiel.js','utf8').replace('__AMS_TOKEN__',token));
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs'])fs.copyFileSync(require.resolve('pdfjs-dist/build/'+file),out+file);
if(process.env.VERCEL)require('child_process').execFileSync('npm',['install','--no-save','--ignore-scripts','--no-audit','--no-fund','--omit=optional','pdf-lib@1.17.1'],{stdio:'inherit'});
fs.copyFileSync(require.resolve('pdf-lib/dist/pdf-lib.min.js'),out+'pdf-lib.min.js');
const banner='<div style="background:#e2f5ee;padding:15px;margin:12px auto;border-radius:12px;max-width:980px"><a href="presupuesto-fiel.html" style="color:#135e55;font:700 16px system-ui">Nuevo: del pantallazo al PDF conservando textos y dibujos →</a></div>';
for(const file of ['index.html','taller.html']){let s=fs.readFileSync(out+file,'utf8');const pos=s.indexOf('<main');const end=s.indexOf('>',pos)+1;if(pos<0||!end)throw Error('Missing main');s=s.slice(0,end)+banner+s.slice(end);fs.writeFileSync(out+file,s)}
