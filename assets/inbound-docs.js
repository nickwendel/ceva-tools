/* Inbound paperwork, drawn black on white in inches and saved as a PDF: the over, short and damage sheet, the hold notice that
   stays with the freight, the 4 x 6 hold label for the thermal printer, and the putaway audit sheet by inbound delivery.
   A page is a list of shapes, so the same list draws the preview on screen (SVG) and the PDF.
   Needs jsPDF (window.jspdf) and JsBarcode loaded first. Call InboundDocs.ready() once before drawing: it loads the black logo. */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString("en-US"),p2=n=>String(n).padStart(2,"0");
const mdy=iso=>iso?iso.slice(5,7)+"/"+iso.slice(8,10)+"/"+iso.slice(0,4):"";
const when=at=>at?mdy(at.slice(0,10))+" "+at.slice(11,16):"";
const TYPES={over:"Overage",short:"Shortage",damage:"Damage",wrong:"Wrong part",noasn:"No ASN or paperwork",label:"Label or barcode",mixed:"Mixed or unlabeled pallet",other:"Other"};
const PACK=["Good","Crushed","Wet","Torn or open","Re-taped","Broken pallet","Leaning or shifted","Other"];
const DISP=["Hold for a decision","Receive with exception","Refuse to the carrier","Return to the supplier","Rework or relabel","Scrap"];
/* ---------- paperwork: a list of shapes in inches, drawn as SVG on screen and as PDF to save ---------- */
const cv=document.createElement("canvas").getContext("2d");
const tw=(s,pt,b)=>{cv.font=(b?"bold ":"")+"100px Arial, Helvetica, sans-serif";return cv.measureText(s).width/100*pt/72};
function wrap(s,pt,mw,n){const out=[];for(const para of String(s||"").split(/\n/)){let cur="";
    for(const x of para.split(/\s+/)){const t=cur?cur+" "+x:x;if(tw(t,pt,false)<=mw||!cur)cur=t;else{out.push(cur);cur=x}}if(cur)out.push(cur)}
  return n?out.slice(0,n):out}
let LOGO="";const LR=3.3210;
function Pg(W,H){const o=[];return {W:W,H:H,o:o,
  s(x,y,s,pt,k){if(s!==""&&s!=null)o.push(Object.assign({t:"s",x:x,y:y,s:String(s),pt:pt},k||{}))},
  l(x1,y1,x2,y2,lw){o.push({t:"l",x1:x1,y1:y1,x2:x2,y2:y2,lw:lw})},r(x,y,w,h,g){o.push({t:"r",x:x,y:y,w:w,h:h,g:g})},
  box(x,y,w,h,lw){o.push({t:"o",x:x,y:y,w:w,h:h,lw:lw})},bc(x,y,w,h,v){o.push({t:"b",x:x,y:y,w:w,h:h,v:v})},logo(x,y,h){o.push({t:"i",x:x,y:y,w:h*LR,h:h})},
  /* caption over a value, in a ruled cell */
  cell(x,y,w,h,cap,val,k){this.box(x,y,w,h);this.s(x+.06,y+.14,cap,6.5,{b:true,gray:90});this.s(x+.06,y+h-.09,val,(k&&k.pt)||10.5,{b:!(k&&k.plain),mw:w-.12})},
  tick(x,y,on,label,pt){this.box(x,y-.13,.15,.15,.012);if(on){this.l(x+.025,y-.105,x+.125,y-.005,.02);this.l(x+.125,y-.105,x+.025,y-.005,.02)}this.s(x+.22,y,label,pt||9.5,{b:on})}}}
const bcm=new Map();
function bits(v){if(bcm.has(v))return bcm.get(v);let d=null;if(v){try{const t={};JsBarcode(t,String(v),{format:"CODE128"});d=(t.encodings||[]).map(x=>x.data).join("")||null}catch(_){d=null}}bcm.set(v,d);return d}
function bar(o,d){let m=Math.floor(o.w*203/d.length)/203;if(!(m>0))m=o.w/d.length;return {m:m,x:o.x+(o.w-m*d.length)/2}}
function runs(d){const out=[];let i=0;while(i<d.length){if(d[i]==="1"){let j=i;while(d[j]==="1")j++;out.push([i,j-i]);i=j}else i++}return out}
function fit(o){let pt=o.pt;if(o.mw)while(pt>5&&tw(o.s,pt,o.b)>o.mw)pt-=.5;return pt}
const gh=g=>{const h=p2(Number(g||0).toString(16));return "#"+h+h+h};
function svg(L){let h='<svg class="lab" viewBox="0 0 '+L.W+" "+L.H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Preview"><rect width="'+L.W+'" height="'+L.H+'" fill="#fff"/>';
  for(const o of L.o){
    if(o.t==="r")h+='<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.h+'" fill="'+gh(o.g)+'"/>';
    else if(o.t==="o")h+='<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.h+'" fill="none" stroke="#000" stroke-width="'+(o.lw||.01)+'"/>';
    else if(o.t==="i"&&LOGO)h+='<image href="'+LOGO+'" x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.h+'" preserveAspectRatio="none"/>';
    else if(o.t==="l")h+='<line x1="'+o.x1+'" y1="'+o.y1+'" x2="'+o.x2+'" y2="'+o.y2+'" stroke="#000" stroke-width="'+(o.lw||.01)+'"/>';
    else if(o.t==="b"){const d=bits(o.v);if(d){const B=bar(o,d),m=B.m;let p="";for(const r of runs(d))p+="M"+(B.x+r[0]*m).toFixed(4)+" "+o.y+"h"+(r[1]*m).toFixed(4)+"v"+o.h+"h-"+(r[1]*m).toFixed(4)+"z";h+='<path d="'+p+'"/>'}}
    else if(o.t==="s"){const pt=fit(o);h+='<text x="'+o.x+'" y="'+o.y+'" font-family="Arial, Helvetica, sans-serif" font-size="'+(pt/72).toFixed(4)+'"'+(o.b?' font-weight="700"':"")+' fill="'+(o.c?"#fff":gh(o.gray))+'"'+(o.a==="r"?' text-anchor="end"':o.a==="c"?' text-anchor="middle"':"")+">"+esc(o.s)+"</text>"}}
  return h+"</svg>"}
function pdfPage(doc,L){for(const o of L.o){
    if(o.t==="r"){doc.setFillColor(o.g||0);doc.rect(o.x,o.y,o.w,o.h,"F")}
    else if(o.t==="o"){doc.setDrawColor(0);doc.setLineWidth(o.lw||.01);doc.rect(o.x,o.y,o.w,o.h,"S")}
    else if(o.t==="i"){if(LOGO)doc.addImage(LOGO,"PNG",o.x,o.y,o.w,o.h,"logo","FAST")}
    else if(o.t==="l"){doc.setDrawColor(0);doc.setLineWidth(o.lw||.01);doc.line(o.x1,o.y1,o.x2,o.y2)}
    else if(o.t==="b"){const d=bits(o.v);if(d){doc.setFillColor(0);const B=bar(o,d),m=B.m;for(const r of runs(d))doc.rect(B.x+r[0]*m,o.y,r[1]*m,o.h,"F")}}
    else if(o.t==="s"){const pt=fit(o);doc.setFont("helvetica",o.b?"bold":"normal");doc.setFontSize(pt);doc.setTextColor(o.c?255:(o.gray||0));doc.text(o.s,o.x,o.y,{align:o.a==="r"?"right":o.a==="c"?"center":"left"})}}}
function makePdf(pages){const J=window.jspdf.jsPDF,f=pages[0],doc=new J({unit:"in",format:[f.W,f.H],orientation:f.W>f.H?"landscape":"portrait"});
  pages.forEach((L,i)=>{if(i)doc.addPage([L.W,L.H],L.W>L.H?"landscape":"portrait");pdfPage(doc,L)});return doc.output("arraybuffer")}
const FOOT="CEVA Logistics · Lenovo Whitsett";
function head(P,title,sub){const M=.5;P.logo(M,.42,.42);P.s(P.W-M,.62,title,17,{b:true,a:"r",mw:5.2});P.s(P.W-M,.82,sub,9,{a:"r",gray:80});P.r(M,.95,P.W-2*M,.035);return 1.15}
function foot(P,left,pg){P.l(.5,P.H-.55,P.W-.5,P.H-.55);P.s(.5,P.H-.38,FOOT+" · "+left,7.5,{gray:90});P.s(P.W-.5,P.H-.38,pg,7.5,{a:"r",gray:90})}

/* Over, short and damage sheet, letter */
function osdPage(n){const P=Pg(8.5,11),M=.5,W=7.5;let y=head(P,"OVER, SHORT AND DAMAGE REPORT","Non-conforming inbound · fill in at the dock, before the driver leaves");
  P.cell(M,y,2.4,.5,"NCI NUMBER",n.no,{pt:14});P.cell(M+2.4,y,1.6,.5,"RAISED",when(n.at));P.cell(M+4,y,1.4,.5,"RAISED BY",n.by);P.bc(M+5.55,y+.05,1.85,.4,n.no);y+=.62;
  P.s(M,y+.02,"SHIPMENT",8,{b:true});y+=.1;
  const c=[["INBOUND DELIVERY",n.doc],["PURCHASE ORDER OR ASN",n.po],["SUPPLIER OR SHIP FROM",n.sup],["CARRIER",n.carrier],["TRAILER NUMBER",n.trailer],["PRO OR BILL OF LADING",n.pro],["SEAL NUMBER",n.seal],["DOOR",n.door],["ARRIVED",n.date?mdy(n.date)+" "+(n.time||""):""]];
  c.forEach((x,i)=>P.cell(M+(i%3)*2.5,y+Math.floor(i/3)*.46,2.5,.46,x[0],x[1]));y+=3*.46+.2;
  P.s(M,y+.02,"WHAT IS WRONG",8,{b:true});y+=.26;
  const NT=n.typeMap||TYPES;Object.keys(NT).forEach((k,i)=>P.tick(M+.05+(i%4)*1.88,y+Math.floor(i/4)*.27,n.types.includes(k),NT[k]));y+=.27*2+.08;
  P.s(M,y+.02,"LINES WITH A PROBLEM",8,{b:true});y+=.1;
  const X=[M,M+1.45,M+3.75,M+4.5,M+5.25,M+6.0,M+W],H=["PART NUMBER","DESCRIPTION","EXPECTED","RECEIVED","DIFFERENCE","CONDITION OR NOTE"];
  P.r(M,y,W,.24,225);H.forEach((h,i)=>P.s(i>=2&&i<=4?X[i+1]-.06:X[i]+.06,y+.16,h,6.5,{b:true,a:i>=2&&i<=4?"r":"l"}));
  const rows=Math.max(5,n.lines.length);for(let i=0;i<rows;i++){const l=n.lines[i],yy=y+.24+i*.3;
    if(l){const e=Number(l.exp)||0,r=Number(l.rec)||0,d=r-e;P.s(X[0]+.06,yy+.2,l.p,10,{b:true,mw:1.33});P.s(X[1]+.06,yy+.2,l.d,8,{mw:2.18});P.s(X[3]-.06,yy+.2,l.exp===""?"":fmt(e),10,{a:"r"});P.s(X[4]-.06,yy+.2,l.rec===""?"":fmt(r),10,{a:"r"});
      P.s(X[5]-.06,yy+.2,l.exp===""||l.rec===""?"":(d>0?"+":"")+fmt(d),10,{a:"r",b:true});P.s(X[5]+.06,yy+.2,l.note,8,{mw:1.38})}
    P.l(M,yy+.3,M+W,yy+.3)}
  const th=.24+rows*.3;P.box(M,y,W,th);X.slice(1,-1).forEach(x=>P.l(x,y,x,y+th));y+=th+.2;
  P.s(M,y+.02,"DESCRIPTION OF THE PROBLEM",8,{b:true});y+=.1;P.box(M,y,W,1.05);wrap(n.prob,9.5,W-.2,6).forEach((s,i)=>P.s(M+.1,y+.2+i*.155,s,9.5));y+=1.05+.12;
  P.cell(M,y,2.2,.46,"PACKAGING CONDITION",n.pack);P.cell(M+2.2,y,1.5,.46,"PHOTOS TAKEN",n.photo);P.cell(M+3.7,y,1.9,.46,"NOTED ON DELIVERY RECEIPT",n.pod);P.cell(M+5.6,y,1.9,.46,"DRIVER NAME",n.driver);y+=.46+.2;
  P.s(M,y+.02,"DECISION",8,{b:true});y+=.26;
  DISP.forEach((k,i)=>P.tick(M+.05+(i%3)*2.5,y+Math.floor(i/3)*.27,n.disp===k,k));y+=.27*2+.02;
  P.cell(M,y,2.5,.46,"HOLD LOCATION",n.hold);P.cell(M+2.5,y,1.6,.46,"WAITING ON",n.owner);P.cell(M+4.1,y,3.4,.46,"HOW IT WAS RESOLVED",n.res,{plain:true,pt:9});y+=.46+.42;
  ["RECEIVER","SUPERVISOR","DRIVER"].forEach((s,i)=>{const x=M+i*2.55;P.l(x,y,x+2.35,y);P.s(x,y+.14,s+" SIGNATURE AND DATE",6.5,{b:true,gray:90})});
  foot(P,"Over, short and damage report · "+n.no,"Keep one copy with the freight and one with the delivery receipt");return P}
/* Hold notice that travels with the freight, letter */
function holdPage(n){const P=Pg(8.5,11),M=.5,W=7.5;P.logo(M,.42,.42);P.s(8,.62,"NON-CONFORMING INBOUND",17,{b:true,a:"r"});P.s(8,.82,"Hold notice · stays with the freight until it is released",9,{a:"r",gray:80});
  let y=1.0;P.r(M,y,W,1.75);P.s(4.25,y+.78,"HOLD",66,{b:true,a:"c",c:1});P.s(4.25,y+1.3,"PROBLEM INBOUND",26,{b:true,a:"c",c:1});P.s(4.25,y+1.6,"DO NOT RECEIVE, PUT AWAY, MOVE OR PICK",13,{b:true,a:"c",c:1});y+=1.95;
  P.s(4.25,y+.42,n.no,34,{b:true,a:"c"});P.bc(1.75,y+.55,5,.75,n.no);y+=1.5;
  P.box(M,y,W,.62,.02);P.s(M+.1,y+.17,"WHAT IS WRONG",7,{b:true,gray:90});P.s(M+.1,y+.48,n.types.map(t=>(n.typeMap||TYPES)[t]||t).join(" · ")||"Not stated",17,{b:true,mw:W-.2});y+=.74;
  const l=n.lines[0]||{},more=n.lines.length-1,e=n.lines.reduce((s,x)=>s+(Number(x.exp)||0),0),r=n.lines.reduce((s,x)=>s+(Number(x.rec)||0),0);
  P.cell(M,y,2.5,.56,"PART NUMBER",(l.p||"")+(more>0?"  +"+more+" more":""),{pt:13});P.cell(M+2.5,y,1.25,.56,"EXPECTED",fmt(e),{pt:13});P.cell(M+3.75,y,1.25,.56,"RECEIVED",fmt(r),{pt:13});P.cell(M+5,y,1.25,.56,"DIFFERENCE",(r-e>0?"+":"")+fmt(r-e),{pt:13});P.cell(M+6.25,y,1.25,.56,"HOLD LOCATION",n.hold,{pt:13});y+=.56;
  P.cell(M,y,2.5,.5,"INBOUND DELIVERY",n.doc);P.cell(M+2.5,y,2.5,.5,"CARRIER AND TRAILER",[n.carrier,n.trailer].filter(Boolean).join(" · "));P.cell(M+5,y,2.5,.5,"RAISED",when(n.at)+(n.by?" · "+n.by:""));y+=.62;
  P.box(M,y,W,1.0);P.s(M+.1,y+.17,"THE PROBLEM",7,{b:true,gray:90});wrap(n.prob||l.note,10,W-.2,5).forEach((s,i)=>P.s(M+.1,y+.36+i*.16,s,10));y+=1.15;
  P.s(M,y+.05,"WHAT TO DO",8,{b:true});y+=.26;
  ["Leave this notice on the freight where it can be seen from the aisle. Put the hold label on every pallet or box in the problem.",
   "Keep the freight in the hold location above. Do not put it away, move it to stock or pick from it.",
   "Do not post the goods receipt for the problem quantity until the decision is recorded.",
   "Only a supervisor releases the hold, by signing below once the decision is made: "+(n.disp||"").toLowerCase()+"."].forEach((s,i)=>{P.s(M+.05,y,(i+1)+".",10,{b:true});wrap(s,10,W-.4,2).forEach((t,k)=>P.s(M+.3,y+k*.16,t,10));y+=wrap(s,10,W-.4,2).length*.16+.08});
  y=9.15;P.r(M,y,W,.24,225);P.s(M+.08,y+.16,"RELEASE · FILL IN WHEN THE HOLD IS LIFTED",7,{b:true});y+=.24;
  P.cell(M,y,2.6,.55,"DECISION","");P.cell(M+2.6,y,2.3,.55,"SAP REFERENCE","");P.cell(M+4.9,y,2.6,.55,"RELEASED BY AND DATE","");
  foot(P,"Non-conforming inbound hold notice · "+n.no,"Remove only when released");return P}
/* Hold label, 4 x 6, black on white for the thermal printer */
function holdLabel(n){const P=Pg(4,6),M=.2,W=3.6,l=n.lines[0]||{},more=n.lines.length-1;
  P.logo(M,.17,.36);P.s(4-M,.33,"NON-CONFORMING",9.5,{b:true,a:"r"});P.s(4-M,.49,"INBOUND",9.5,{b:true,a:"r"});
  P.r(M,.68,W,1.3);P.s(2,1.33,"HOLD",58,{b:true,a:"c",c:1});P.s(2,1.63,"DO NOT PROCESS",17,{b:true,a:"c",c:1});P.s(2,1.85,"Do not receive, put away or pick",8.5,{a:"c",c:1});
  P.s(M,2.2,"WHAT IS WRONG",7,{b:true});P.s(M,2.5,n.types.map(t=>(n.typeMap||TYPES)[t]||t).join(" · ")||"Not stated",17,{b:true,mw:W});
  P.l(M,2.64,4-M,2.64);
  P.s(M,2.81,"PART NUMBER",7,{b:true});P.s(M,3.14,(l.p||"")+(more>0?" +"+more:""),22,{b:true,mw:2.25});
  P.s(4-M,2.81,"EXPECTED / RECEIVED",7,{b:true,a:"r"});P.s(4-M,3.14,l.exp===""&&l.rec===""?"":fmt(l.exp||0)+" / "+fmt(l.rec||0),16,{b:true,a:"r",mw:1.25});
  P.s(M,3.33,wrap(l.d,8,W,1)[0]||"",8,{mw:W});
  P.l(M,3.45,4-M,3.45);
  P.s(M,3.62,"INBOUND DELIVERY",7,{b:true});P.s(M,3.85,n.doc||"None",12,{b:true,mw:1.7});
  P.s(2.05,3.62,"HOLD LOCATION",7,{b:true});P.s(2.05,3.85,n.hold||"________",12,{b:true,mw:1.75});
  P.l(M,3.98,4-M,3.98);
  P.s(M,4.15,"NCI NUMBER",7,{b:true});P.s(M,4.5,n.no,24,{b:true,mw:W});P.bc(.32,4.62,3.36,.85,n.no);
  P.l(M,5.6,4-M,5.6);P.s(M,5.8,"Raised "+when(n.at)+(n.by?" by "+n.by:""),8,{mw:2.3});P.s(4-M,5.8,"Release: supervisor only",8,{b:true,a:"r"});return P}
/* Putaway audit sheet, letter, grouped by inbound delivery */
function auditPages(L,o){o=o||{};const nciFor=id=>o.hold&&o.hold(id)?[{no:o.hold(id)}]:[],TRK=new Proxy({},{get:(_,id)=>o.truck&&o.truck(id)||undefined}),AUD=new Proxy({},{get:(_,hu)=>o.err&&o.err(hu)||undefined}),ERR=o.errTypes||{};const pages=[],M=.5,W=7.5,X=[M,M+1.15,M+1.8,M+2.75,M+3.75,M+4.75,M+5.2,M+5.65,M+6.1,M+W],
    H=["PALLET HU","QTY","BIN","PUT AWAY BY","PUT AWAY","BIN","QTY","LABEL","NOTE"];let P=null,y=0;
  const start=()=>{P=Pg(8.5,11);pages.push(P);y=head(P,"PUTAWAY AUDIT SHEET",(o.sub||"Putaways by inbound delivery")+" · tick each check, or write what was found")+.05};
  const cols=()=>{P.r(M,y,W,.22,225);H.forEach((h,i)=>P.s(i===1?X[2]-.06:i>=5&&i<=7?(X[i]+X[i+1])/2:X[i]+.06,y+.15,h,6.5,{b:true,a:i===1?"r":i>=5&&i<=7?"c":"l"}));y+=.22};
  start();
  for(const r of L){const rows=r.pal.filter(x=>x.status==="done");if(!rows.length)continue;const hold=nciFor(r.id),t=TRK[r.id]||{};
    if(y>9.2)start();
    P.r(M,y,W,.5,0);P.s(M+.1,y+.2,"DELIVERY "+(r.doc||r.task),11,{b:true,c:1});P.s(M+.1,y+.4,r.p+"   "+r.d,8.5,{c:1,mw:4.3});
    P.s(M+W-.1,y+.2,fmt(r.q)+" received "+when(r.at)+" by "+r.by,8.5,{c:1,a:"r"});P.s(M+W-.1,y+.4,[r.done+" of "+r.n+" pallets put away",t.trailer&&"trailer "+t.trailer,hold.length&&hold[0].no+" ON HOLD"].filter(Boolean).join(" · "),8.5,{c:1,a:"r",b:!!hold.length});y+=.5;cols();
    for(const x of rows){if(y>10.05){start();P.s(M,y+.12,"Delivery "+(r.doc||r.task)+", continued",8.5,{b:true});y+=.2;cols()}
      const a=AUD[x.hu];P.s(X[0]+.06,y+.2,x.hu,9.5,{b:true});P.s(X[2]-.06,y+.2,fmt(x.q),9.5,{a:"r"});P.s(X[2]+.06,y+.2,x.moved||x.bin,9.5,{b:true});P.s(X[3]+.06,y+.2,x.by,8.5,{mw:.9});P.s(X[4]+.06,y+.2,x.at.slice(5,7)+"/"+x.at.slice(8,10)+" "+x.at.slice(11,16),8.5);
      for(let i=5;i<8;i++)P.box((X[i]+X[i+1])/2-.075,y+.075,.15,.15,.012);
      if(a)P.s(X[8]+.06,y+.2,(ERR[a.type]||"Error")+(a.note?": "+a.note:""),7.5,{b:true,mw:1.3});
      P.l(M,y+.3,M+W,y+.3);y+=.3}
    y+=.18}
  if(y>9.9)start();y+=.25;["AUDITED BY","DATE","SUPERVISOR"].forEach((s,i)=>{const x=M+i*2.55;P.l(x,y,x+2.35,y);P.s(x,y+.14,s,6.5,{b:true,gray:90})});
  pages.forEach((p,i)=>foot(p,"Putaway audit sheet","Page "+(i+1)+" of "+pages.length));return pages}

let rdy=null;
/* The logo is one file in assets/. src is the path to it from the page. */
function ready(src){return rdy||(rdy=fetch(src||"../assets/ceva-logo-black.png").then(r=>r.blob()).then(b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>{LOGO=f.result;ok()};f.onerror=no;f.readAsDataURL(b)})).catch(()=>{LOGO="";}))}
/* Saves the pages as one PDF file. */
function save(name,pages){const u=URL.createObjectURL(new Blob([makePdf(pages)],{type:"application/pdf"})),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
window.InboundDocs={ready,save,svg,makePdf,osdPage,holdPage,holdLabel,auditPages,TYPES,PACK,DISP};
})();
