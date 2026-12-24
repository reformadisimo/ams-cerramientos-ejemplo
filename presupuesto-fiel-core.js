(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.AMSFiel=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const money=c=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);
 const cents=n=>Math.round((Number(n)+Number.EPSILON)*100);
 const finite=n=>n!==''&&n!==null&&n!==undefined&&Number.isFinite(Number(n));
 function calculate(rows,percent,montaje,iva){
  if(!finite(percent)||Number(percent)<-100||Number(percent)>1000||!finite(montaje)||Number(montaje)<0||!finite(iva)||Number(iva)<0||Number(iva)>100)throw Error('Revisa incremento, montaje e IVA.');
  const result=rows.map((r,i)=>{
   if(!r.pos?.trim()||!finite(r.qty)||Number(r.qty)<=0||!finite(r.unit)||Number(r.unit)<0)throw Error('Revisa la partida '+(i+1)+'.');
   const cost=cents(r.unit);const unit=Math.round(cost*(1+Number(percent)/100)+1e-8);const amount=Math.round(unit*Number(r.qty)+1e-8);
   return {...r,cost,unit,amount};
  });
  const base=result.reduce((a,r)=>a+r.amount,0)+cents(montaje),tax=Math.round(base*Number(iva)/100),total=base+tax;
  if(!result.length||base<=0)throw Error('Añade las partidas del proveedor.');
  return {rows:result,base,tax,total,installation:cents(montaje)};
 }
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 function normalize(b){
  let x=clamp(Number(b.x),0,1000),y=clamp(Number(b.y),0,1000),w=clamp(Number(b.w),0,1000-x),h=clamp(Number(b.h),0,1000-y);
  if(![x,y,w,h].every(Number.isFinite)||w<4||h<4)return null;
  return {...b,x,y,w,h,type:['mask','unit','amount'].includes(b.type)?b.type:'mask'};
 }
 function render(canvas,source,boxes,result,selected=-1,editing=false){
  const ctx=canvas.getContext('2d');const {width:W,height:H}=canvas;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.drawImage(source,0,0,W,H);
  boxes.forEach((raw,i)=>{
   const b=normalize(raw);if(!b)return;
   const x=Math.floor(b.x*W/1000),y=Math.floor(b.y*H/1000),w=Math.ceil(b.w*W/1000)+1,h=Math.ceil(b.h*H/1000)+1;
   ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);
   const item=result?.rows?.find(r=>r.id===b.rowId);
   if(item&&b.type!=='mask'){
    const text=money(b.type==='unit'?item.unit:item.amount);let size=Math.max(9,Math.min(h*.70,W*.023));
    ctx.font='600 '+size+'px Arial';while(ctx.measureText(text).width>w-4&&size>7){size-=1;ctx.font='600 '+size+'px Arial'}
    ctx.fillStyle='#142d43';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillText(text,x+w-2,y+h/2,w-3);
   }
   if(editing){ctx.strokeStyle=i===selected?'#bf4800':'#008576';ctx.lineWidth=Math.max(2,W/700);ctx.strokeRect(x,y,w,h)}
  });
  return canvas;
 }
 function audit(rows,sourceTotals){
  const source=(sourceTotals||[]).filter(t=>finite(t.base)).at(-1);
  const known=rows.length&&rows.every(r=>finite(r.qty)&&Number(r.qty)>0&&finite(r.unit)&&Number(r.unit)>=0);
  const cost=known?rows.reduce((s,r)=>s+Math.round(cents(r.unit)*Number(r.qty)),0):null;
  const mismatch=source&&cost!==null&&Math.abs(cost-cents(source.base))>1;
  const errors=rows.filter(r=>finite(r.originalAmount)&&finite(r.qty)&&finite(r.unit)&&Math.abs(Math.round(cents(r.unit)*Number(r.qty))-cents(r.originalAmount))>1);
  const seen=new Set(),duplicates=rows.filter(r=>{const key=(r.page??'manual')+'|'+String(r.pos).trim().toLowerCase();if(seen.has(key))return true;seen.add(key);return false});
  const uncertain=rows.filter(r=>r.verify!==true);
  return {source,cost,mismatch:!!mismatch,errors,duplicates,uncertain,blocked:!!mismatch||errors.length>0||duplicates.length>0};
 }
 function parseInstruction(str){
  const s=String(str).toLowerCase(),num=x=>Number(x.includes(',')?x.replaceAll('.','').replace(',','.'): /^\d{1,3}(?:\.\d{3})+$/.test(x)?x.replaceAll('.',''):x);
  const number='(-?\\d+(?:[.,]\\d+)*)';
  const p=/\bmargen\b/.test(s)?null:s.match(new RegExp('(?:sube|incrementa|aumenta|incremento|recargo)[^\\d-]{0,30}'+number+'\\s*%'))||s.match(new RegExp(number+'\\s*%'));
  const m=s.match(new RegExp('montaje[^\\d]{0,24}'+number))||s.match(new RegExp(number+'\\s*(?:€|euros?)?\\s*(?:de|para|por)\\s+(?:el\\s+)?montaje'));
  return {percent:p?num(p[1]):null,montaje:m?num(m[1]):null};
 }
 return {calculate,normalize,render,parseInstruction,money,cents,audit};
});
