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
   const x=Math.floor(b.x*W/1000),y=Math.floor(b.y*H/1000),w=Math.ceil(b.w*W/1000),h=Math.ceil(b.h*H/1000);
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
 function gridBoxes(canvas,rows,layout){
  const W=canvas.width,H=canvas.height;
  if(!layout||layout.kind!=='grid'||rows.length<2||rows.length>60||W<200||H<100)return null;
  const px=canvas.getContext('2d').getImageData(0,0,W,H).data;
  const dark=(x,y)=>(px[(y*W+x)*4]+px[(y*W+x)*4+1]+px[(y*W+x)*4+2])/3<170;
  const lines=[];
  for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)if(dark(x,y))n++;if(n/W>=.35){const last=lines.at(-1);if(last&&y-last.end<=1){last.end=y;last.score=Math.max(last.score,n/W)}else lines.push({start:y,end:y,score:n/W})}}
  for(let i=0;i+rows.length+1<lines.length;i++){
   const top=lines[i],head=lines[i+1];if(top.score<.75||head.score<.75||head.start-top.end<8||head.start-top.end>H*.2)continue;
   const body=lines.slice(i+1,i+rows.length+2),gaps=body.slice(1).map((b,j)=>b.start-body[j].end);const median=[...gaps].sort((a,b)=>a-b)[Math.floor(gaps.length/2)];
   if(median<8||gaps.some(g=>Math.abs(g-median)>Math.max(3,median*.18)))continue;
   const edges=[0];for(let x=1;x<W-1;x++){let n=0;for(let y=top.end+1;y<head.start;y++)if(dark(x,y))n++;if(n/Math.max(1,head.start-top.end-1)>=.90){if(x-edges.at(-1)>3)edges.push(x)}}edges.push(W);
   if(edges.length<5)continue;
   let u=Number(layout.unitColumn),v=Number(layout.amountColumn),di=Number(layout.discountColumn);
   // A narrow discount column between two similarly-sized monetary columns is a
   // physical signature, independent of how the vision model counts the header.
   if(di>0){
    const candidates=[];const width=k=>edges[k]-edges[k-1];
    for(let k=3;k+2<edges.length-1;k++){const a=width(k),b=width(k+1),c=width(k+2);if(a>=18&&c>=18&&b>=8&&b<Math.min(a,c)*.72&&Math.abs(a-c)<Math.max(a,c)*.25&&width(k-1)>a*.75)candidates.push([k,k+2,k+1])}
    if(candidates.length!==1)continue;
    const candidate=candidates[0];if(Math.abs(candidate[1]-v)>1)continue;[u,v,di]=candidate;
   }else if(v!==u+1||u<3)continue;
   if(!Number.isInteger(u)||!Number.isInteger(v)||u<3||v<1||u===v||u>=edges.length||v>=edges.length)continue;
   if(edges[u]-edges[u-1]<18||edges[v]-edges[v-1]<18)continue;
   let boxes=[];
   for(let j=0;j<rows.length;j++){
    const y=body[j].end+1,h=body[j+1].start-y;
    for(const [col,type] of [[u,'unit'],[v,'amount'],...(Number.isInteger(di)&&di>0&&di<edges.length&&di!==u&&di!==v?[[di,'mask']]:[])]){
     const x=edges[col-1]+1,w=edges[col]-x-1;if(w<8||h<5)return null;
     boxes.push({x:x/W*1000,y:y/H*1000,w:w/W*1000,h:h/H*1000,type,rowId:type==='mask'?null:rows[j].id,label:'Celda '+rows[j].pos});
    }
   }
   return boxes;
  }
  return null;
 }
 function positionBoxes(canvas,rows,layout){
  const W=canvas.width,H=canvas.height;if(layout?.kind!=='positions'||rows.length<1||W<350||H<350)return null;
  const px=canvas.getContext('2d').getImageData(0,0,W,H).data;
  const orange=(x,y)=>{const k=(y*W+x)*4,r=px[k],g=px[k+1],b=px[k+2];return r>=230&&r-g>=10&&g-b>=10&&r-b>=23&&g>=130};
  const darkness=(x,y)=>{const k=(y*W+x)*4;return Math.max(px[k],px[k+1],px[k+2])<180};
  let bands=[];
  for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)if(orange(x,y))n++;if(n/W>.16){let q=bands.at(-1);if(q&&y===q.end+1)q.end=y;else bands.push({start:y,end:y})}}
  const allBands=bands;bands=bands.filter(b=>b.end-b.start>=Math.max(4,H*.009)&&b.end-b.start<=H*.05);
  if(bands.length!==rows.length*2)return null;
  const out=[];
  for(let j=0;j<rows.length;j++){
   const h=bands[j*2],b=bands[j*2+1];if(b.start-h.end<H*.06)return null;
   let xs=[];
   for(let x=Math.floor(W*.7);x<W;x++){let n=0;for(let y=b.start+2;y<=b.end-2;y++)if(darkness(x,y))n++;if(n>0)xs.push(x)}
   let groups=[];for(const x of xs){const g=groups.at(-1);if(g&&x-g.end<=Math.max(5,W*.01))g.end=x;else groups.push({start:x,end:x})}
   if(groups.length!==2||groups.some(g=>g.end-g.start<W*.018||g.end-g.start>W*.085))return null;
   let [u,v]=groups;const split=(u.end+v.start)/2; if(v.start-u.end<W*.018)return null;
   const box=(x0,x1,type)=>({x:x0/W*1000,y:(b.start+1)/H*1000,w:(x1-x0)/W*1000,h:(b.end-b.start-1)/H*1000,type,rowId:rows[j].id,label:'Precio '+rows[j].pos});
   out.push(box(Math.max(W*.7,u.start-W*.025),split-2,'unit'),box(split+2,Math.min(W,v.end+W*.004),'amount'));
  }
  const first=bands[0].start,last=bands.at(-1).end;
  out.protectedStart=first/H*1000;out.protectedEnd=last/H*1000;
  // A continuation page has a short header, before the first technical band.
  // Never allow a commercial mask into the drawings or description area.
  if(first/H<.16){out.push({x:0,y:0,w:1000,h:Math.max(4,(first-3)/H*1000),type:'mask',label:'Cabecera / suma y sigue anterior'})}
  // The totals box in this template is bounded by two thin colored rules
  // immediately after the final price band (not by hallucinated coordinates).
  const rules=allBands.filter(b=>b.start>last+H*.008&&b.start<last+H*.14&&b.end-b.start<Math.max(4,H*.009));
  if(rules.length===2&&rules[1].start-rules[0].end>=H*.025&&rules[1].start-rules[0].end<=H*.09){
   out.push({x:30,y:(rules[0].start-2)/H*1000,w:940,h:(rules[1].end-rules[0].start+5)/H*1000,type:'mask',label:'Base, IVA y total antiguos'});
  }
  return out;
 }
 function parseInstruction(str){
  const s=String(str).toLowerCase(),num=x=>Number(x.includes(',')?x.replaceAll('.','').replace(',','.'): /^\d{1,3}(?:\.\d{3})+$/.test(x)?x.replaceAll('.',''):x);
  const number='(-?\\d+(?:[.,]\\d+)*)';
  const p=/\bmargen\b/.test(s)?null:s.match(new RegExp('(?:sube|incrementa|aumenta|incremento|recargo)[^\\d-]{0,30}'+number+'\\s*%'))||s.match(new RegExp(number+'\\s*%'));
  const m=s.match(new RegExp('montaje[^\\d]{0,24}'+number))||s.match(new RegExp(number+'\\s*(?:€|euros?)?\\s*(?:de|para|por)\\s+(?:el\\s+)?montaje'));
  return {percent:p?num(p[1]):null,montaje:m?num(m[1]):null};
 }
 return {calculate,normalize,render,parseInstruction,money,cents,audit,gridBoxes,positionBoxes};
});
