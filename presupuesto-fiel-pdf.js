(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.AMSPDF=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const fmt=c=>{const [a,b]=(c/100).toFixed(2).split('.');return a.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+','+b+' €'};
 const safe=s=>String(s??'').replace(/[\u00a0\u202f]/g,' ').replace(/[^\u0020-\u00ff€–—]/g,'?');
 async function makePDF(P,{logo,images,client,ref,result,iva}){
  const pdf=await P.PDFDocument.create(), font=await pdf.embedFont(P.StandardFonts.Helvetica),bold=await pdf.embedFont(P.StandardFonts.HelveticaBold);
  const mark=logo?await pdf.embedPng(logo):null,W=595.28,H=841.89,margin=32,navy=P.rgb(.08,.20,.29),gray=P.rgb(.34,.40,.45);
  pdf.setTitle('Presupuesto AMS '+safe(ref));pdf.setAuthor('AMS Cerramientos');
  function text(pg,s,x,y,size=11,f=font,color=navy){pg.drawText(safe(s),{x,y,size,font:f,color,maxWidth:W-2*margin})}
  function fit(pg,s,x,y,max,size=12,f=font){let t=safe(s);while(f.widthOfTextAtSize(t,size)>max&&size>7)size-=.5;if(f.widthOfTextAtSize(t,size)>max){while(t.length>1&&f.widthOfTextAtSize(t+'…'.replace('…','...'),size)>max)t=t.slice(0,-1);t+='...'}text(pg,t,x,y,size,f)}
  function right(pg,s,y,size=11,f=font){let t=safe(s);text(pg,t,W-margin-f.widthOfTextAtSize(t,size),y,size,f)}
  function page(){let pg=pdf.addPage([W,H]);if(mark){const f=Math.min(105/mark.width,43/mark.height);pg.drawImage(mark,{x:margin,y:H-65,width:mark.width*f,height:mark.height*f})}
   text(pg,'AMS Cerramientos',W-190,H-36,12,bold);text(pg,'info@amscerramientos.es',W-190,H-50,10);text(pg,'654 12 89 99',W-190,H-63,10);pg.drawLine({start:{x:margin,y:H-74},end:{x:W-margin,y:H-74},color:gray,thickness:.5});
   fit(pg,'Presupuesto '+ref,margin,H-97,W-2*margin,16,bold);fit(pg,client,margin,H-114,W-2*margin,12);return pg}
  for(let i=0;i<images.length;i++){let pg=page(),im=await pdf.embedPng(images[i]);const maxW=W-2*margin,maxH=H-160,s=Math.min(maxW/im.width,maxH/im.height);pg.drawImage(im,{x:(W-im.width*s)/2,y:H-124-im.height*s,width:im.width*s,height:im.height*s});text(pg,'Página técnica '+(i+1)+' de '+images.length,margin,22,10,font,gray)}
  const rows=[...result.rows,{pos:'Montaje',qty:1,unit:result.installation,amount:result.installation}];
  for(let start=0;start<rows.length;start+=21){let pg=page();text(pg,'Resumen de importes',margin,H-145,15,bold);
   let y=H-170;text(pg,'Posición',margin,y,10,bold);text(pg,'Uds.',312,y,10,bold);text(pg,'Precio / ud.',365,y,10,bold);right(pg,'Importe',y,10,bold);
   for(const r of rows.slice(start,start+21)){y-=22;pg.drawLine({start:{x:margin,y:y-5},end:{x:W-margin,y:y-5},color:P.rgb(.88,.90,.92),thickness:.5});fit(pg,r.pos,margin,y,265,10);text(pg,r.qty,312,y,10);text(pg,fmt(r.unit),365,y,10);right(pg,fmt(r.amount),y,10)}
   if(start+21>=rows.length){y-=30;right(pg,'Base: '+fmt(result.base),y,11);y-=20;right(pg,'IVA '+iva+'%: '+fmt(result.tax),y,11);y-=25;right(pg,'TOTAL: '+fmt(result.total),y,16,bold)}
  }
  return pdf.save();
 }
 return {makePDF};
});
