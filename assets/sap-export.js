/* One loader for the SAP exports, shared by every tool that uses them.
   A page calls SapExport.loadAll(...) with the file. The file is read once and every tool's data is saved from it:
     Warehouse transactions   wtdays/{YYYY-MM-DD} (one summary per confirmation date), wt/open (+chunks) for open tasks
     Inventory differences    invdays/{YYYY-MM-DD} (the task lines with a difference, added to what is already there)
     Putaway audit            putdays/{YYYY-MM-DD} (the putaways out of the goods receipt zone, added to what is already there)
     Picking audit            pickdays/{YYYY-MM-DD} (the picks out of a storage bin, added to what is already there)
     Bin to bin move audit    movedays/{YYYY-MM-DD} (the moves from one bin to another, added to what is already there)
     Task release times       reldays/{YYYY-MM-DD} (counts of tasks released and confirmed by functional area and hour, per confirmation date)
     Inbound flow             inbdays/{YYYY-MM-DD} (the goods receipts into the GR-ZONE and the pallet and putaway task lines made
                              from them, by the date the line was created, added to what is already there)
   So loading the export on any page, or on the Data upload page, updates all of them.
   The SAP stock export (stock by storage bin and handling unit) is a different file. loadAll tells the two apart by their columns:
     HU consolidation         hucons/current (every SKU on two or more handling units; each load replaces it)
     Inventory dashboard      the same document's "snap": stock on hand added up by stock type, storage type, age and product
   The SAP physical inventory (cycle count) export is a third file, told apart the same way:
     Inventory dashboard      ccount/current (the final count of every bin, product and stock type counted; each load replaces it)
   The SAP storage bin export (one line per storage bin: empty or not, number of handling units, blocks, last movement) is a fourth:
     Inventory view           invview/bins (every storage bin; each load replaces it). The stock export also saves invview/stock
                              (every stock line), so the view can show what is in each bin.
   To feed a new tool from the export, add its parse and save step here and one entry to loadAll's result.
   When the task export has a handling unit column (Source Handling Unit, Dest. Handling Unit), the handling unit is kept on every
   difference, putaway, pick, open task and quantity difference as "hu". Exports without the column load as before.
   The cost file (the customer's ABC classification report: Material Number, Unit Cost) is a fifth:
     Every inventory tool     cost/current (one unit cost per part number; a load adds to what is saved and updates the parts it names)
   Needs SheetJS (window.XLSX) loaded first. */
(function(){
const CAT={"stock removal":"Pick","putaway":"Putaway","internal warehouse movement":"Internal move","posting change":"Posting change","goods issue posting":"Goods issue","goods receipt posting":"Goods receipt"};
const TMAP={PICK:"Pick",PTWY:"Putaway",INTL:"Internal move"};
const CHUNK=600000,MAXEXC=300;
const p2=n=>String(n).padStart(2,"0"),nf=n=>Math.round(n).toLocaleString("en-US");
const str=(v,n)=>typeof v==="string"?v.trim().slice(0,n||200):"";
const typ=r=>r.t||(r.t=CAT[String(r[18]||"").toLowerCase().replace(/\s+/g," ").trim()]||TMAP[r[2]]||"Other");
const wallNow=()=>Math.floor(Date.now()/1000)-new Date().getTimezoneOffset()*60;
const mdy=s=>s.replace(/(\d+)-(\d+)-(\d+)/,"$2/$3/$1");
const iso=d=>new Date(d*86400000).toISOString().slice(0,10);
const mdyDay=d=>{if(d==null||d<0||!isFinite(d))return "";return mdy(iso(d))};
const keyOf=r=>[r.t,r.p,r.b].join("|");
const fileName=name=>str(String(name||"").replace(/\.[^.]+$/,""),80);

/* ---------- reading the file ---------- */
function toSec(v){if(v==null||v==="")return -1;if(typeof v==="number")return Math.round((v%1)*86400);const m=String(v).match(/(\d+):(\d+)(?::(\d+))?/);return m?+m[1]*3600+ +m[2]*60+ +(m[3]||0):-1}
function toDay(v){if(v==null||v==="")return -1;if(typeof v==="number")return Math.floor(v-25569)*86400;const d=new Date(v);return isNaN(d)?-1:Math.floor((d.getTime()/1000-d.getTimezoneOffset()*60)/86400)*86400}
function dts(d,t){const a=toDay(d);if(a<0)return -1;return a+Math.max(0,toSec(t))}
function toDayNum(v){if(v==null||v==="")return -1;if(typeof v==="number")return v>20000&&v<80000?Math.floor(v-25569):-1;
  const d=new Date(v);return isNaN(d)?-1:Math.floor((d.getTime()/1000-d.getTimezoneOffset()*60)/86400)}
/* Every tab of the workbook as rows of cells, read once. */
function readSheets(buf){const wb=XLSX.read(buf,{type:"array"});return wb.SheetNames.map(n=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""}))}
const heads=a=>(a[0]||[]).map(x=>String(x).trim());

/* ---------- handling units ----------
   The task export can carry the handling unit a task took stock from and the one it put stock on. SAP names the columns
   "Source Handling Unit" and "Dest. Handling Unit"; other spellings seen in exports are accepted too. A handling unit number is kept
   as text without leading zeros. A task line keeps both: r[21] is the source handling unit and r[22] the destination one. */
const SRC_HU=["Source Handling Unit","Source HU","Src Handling Unit","Source Handl. Unit","Src HU"];
const DST_HU=["Dest. Handling Unit","Destination Handling Unit","Dest. HU","Destination HU","Dest Handling Unit","Dest HU","Dest. Handl. Unit"];
const huOf=x=>{x=String(x??"").trim();return (/^\d+$/.test(x)?x.replace(/^0+(?=\d)/,""):x).slice(0,24)};
/* The handling unit to show for a task line: the one the stock came off, or the one it went onto when no source is named. */
const huFrom=r=>r[21]||r[22]||"",huTo=r=>r[22]||r[21]||"";

/* ---------- Warehouse transactions ---------- */
function parseTasks(sheets,name){
  const a=sheets.find(x=>heads(x).includes("Warehouse Task"))||sheets[0]||[];
  const h=heads(a),col=(...n)=>n.find(x=>h.includes(x))||"";
  const qC=col("Act. Qty Dest. BUoM","Act Dest Qty Alt UoM"),sC=col("Src Trgt Qty BUoM","Src Trgt Qty AUoM"),dC=col("Diff. Qty in Alt.Un","Diff. Qty in BUoM"),eC=col("Exception Code");
  /* the handling unit columns are only in some layouts of the export; without them every line simply has no handling unit */
  const sH=col(...SRC_HU),tH=col(...DST_HU);
  const miss=["Warehouse Task","Warehouse Task Status","Confirmed By","Confirmation Date","Confirmation Time","Created On","Created At","Whse Process Type"].filter(n=>!h.includes(n));
  if(!qC)miss.push("Act. Qty Dest. BUoM or Act Dest Qty Alt UoM");if(!col("Activity","Whse Process Category Desc."))miss.push("Activity or Whse Process Category Desc.");
  if(miss.length)throw new Error("This file is missing these columns: "+miss.join(", ")+". Load the SAP warehouse task export.");
  const c=n=>n?h.indexOf(n):-1,v=(r,n)=>c(n)<0?"":r[c(n)],g=(r,n)=>String(v(r,n)??"").trim();let last=-1,same=0;const rows=[],seen=new Set();
  for(let i=1;i<a.length;i++){const r=a[i];if(g(r,"Warehouse Task")==="")continue;
    const whole=JSON.stringify(r);if(seen.has(whole)){same++;continue}seen.add(whole);const st=g(r,"Warehouse Task Status").toUpperCase(),done=st==="C";
    const cr=dts(v(r,"Created On"),v(r,"Created At")),cf=done?dts(v(r,"Confirmation Date"),v(r,"Confirmation Time")):-1;
    last=Math.max(last,cr,cf);const df=+v(r,dC)||0;
    rows.push([done?toSec(v(r,"Confirmation Time")):-1,g(r,"Confirmed By")||"(blank)",g(r,"Activity"),g(r,"Whse Process Type"),+v(r,qC)||0,eC?g(r,eC):df?(df>0?"+":"")+df:"",
      g(r,"Product"),g(r,"Product Short Description"),g(r,"Source Storage Bin"),g(r,"Destination Bin"),g(r,"Warehouse Order"),g(r,"Warehouse Task"),
      st,cr,g(r,"Queue"),g(r,"Created By"),+v(r,sC)||0,cf,g(r,"Whse Process Category Desc."),g(r,"Wave"),g(r,"Pull header ID"),huOf(g(r,sH)),huOf(g(r,tH))]);
    const one=(x,y)=>x&&!y?"from":y&&!x?"to":"";
    rows[rows.length-1].doc=g(r,"Document");
    rows[rows.length-1].side=one(g(r,"Source Storage Bin"),g(r,"Destination Bin"))||(g(r,"Source Storage Bin")||!sH||!tH?"":one(g(r,sH),g(r,tH)))}
  if(!rows.length)throw new Error("No warehouse task lines were found in this file.");
  const legs=joinLegs(rows);
  return {file:fileName(name),asOf:last>0?last:wallNow(),excKind:eC?"code":"diff",rows:rows.filter(r=>!r.drop),dup:{same,legs},hu:!!(sH||tH)}}
/* SAP can list one task as two lines, one holding only the source side (bin, handling unit) and one holding only the destination side.
   Lines that match on everything else are joined into one line, so the task is counted once. Returns how many lines were joined away. */
function joinLegs(rows){
  const groups=new Map();let n=0;
  for(const r of rows){const from=r.side==="from";if(!r.side)continue;
    const k=JSON.stringify([r[1],r[2],r[3],r[4],r[5],r[6],r[7],r[10],r[11],r[12],r[13],r[14],r[15],r[16],r[18],r[19],r[20]]);
    let o=groups.get(k);if(!o){o={from:[],to:[]};groups.set(k,o)}(from?o.from:o.to).push(r)}
  for(const o of groups.values())for(const f of o.from){
    const near=t=>!t.drop&&(f[17]<0||t[17]<0?f[17]===t[17]:Math.abs(f[17]-t[17])<=60);
    const t=o.to.find(t=>near(t)&&t[9]===f[8])||o.to.find(near);if(!t)continue;
    if(t[9])f[9]=t[9];if(t[17]>f[17]){f[17]=t[17];f[0]=t[0]}if(!f[21])f[21]=t[21];if(t[22])f[22]=t[22];if(!f.doc)f.doc=t.doc;t.drop=true;n++}
  return n}
/* A day keeps a "cube" of counts, one entry per associate, type, process type and hour: [user, type, processType, hour, lines, units].
   The task lines themselves are not stored.
   A day also keeps its pulls: one entry per associate and pull they picked on, [user, pull, processType, firstSec, lastSec, picks, units],
   with the confirmation time of their first and last pick in that pull on that day. A pick here is the same line the Picking audit uses:
   a confirmed stock removal out of a storage bin (the drop into the goods issue zone is not a pick). The pull is the Pull header ID;
   a pick without one is listed under its document number. */
const pullOf=r=>r[20]||(r.doc?"Doc "+r.doc:"(no pull ID)");
function buildDays(d){
  const m=new Map();
  for(const r of d.rows){if(r[12]!=="C"||r[17]<0)continue;
    const date=new Date(Math.floor(r[17]/86400)*86400000).toISOString().slice(0,10),sec=Math.max(0,r[0]),t=typ(r),pt=r[3]||"(blank)";
    let o=m.get(date);if(!o){o={cube:new Map(),spans:{},exc:[],n:0,units:0,pulls:new Map()};m.set(date,o)}
    const k=[r[1],t,pt,Math.floor(sec/3600)].join("\t"),c=o.cube.get(k)||[0,0];c[0]++;c[1]+=r[4];o.cube.set(k,c);o.n++;o.units+=r[4];
    const s=o.spans[r[1]]||(o.spans[r[1]]=[sec,sec]);if(sec<s[0])s[0]=sec;if(sec>s[1])s[1]=sec;
    if(t==="Pick"&&r[8]&&!isGI(r[8])&&!isGR(r[8])){const pk=[r[1],pullOf(r),pt].join("\t");let p=o.pulls.get(pk);if(!p){p=[sec,sec,0,0];o.pulls.set(pk,p)}
      if(sec<p[0])p[0]=sec;if(sec>p[1])p[1]=sec;p[2]++;p[3]+=r[4]}
    if(r[5]&&o.exc.length<MAXEXC)o.exc.push([sec,r[1],r[5],t,pt,r[6],d.excKind==="diff"?r[16]:r[7],r[4],r[8],r[9],r[11]].concat(huFrom(r)?[huFrom(r)]:[]))}
  return m}
const round3=x=>Math.round(x*1000)/1000;
function dayDoc(date,o,d,ctx){
  const cube=JSON.stringify([...o.cube].map(([k,v])=>{const p=k.split("\t");return [p[0],p[1],p[2],+p[3],v[0],round3(v[1])]}));
  const pulls=JSON.stringify([...o.pulls].map(([k,v])=>k.split("\t").concat([v[0],v[1],v[2],round3(v[3])])));
  if(cube.length+pulls.length>900000)throw new Error("too-big");
  return {date,n:o.n,units:round3(o.units),cube,pulls,spans:JSON.stringify(o.spans),exc:JSON.stringify(o.exc),excKind:d.excKind,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()}}
function chunkRows(rows){const out=[];let cur=[],len=0;for(const r of rows){const s=JSON.stringify(r);if(len+s.length>CHUNK&&cur.length){out.push("["+cur.join(",")+"]");cur=[];len=0}cur.push(s);len+=s.length+1}
  if(cur.length)out.push("["+cur.join(",")+"]");return out}
async function saveTasks(ctx,d,say){
  const {Fs,fs}=ctx,list=[...buildDays(d)].sort((a,b)=>a[0]<b[0]?-1:1),docs=list.map(([date,o])=>dayDoc(date,o,d,ctx));
  for(let i=0;i<docs.length;i+=8){await Promise.all(docs.slice(i,i+8).map(x=>Fs.setDoc(Fs.doc(fs,"wtdays",x.date),x)));if(docs.length>8)say("Saving day "+Math.min(docs.length,i+8)+" of "+docs.length+"…")}
  const ps=await Fs.getDoc(Fs.doc(fs,"wt","open")),prev=ps.exists()?ps.data():null,open=d.rows.filter(r=>r[12]===""||r[12]==="B");let openSaved=false;
  if(!prev||d.asOf>=(+prev.asOf||0)){
    const ver=Date.now().toString(36),parts=chunkRows(open);
    for(let i=0;i<parts.length;i++)await Fs.setDoc(Fs.doc(fs,"wt","open","chunks",ver+"_"+i),{ver,i,rows:parts[i]});
    await Fs.setDoc(Fs.doc(fs,"wt","open"),{ver,chunks:parts.length,count:open.length,asOf:d.asOf,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
    if(prev&&prev.ver&&prev.ver!==ver)for(let i=0;i<(prev.chunks||0);i++)Fs.deleteDoc(Fs.doc(fs,"wt","open","chunks",prev.ver+"_"+i)).catch(()=>{});
    openSaved=true}
  return {lines:d.rows.length,dates:docs.map(x=>x.date),openSaved,open:open.length,dup:d.dup,hu:!!d.hu,huLines:d.rows.filter(r=>r[21]||r[22]).length}}

/* ---------- Inventory differences ----------
   A difference is a task line whose difference quantity is not zero: positive when less was confirmed than the task asked for
   (short pick), negative when more was confirmed (over pick). */
function parseDiffs(sheets,name){
  const pick=(hh,...n)=>n.find(x=>hh.includes(x))||"";let a=null,h=null;
  for(const x of sheets){const hh=heads(x);if(hh.includes("Warehouse Task")&&pick(hh,"Diff. Qty in Alt.Un","Diff. Qty in BUoM")){a=x;h=hh;break}}
  if(!a){h=heads(sheets[0]||[]);
    const miss=["Warehouse Task","Product","Source Storage Bin","Confirmation Date"].filter(n=>!h.includes(n));if(!pick(h,"Diff. Qty in Alt.Un","Diff. Qty in BUoM"))miss.push("Diff. Qty in Alt.Un");
    throw new Error("This file is missing these columns: "+miss.join(", ")+". Load the SAP warehouse task export.")}
  const dC=pick(h,"Diff. Qty in Alt.Un","Diff. Qty in BUoM"),tC=pick(h,"Src Trgt Qty AUoM","Src Trgt Qty BUoM"),qC=pick(h,"Act Dest Qty Alt UoM","Act. Qty Dest. BUoM"),sH=pick(h,...SRC_HU),tH=pick(h,...DST_HU);
  const miss=["Product","Source Storage Bin","Confirmation Date"].filter(n=>!h.includes(n));
  if(miss.length)throw new Error("This file is missing these columns: "+miss.join(", ")+". Load the SAP warehouse task export.");
  const c=n=>h.indexOf(n),v=(r,n)=>n&&c(n)>=0?r[c(n)]:"",g=(r,n)=>String(v(r,n)??"").trim();
  const by=new Map();let lines=0,minDay=Infinity,maxDay=-1;
  for(let i=1;i<a.length;i++){const r=a[i];if(g(r,"Warehouse Task")==="")continue;lines++;
    let dt=toDayNum(v(r,"Confirmation Date"));const conf=dt>=0;if(!conf)dt=toDayNum(v(r,"Created On"));
    if(dt>=0){if(dt<minDay)minDay=dt;if(dt>maxDay)maxDay=dt}
    const df=+v(r,dC)||0;if(!df||dt<0)continue;
    const row={t:g(r,"Warehouse Task"),p:g(r,"Product"),b:g(r,"Source Storage Bin")||g(r,"Destination Bin"),tg:+v(r,tC)||0,ac:+v(r,qC)||0,df:Math.round(df*1000)/1000,
      by:g(r,"Confirmed By")||g(r,"Created By"),dt,tm:toSec(v(r,conf?"Confirmation Time":"Created At")),pt:g(r,"Whse Process Type"),cat:g(r,"Whse Process Category Desc.")||g(r,"Activity"),
      aa:g(r,"Activity Area"),wo:g(r,"Warehouse Order"),doc:g(r,"Document"),wv:g(r,"Wave"),ph:g(r,"Pull header ID")};
    const hu=huOf(g(r,sH))||huOf(g(r,tH));if(hu)row.hu=hu;
    const k=keyOf(row),o=by.get(k);if(!o)by.set(k,row);else if(hu&&!o.hu)o.hu=hu}
  if(!lines)throw new Error("No warehouse task lines were found in this file.");
  return {file:fileName(name),rows:[...by.values()],lines,minDay,maxDay}}
/* A line loaded again from an export without handling unit columns keeps the handling unit it already has. */
const keepHu=(r,old)=>{if(old&&old.hu&&!r.hu)r.hu=old.hu;if(old&&old.dl&&!r.dl)r.dl=old.dl;return r};
/* Loading adds to a day. It never removes a difference that is already there, so the list builds up over time. */
async function saveDiffs(ctx,d,say){
  const {Fs,fs}=ctx,m=new Map();for(const r of d.rows){const k=iso(r.dt);(m.get(k)||m.set(k,[]).get(k)).push(r)}
  const dates=[...m.keys()].sort();let added=0,i=0;
  for(const date of dates){
    const snap=await Fs.getDoc(Fs.doc(fs,"invdays",date));let old=[];if(snap.exists()){try{old=JSON.parse(snap.data().rows||"[]")}catch(_){}}
    const all=new Map(old.map(r=>[keyOf(r),r]));for(const r of m.get(date)){const k=keyOf(r);if(!all.has(k))added++;all.set(k,keepHu(r,all.get(k)))}
    const rows=JSON.stringify([...all.values()]);if(rows.length>900000)throw new Error("too-big");
    await Fs.setDoc(Fs.doc(fs,"invdays",date),{date,n:all.size,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
    if(dates.length>3)say("Saving differences, day "+(++i)+" of "+dates.length+"…")}
  return {lines:d.lines,found:d.rows.length,added,days:dates.length,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- Putaway audit ----------
   A putaway is confirmed stock that left the goods receipt zone (source bin ending in GR-ZONE, such as 9010-GR-ZONE) for another bin.
   SAP often splits one putaway into two tasks in the same warehouse order: a pick-up from the zone with no destination, and a drop into
   the bin with no source. The two are joined so each putaway is one line with its final bin and the associate who confirmed the drop.
   Moves that stay inside the zone, posting changes and open tasks are left out. Takes the result of parseTasks. */
const isGR=b=>/(^|[-_ ])GR-ZONE$/i.test(String(b||"").trim());
const putKey=r=>r.t+"|"+r.p;
function parsePutaways(d){
  const byWO=new Map(),used=new Set(),out=new Map();let minDay=Infinity,maxDay=-1,zone=0;
  for(const r of d.rows)if(r[10]&&!r[8]&&r[9]&&r[12]==="C")(byWO.get(r[10])||byWO.set(r[10],[]).get(r[10])).push(r);
  for(const r of d.rows){
    if(r[12]!=="C"||!isGR(r[8])||typ(r)==="Posting change")continue;zone++;
    let drop=null;
    if(!r[9]&&r[10]){const c=(byWO.get(r[10])||[]).filter(x=>!used.has(x)&&x[6]===r[6]&&x[4]===r[4]);
      drop=c.filter(x=>x[17]>=r[17]).sort((a,b)=>a[17]-b[17])[0]||c[0]||null;if(drop)used.add(drop)}
    const dest=drop?drop[9]:r[9];if(dest&&isGR(dest))continue;
    const e=drop||r,cf=e[17]>=0?e[17]:r[17];if(cf<0)continue;const dt=Math.floor(cf/86400);
    const row={t:r[11],p:r[6],d:r[7]||"",q:Math.round((e[4]||r[4])*1000)/1000,s:r[8],b:dest||"",by:e[1],dt,tm:cf-dt*86400,pt:e[3]||r[3],cat:typ(r),wo:r[10]||""};
    if(drop){row.t2=drop[11];if(r[1]!==e[1])row.by0=r[1]}
    const hu=huTo(e)||huTo(r);if(hu)row.hu=hu;
    if(dt<minDay)minDay=dt;if(dt>maxDay)maxDay=dt;
    out.set(putKey(row),row)}
  return {file:d.file,rows:[...out.values()],zone,minDay,maxDay}}
/* Loading adds to a day and refreshes the putaways it already holds. Nothing is removed, so audit results keep their line. */
async function savePutaways(ctx,d,say){
  const {Fs,fs}=ctx,m=new Map();for(const r of d.rows){const k=iso(r.dt);(m.get(k)||m.set(k,[]).get(k)).push(r)}
  const dates=[...m.keys()].sort();let added=0,i=0;
  for(const date of dates){
    const snap=await Fs.getDoc(Fs.doc(fs,"putdays",date));let old=[];if(snap.exists()){try{old=JSON.parse(snap.data().rows||"[]")}catch(_){}}
    const all=new Map(old.map(r=>[putKey(r),r]));for(const r of m.get(date)){const k=putKey(r);if(!all.has(k))added++;all.set(k,keepHu(r,all.get(k)))}
    const rows=JSON.stringify([...all.values()]);if(rows.length>900000)throw new Error("too-big");
    await Fs.setDoc(Fs.doc(fs,"putdays",date),{date,n:all.size,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
    if(dates.length>3)say("Saving putaways, day "+(++i)+" of "+dates.length+"…")}
  return {found:d.rows.length,added,days:dates.length,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- Inbound flow ----------
   Ties each goods receipt to the pallets (handling units) made from it and to the putaway task of each pallet.
   A line is kept cut down to {wo,p,sq,sb,doc,st,db,cd,ct,cb,fd,ft,fb,t,aq,cat,pt,hu,d}: warehouse order, product, target quantity,
   source bin, document, status, destination bin, created date/time/by, confirmed date/time/by, task, actual quantity, process
   category (1 putaway, 3 internal move, 5 goods receipt posting), process type, handling unit, description.
   Rules, read from the exports:
   - A receipt is a goods receipt posting into the GR-ZONE. Its Document is the inbound delivery.
   - Seconds later the receiver splits it into pallets. Each pallet gets a handling unit and a putaway task: process type 1010
     (the drop, open until confirmed) and 1012 (the pick-up out of the GR-ZONE), joined on the handling unit. A sample pallet goes
     to IQC01 first (3035) and is put away from there later.
   - A pallet belongs to the latest receipt of the same part number posted before the pallet's task was created.
   These lines are read from the sheet as SAP wrote them, before the two-line tasks are joined for the other tools. */
const INB=(function(){
const IQC="IQC01";
const stage=b=>!b||/GR-.*ZONE$/i.test(b)||b===IQC;
const ts=(d,t)=>d?d+" "+(t||"00:00:00"):"";
function lineKey(r){return [r.t,r.hu,r.sb,r.db,r.cat,r.doc].join("|")}
/* Newer loads replace the same line, so an open task becomes a confirmed one. */
function merge(old,add){const m=new Map();for(const r of old||[])m.set(lineKey(r),r);
  for(const r of add||[]){const k=lineKey(r),o=m.get(k);
    if(o&&o.st==="C"&&r.st!=="C")continue;m.set(k,r)}
  /* an open drop (source GR-ZONE, planned bin) and its confirmed line have different keys: the open one goes once the task is confirmed */
  const done=new Set();for(const r of m.values())if(r.cat==="1"&&r.st==="C"&&r.pt==="1010")done.add(r.t+"|"+r.hu);
  return [...m.values()].filter(r=>!(r.cat==="1"&&r.st!=="C"&&done.has(r.t+"|"+r.hu)))}
function build(rows){
  const desc=new Map();for(const r of rows)if(r.p&&r.d&&!desc.has(r.p))desc.set(r.p,r.d);
  const rec=[],seen=new Set();
  for(const r of rows){if(r.cat!=="5"||!isGR(r.db)||seen.has(r.t))continue;seen.add(r.t);
    rec.push({id:r.doc||"T"+r.t,doc:r.doc,task:r.t,p:r.p,d:r.d||desc.get(r.p)||"",q:Number(r.aq)||Number(r.sq)||0,date:r.fd||r.cd,time:r.ft||r.ct,at:ts(r.fd||r.cd,r.ft||r.ct),by:r.fb||r.cb,pal:[]})}
  rec.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0);
  const hus=new Map();
  for(const r of rows){if(!r.hu||(r.cat!=="1"&&r.cat!=="3"))continue;let h=hus.get(r.hu);if(!h)hus.set(r.hu,h=[]);h.push(r)}
  const pal=[];
  for(const [hu,L] of hus){
    const inb=L.filter(l=>l.cat==="1"||isGR(l.sb)||l.db===IQC||l.sb===IQC);
    if(!L.some(l=>isGR(l.sb)||l.cat==="1")||!inb.length)continue;
    const c=l=>ts(l.cd,l.ct),f=l=>ts(l.fd,l.ft);
    let first=inb[0];for(const l of inb)if(c(l)<c(first))first=l;
    let drop=null,pick=null,open=null,toIqc=null,moved=null;
    for(const l of L){
      if(l.cat==="1"&&l.st==="C"&&l.db&&!stage(l.db)&&(!drop||f(l)>f(drop)))drop=l;
      if(l.cat==="1"&&l.st==="C"&&!l.db&&(isGR(l.sb)||l.sb===IQC)&&(!pick||f(l)>f(pick)))pick=l;
      if(l.cat==="1"&&l.st!=="C")open=l;
      if(l.cat==="3"&&l.db===IQC&&l.st==="C")toIqc=l;
      if(l.cat==="3"&&isGR(l.sb)&&l.st==="C"&&l.pt!=="3035"&&l.pt!=="3040"&&!l.db){ /* internal move out of the zone: its drop is the other line of the task */
        const o=L.find(x=>x.t===l.t&&x.db&&!stage(x.db));if(o&&(!drop||f(o)>f(drop)))drop=o}
    }
    if(drop)for(const l of L)if(l.cat==="3"&&l.st==="C"&&l.db&&!stage(l.db)&&l!==drop&&f(l)>f(drop)&&(!moved||f(l)>f(moved)))moved=l;
    const p=(L.find(l=>l.p)||{}).p||"",q=Math.max(...L.map(l=>Number(l.aq)||Number(l.sq)||0));
    pal.push({hu:hu,p:p,d:desc.get(p)||"",q:q,made:c(first),madeBy:first.cb,iqc:L.some(l=>l.db===IQC||l.sb===IQC),
      status:drop?"done":pick?"moving":toIqc?"iqc":"waiting",
      wo:(drop||open||pick||first).wo,task:(drop||open||pick||first).t,plan:open&&!drop?open.db:"",
      bin:drop?drop.db:"",by:drop?drop.fb:"",at:drop?f(drop):"",pickAt:pick?f(pick):"",pickBy:pick?pick.fb:"",
      moved:moved?moved.db:"",rec:null});
  }
  pal.sort((a,b)=>a.made<b.made?-1:a.made>b.made?1:a.hu<b.hu?-1:1);
  const byP=new Map();for(const r of rec){let a=byP.get(r.p);if(!a)byP.set(r.p,a=[]);a.push(r)}
  for(const x of pal){const a=byP.get(x.p);if(!a)continue;let hit=null;for(const r of a)if(r.at<=x.made)hit=r;
    if(hit){x.rec=hit.id;hit.pal.push(x)}}
  for(const r of rec){r.palQ=r.pal.reduce((s,x)=>s+x.q,0);r.n=r.pal.length;
    r.done=r.pal.filter(x=>x.status==="done").length;r.moving=r.pal.filter(x=>x.status==="moving").length;
    r.iqc=r.pal.filter(x=>x.status==="iqc").length;r.wait=r.pal.filter(x=>x.status==="waiting").length;
    r.state=!r.n?"received":r.done===r.n?"put":r.done||r.moving?"working":"staged";
    r.last=r.pal.reduce((m,x)=>x.at>m?x.at:m,"")}
  return {rec:rec,pal:pal,loose:pal.filter(x=>!x.rec)}}
return {build:build,merge:merge,IQC:IQC}})();
const INB_CAT={"putaway":"1","internal warehouse movement":"3","goods receipt posting":"5"},INB_ACT={PTWY:"1",INTL:"3"};
function parseInbound(sheets,name){
  const a=sheets.find(x=>heads(x).includes("Warehouse Task"))||sheets[0]||[],h=heads(a),col=(...n)=>n.find(x=>h.includes(x))||"";
  const c=n=>n?h.indexOf(n):-1,v=(r,n)=>c(n)<0?"":r[c(n)],g=(r,n)=>String(v(r,n)??"").trim();
  const qC=col("Act. Qty Dest. BUoM","Act Dest Qty Alt UoM"),sC=col("Src Trgt Qty BUoM","Src Trgt Qty AUoM"),sH=col(...SRC_HU),tH=col(...DST_HU),cC=col("Whse Proc. Category");
  const dy=x=>{const n=toDayNum(x);return n<0?"":iso(n)},tm=x=>{const s=toSec(x);return s<0?"":p2(Math.floor(s/3600))+":"+p2(Math.floor(s/60)%60)+":"+p2(s%60)};
  const all=[],seen=new Set();
  for(let i=1;i<a.length;i++){const r=a[i];if(g(r,"Warehouse Task")==="")continue;
    let cat=g(r,cC);if(!/^\d$/.test(cat))cat=INB_CAT[g(r,"Whse Process Category Desc.").toLowerCase().replace(/\s+/g," ")]||INB_ACT[g(r,"Activity")]||"";
    if(cat!=="1"&&cat!=="3"&&cat!=="5")continue;const st=g(r,"Warehouse Task Status").toUpperCase(),done=st==="C";
    const x={wo:g(r,"Warehouse Order"),p:g(r,"Product"),sq:+v(r,sC)||0,sb:g(r,"Source Storage Bin"),doc:g(r,"Document"),st,db:g(r,"Destination Bin"),cd:dy(v(r,"Created On")),ct:tm(v(r,"Created At")),cb:g(r,"Created By"),
      fd:done?dy(v(r,"Confirmation Date")):"",ft:done?tm(v(r,"Confirmation Time")):"",fb:done?g(r,"Confirmed By"):"",t:g(r,"Warehouse Task"),aq:+v(r,qC)||0,cat,pt:g(r,"Whse Process Type"),hu:huOf(g(r,sH))||huOf(g(r,tH)),d:g(r,"Product Short Description").slice(0,60)};
    const k=JSON.stringify(x);if(seen.has(k))continue;seen.add(k);all.push(x)}
  /* keep the receipts into the zone, and every putaway or move line of a handling unit that came out of the zone */
  const hus=new Set();for(const x of all)if(x.hu&&(x.cat==="1"||isGR(x.sb)))hus.add(x.hu);
  const rows=all.filter(x=>x.cat==="5"?isGR(x.db):!!x.hu&&hus.has(x.hu)&&(x.cat==="1"||x.pt!=="3040"));
  let minDay="",maxDay="",receipts=0;for(const x of rows){const d=x.cd||x.fd;if(!d)continue;if(!minDay||d<minDay)minDay=d;if(d>maxDay)maxDay=d;if(x.cat==="5")receipts++}
  return {file:fileName(name),rows,receipts,pallets:hus.size,hasHU:!!(sH||tH),minDay,maxDay}}
/* The inbound delivery of each handling unit in this file, for the putaway audit. */
function inboundByHu(d){const f=INB.build(d.rows),doc=new Map(f.rec.map(r=>[r.id,r.doc])),m=new Map();for(const x of f.pal){const dl=x.rec&&doc.get(x.rec);if(dl)m.set(x.hu,dl)}return m}
/* A line is saved under the date it was created, so the same line lands in the same document on every load. Loading adds to a
   day and brings the lines it already holds up to date (an open putaway task becomes a confirmed one). Nothing is removed. */
async function saveInbound(ctx,d,say){
  const {Fs,fs}=ctx,m=new Map();for(const r of d.rows){const k=r.cd||r.fd;if(!k)continue;(m.get(k)||m.set(k,[]).get(k)).push(r)}
  const dates=[...m.keys()].sort();let i=0;
  for(const date of dates){
    const snap=await Fs.getDoc(Fs.doc(fs,"inbdays",date));let old=[];if(snap.exists()){try{old=JSON.parse(snap.data().rows||"[]")}catch(_){}}
    const all=INB.merge(old,m.get(date)),rows=JSON.stringify(all);if(rows.length>900000)throw new Error("too-big");
    await Fs.setDoc(Fs.doc(fs,"inbdays",date),{date,n:all.length,rec:all.filter(x=>x.cat==="5").length,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
    if(dates.length>3)say("Saving inbound receipts, day "+(++i)+" of "+dates.length+"…")}
  return {receipts:d.receipts,pallets:d.pallets,days:dates.length,minDay:d.minDay,maxDay:d.maxDay,hasHU:d.hasHU}}

/* ---------- Picking audit ----------
   A pick is a confirmed stock removal task out of a storage bin: the line that holds the bin the stock was picked from. SAP lists the
   drop into the goods issue zone as a second task in the same warehouse order with no source bin, and the goods issue posting as a
   third; neither is a pick location, so they are left out. A pick that confirmed a different quantity than the task asked for keeps the
   quantity asked (tg), so short and over picks stand out. Takes the result of parseTasks. */
const isGI=b=>/(^|[-_ ])GI-ZONE$/i.test(String(b||"").trim());
const pickKey=r=>r.t+"|"+r.s;
function parsePicks(d){
  const out=new Map();let minDay=Infinity,maxDay=-1;
  for(const r of d.rows){
    if(r[12]!=="C"||typ(r)!=="Pick"||!r[8]||isGI(r[8])||isGR(r[8])||r[17]<0)continue;
    const dt=Math.floor(r[17]/86400),q=Math.round(r[4]*1000)/1000,tg=Math.round((r[16]||0)*1000)/1000;
    const row={t:r[11],p:r[6],d:r[7]||"",q,s:r[8],b:r[9]||"",by:r[1],dt,tm:r[17]-dt*86400,pt:r[3],wo:r[10]||""};
    if(tg&&tg!==q)row.tg=tg;if(r[19])row.wv=r[19];if(huFrom(r))row.hu=huFrom(r);
    if(dt<minDay)minDay=dt;if(dt>maxDay)maxDay=dt;
    out.set(pickKey(row),row)}
  return {file:d.file,rows:[...out.values()],minDay,maxDay}}
/* Loading adds to a day and refreshes the picks it already holds. Nothing is removed, so audit results keep their line. */
async function savePicks(ctx,d,say){
  const {Fs,fs}=ctx,m=new Map();for(const r of d.rows){const k=iso(r.dt);(m.get(k)||m.set(k,[]).get(k)).push(r)}
  const dates=[...m.keys()].sort();let added=0,i=0;
  for(const date of dates){
    const snap=await Fs.getDoc(Fs.doc(fs,"pickdays",date));let old=[];if(snap.exists()){try{old=JSON.parse(snap.data().rows||"[]")}catch(_){}}
    const all=new Map(old.map(r=>[pickKey(r),r]));for(const r of m.get(date)){const k=pickKey(r);if(!all.has(k))added++;all.set(k,keepHu(r,all.get(k)))}
    const rows=JSON.stringify([...all.values()]);if(rows.length>900000)throw new Error("too-big");
    await Fs.setDoc(Fs.doc(fs,"pickdays",date),{date,n:all.size,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
    if(dates.length>3)say("Saving picks, day "+(++i)+" of "+dates.length+"…")}
  return {found:d.rows.length,added,days:dates.length,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- Bin to bin move audit ----------
   A bin to bin move is a confirmed internal warehouse movement that took stock out of one bin and put it into a different one.
   SAP can list a move as two lines with the same task number, one holding only the bin the stock left and one holding only the bin
   it went to (the second confirmed later, under another warehouse order); those are joined here when joinLegs has not already done it.
   Left out: moves out of the goods receipt zone (they are putaways, in the Putaway audit), moves that stay in one bin, lines with
   only one bin and open tasks. The associate and time are those of the confirmation into the destination bin. Takes the result of parseTasks. */
const moveKey=r=>r.t+"|"+r.s;
function parseMoves(d){
  const out=new Map(),tos=new Map(),used=new Set();let minDay=Infinity,maxDay=-1;
  const mv=r=>r[12]==="C"&&typ(r)==="Internal move"&&r[17]>=0;
  for(const r of d.rows)if(mv(r)&&!r[8]&&r[9])(tos.get(r[11])||tos.set(r[11],[]).get(r[11])).push(r);
  for(const r of d.rows){
    if(!mv(r)||!r[8])continue;let e=r;
    if(!r[9]){e=(tos.get(r[11])||[]).find(x=>!used.has(x)&&x[6]===r[6]&&x[4]===r[4]);if(!e)continue;used.add(e)}
    const dest=e[9];if(dest===r[8]||isGR(r[8]))continue;
    const cf=Math.max(e[17],r[17]),dt=Math.floor(cf/86400),q=Math.round(e[4]*1000)/1000,tg=Math.round((r[16]||0)*1000)/1000;
    const row={t:r[11],p:r[6]||e[6],d:r[7]||e[7]||"",q,s:r[8],b:dest,by:e[1],dt,tm:cf-dt*86400,pt:r[3],wo:r[10]||""};
    if(tg&&tg!==q)row.tg=tg;if(e!==r&&r[1]!==e[1])row.by0=r[1];
    const hu=huTo(e)||huFrom(r);if(hu)row.hu=hu;
    if(dt<minDay)minDay=dt;if(dt>maxDay)maxDay=dt;
    out.set(moveKey(row),row)}
  return {file:d.file,rows:[...out.values()],minDay,maxDay}}
/* Loading adds to a day and refreshes the moves it already holds. Nothing is removed, so audit results keep their line. */
async function saveMoves(ctx,d,say){
  const {Fs,fs}=ctx,m=new Map();for(const r of d.rows){const k=iso(r.dt);(m.get(k)||m.set(k,[]).get(k)).push(r)}
  const dates=[...m.keys()].sort();let added=0,i=0;
  for(const date of dates){
    const snap=await Fs.getDoc(Fs.doc(fs,"movedays",date));let old=[];if(snap.exists()){try{old=JSON.parse(snap.data().rows||"[]")}catch(_){}}
    const all=new Map(old.map(r=>[moveKey(r),r]));for(const r of m.get(date)){const k=moveKey(r);if(!all.has(k))added++;all.set(k,keepHu(r,all.get(k)))}
    const rows=JSON.stringify([...all.values()]);if(rows.length>900000)throw new Error("too-big");
    await Fs.setDoc(Fs.doc(fs,"movedays",date),{date,n:all.size,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
    if(dates.length>3)say("Saving bin to bin moves, day "+(++i)+" of "+dates.length+"…")}
  return {found:d.rows.length,added,days:dates.length,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- Inventory view: picks by location and by product ----------
   The pick heat map and the commodity view count confirmed picks per day: per source bin (not a GI or GR zone) and per product. A pick
   is one warehouse task. Lines that name no product still count for their bin; lines with no source bin still count for their product.
   invview/picks keeps the last PV_DAYS days as JSON: b is [bin, day, picks, picks naming no product, day, ...] and p is [product, day, picks, ...]. */
const PV_DAYS=120;
function parsePickView(d){
  const sb=new Set(),sp=new Set(),b=new Map(),p=new Map();let min=Infinity,max=-1,n=0;
  const add=(m,k,day,z)=>{let a=m.get(k);if(!a){a=new Map();m.set(k,a)}let x=a.get(day);if(!x){x=[0,0];a.set(day,x)}x[0]++;if(z)x[1]++};
  for(const r of d.rows){if(r[12]!=="C"||typ(r)!=="Pick"||r[17]<0)continue;const day=Math.floor(r[17]/86400),t=r[11],pr=r[6],s=r[8];let used=false;
    if(pr&&!sp.has(t+"|"+pr)){sp.add(t+"|"+pr);add(p,pr,day);used=true}
    if(s&&!isGI(s)&&!isGR(s)&&!sb.has(t+"|"+s)){sb.add(t+"|"+s);add(b,String(s).slice(0,24),day,!pr);n++;used=true}
    if(used){if(day<min)min=day;if(day>max)max=day}}
  return {file:d.file,b,p,n,minDay:max<0?-1:min,maxDay:max}}
/* Loading adds to what is kept: for a day already held, the larger count of a bin or product wins, so loading the same day twice
   does not count it twice. Days older than PV_DAYS before the newest day are dropped. */
async function savePickView(ctx,d){
  const {Fs,fs}=ctx;let old=null;
  try{const o=await Fs.getDoc(Fs.doc(fs,"invview","picks"));if(o.exists())old=JSON.parse(o.data().rows||"null")}catch(_){}
  const merge=(m,list,w)=>{for(const a of list||[]){let x=m.get(a[0]);if(!x){x=new Map();m.set(a[0],x)}
    for(let i=1;i+w-1<a.length;i+=w){const day=a[i],c=x.get(day);if(!c)x.set(day,w===3?[a[i+1],a[i+2]]:[a[i+1],0]);else{c[0]=Math.max(c[0],a[i+1]);if(w===3)c[1]=Math.max(c[1],a[i+2])}}}};
  if(old&&old.v===1){merge(d.b,old.b,3);merge(d.p,old.p,2)}
  const max=Math.max(d.maxDay,old&&old.v===1?+old.max||-1:-1),pack=(m,w,from)=>{const out=[];let lo=Infinity;for(const [k,x] of m){const a=[k];
    for(const [day,c] of [...x].sort((u,v)=>u[0]-v[0]))if(day>=from){a.push(day,c[0]);if(w===3)a.push(c[1]);if(day<lo)lo=day}if(a.length>1)out.push(a)}return [out,lo]};
  let keep=PV_DAYS,rows,B,P;
  for(;;){const from=max-keep+1;B=pack(d.b,3,from);P=pack(d.p,2,from);rows=JSON.stringify({v:1,max,min:Math.min(B[1],P[1]),b:B[0],p:P[0]});if(rows.length<=900000||keep<=30)break;keep-=30}
  if(rows.length>900000)throw new Error("too-big");
  await Fs.setDoc(Fs.doc(fs,"invview","picks"),{n:B[0].length,prods:P[0].length,from:Math.min(B[1],P[1]),to:max,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
  return {picks:d.n,bins:d.b.size,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- HU consolidation ----------
   Reads the SAP stock export: one line per product, stock type and handling unit in a storage bin. Keeps every SKU (a product in one
   stock type) that sits on two or more handling units, with each handling unit as [HU, bin, storage type, quantity, goods receipt day],
   so the page can show how to get the SKU onto as few handling units as possible. Stock with no handling unit is left out, and so is
   a handling unit that holds more than one product or stock type, since it cannot simply be merged into another. */
const STOCK_COLS=["Storage Bin","Handling Unit","Product","Quantity"];
const stockSheet=sheets=>sheets.find(x=>{const h=heads(x);return STOCK_COLS.every(n=>h.includes(n))&&!h.includes("Warehouse Task")});
function parseStock(sheets,name){
  const a=stockSheet(sheets);if(!a)throw new Error("This file is missing these columns: "+STOCK_COLS.filter(n=>!heads(sheets[0]||[]).includes(n)).join(", ")+". Load the SAP stock export.");
  const h=heads(a),c=n=>h.indexOf(n),v=(r,n)=>c(n)<0?"":r[c(n)],g=(r,n)=>String(v(r,n)??"").trim();
  const hus=new Map(),bins=new Set(),desc={};let lines=0;
  /* every stock line for the inventory view: [bin, product number in the list, stock type, handling unit, quantity, goods receipt day] */
  const vw={v:1,prods:[],st:{},lines:[]},pIdx=new Map();
  /* the whole-warehouse picture for the inventory dashboard, added up from every line (with or without a handling unit) */
  const today=Math.floor(wallNow()/86400),AGE=[[30,"0 to 30 days"],[90,"31 to 90 days"],[180,"91 to 180 days"],[365,"181 to 365 days"],[Infinity,"Over 365 days"]];
  const sn={units:0,noHu:0,exp:0,exp90:0,st:new Map(),sty:new Map(),age:AGE.map(x=>[x[1],0,0]),noDate:0,pr:new Map(),pq:new Map()},r3=x=>Math.round(x*1000)/1000;
  for(let i=1;i<a.length;i++){const r=a[i],b=g(r,"Storage Bin"),p=g(r,"Product");if(!b||!p)continue;lines++;bins.add(b);
    const hu=g(r,"Handling Unit"),gr=toDayNum(v(r,"Goods Receipt Date")),q=+v(r,"Quantity")||0,skc=g(r,"Stock Type"),sty=g(r,"Storage Type")||"(blank)",ex=toDayNum(v(r,"Shelf Life Expiration Date"));
    sn.units+=q;if(!hu)sn.noHu++;if(ex>=0){if(ex<today)sn.exp++;else if(ex<=today+90)sn.exp90++}
    let o1=sn.st.get(skc);if(!o1){o1=[skc||"(blank)",g(r,"Description of Stock Type").slice(0,40),0,0];sn.st.set(skc,o1)}o1[2]++;o1[3]+=q;
    let o2=sn.sty.get(sty);if(!o2){o2={l:0,q:0,b:new Set()};sn.sty.set(sty,o2)}o2.l++;o2.q+=q;o2.b.add(b);
    if(gr<0)sn.noDate++;else{const ag=sn.age[AGE.findIndex(x=>today-gr<=x[0])];ag[1]++;ag[2]+=q}
    let o3=sn.pr.get(p);if(!o3){o3={q:0,l:0,b:new Set()};sn.pr.set(p,o3)}o3.q+=q;o3.l++;o3.b.add(b);
    {const k=p+"|"+skc;sn.pq.set(k,(sn.pq.get(k)||0)+q)}
    if(!desc[p])desc[p]=g(r,"Product Short Description").slice(0,60);
    let pi=pIdx.get(p);if(pi==null){pi=vw.prods.length;pIdx.set(p,pi);vw.prods.push([p.slice(0,40),desc[p]])}
    if(skc&&!vw.st[skc])vw.st[skc]=o1[1];
    vw.lines.push([b.slice(0,24),pi,skc.slice(0,6),hu.slice(0,24),r3(q),gr]);
    if(!hu)continue;
    let o=hus.get(hu);if(!o){o={hu,b,st:g(r,"Storage Type"),q:0,gr:-1,p:new Set(),sk:new Set()};hus.set(hu,o)}
    o.q+=q;o.p.add(p);o.sk.add(skc);if(gr>=0&&(o.gr<0||gr<o.gr))o.gr=gr;
}
  if(!lines)throw new Error("No stock lines were found in this file.");
  const m=new Map();let mixed=0;
  for(const o of hus.values()){if(o.p.size>1||o.sk.size>1){mixed++;continue}
    const p=[...o.p][0],sk=[...o.sk][0],k=p+"|"+sk;let s=m.get(k);if(!s){s={p,sk,d:desc[p]||"",h:[]};m.set(k,s)}
    s.h.push([o.hu,o.b,o.st,Math.round(o.q*1000)/1000,o.gr])}
  const skus=[...m.values()].filter(s=>s.h.length>1).sort((x,y)=>x.p<y.p?-1:x.p>y.p?1:x.sk<y.sk?-1:1);
  const snap={v:1,day:today,lines,units:r3(sn.units),bins:bins.size,hus:hus.size,prods:sn.pr.size,noHu:sn.noHu,exp:sn.exp,exp90:sn.exp90,noDate:sn.noDate,
    st:[...sn.st.values()].map(x=>[x[0],x[1],x[2],r3(x[3])]).sort((x,y)=>y[2]-x[2]).slice(0,12),
    sty:[...sn.sty].map(([k,o])=>[k.slice(0,20),o.l,o.b.size,r3(o.q)]).sort((x,y)=>y[1]-x[1]).slice(0,20),
    age:sn.age.map(x=>[x[0],x[1],r3(x[2])]),
    top:[...sn.pr].map(([k,o])=>[k.slice(0,40),desc[k]||"",o.l,o.b.size,r3(o.q)]).sort((x,y)=>y[2]-x[2]).slice(0,8),
    /* the quantity of every product and stock type, so the dashboard can put a value on the stock from the cost file */
    pq:[...sn.pq].map(([k,q])=>{const i=k.lastIndexOf("|");return [k.slice(0,i).slice(0,40),k.slice(i+1).slice(0,6),r3(q)]}).slice(0,6000)};
  vw.day=today;
  return {file:fileName(name),lines,bins:bins.size,hus:hus.size,mixed,skuAll:m.size,skus,snap,view:vw}}
/* The quantity a full handling unit of a SKU holds is not in the export, so it is worked out from the stock: the quantity that most
   of the SKU's units sit at (the most common handling unit quantity, weighted by quantity, so a few picked-down leftovers do not win). */
function fullQty(h){const m=new Map();for(const x of h)m.set(x[3],(m.get(x[3])||0)+x[3]);
  let best=0,bw=-1;for(const [q,w] of m)if(w>bw||(w===bw&&q>best)){best=q;bw=w}return best}
/* The plan for one SKU. Handling units below the full quantity are partial. Largest first, each partial is merged into the first
   kept partial it still fits in without going over the full quantity; one that fits nowhere is kept. A handling unit is never split.
   h: the SKU's handling units. full: the full handling unit quantity, or 0 to work it out. */
function planSku(h,full){
  full=full>0?full:fullQty(h);
  const part=h.filter(x=>x[3]<full).sort((a,b)=>b[3]-a[3]||a[4]-b[4]||(a[0]<b[0]?-1:1)),keep=[],moves=[];let partQty=0;
  for(const x of part){partQty+=x[3];const k=keep.find(k=>k.q+x[3]<=full);
    if(k){k.q=Math.round((k.q+x[3])*1000)/1000;k.in.push(x);moves.push({x,to:k})}else keep.push({x,q:x[3],in:[]})}
  return {full,n:h.length,part:part.length,partQty:Math.round(partQty*1000)/1000,keep,moves,freed:moves.length,after:h.length-moves.length}}
/* Each load replaces the list: the stock export is a picture of the warehouse at one moment. */
async function saveStock(ctx,d){
  const {Fs,fs}=ctx,rows=JSON.stringify({v:2,skus:d.skus});if(rows.length>900000)throw new Error("too-big");
  let found=0,free=0;for(const s of d.skus){const f=planSku(s.h,0).freed;if(f){found++;free+=f}}
  await Fs.setDoc(Fs.doc(fs,"hucons","current"),{n:found,free,bins:d.bins,hus:d.hus,lines:d.lines,snap:JSON.stringify(d.snap),rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
  return {lines:d.lines,bins:d.bins,hus:d.hus,found,free}}

/* ---------- Inventory view ----------
   The stock lines of the stock export, kept whole so the inventory view can show what is in each storage bin. */
async function saveStockView(ctx,d){
  const {Fs,fs}=ctx,rows=JSON.stringify(d.view);if(rows.length>900000)throw new Error("too-big");
  await Fs.setDoc(Fs.doc(fs,"invview","stock"),{n:d.lines,bins:d.bins,hus:d.hus,prods:d.view.prods.length,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
  return {lines:d.lines}}
/* Reads the SAP storage bin export: one line per storage bin, with or without stock. Each bin is kept as
   [bin, storage type, handling units, flags, day of last movement, day of first putaway, weight used], where flags adds up
   1 for a bin SAP marks empty, 2 for a putaway block and 4 for a stock removal block. Days are -1 when SAP has no date. */
const BIN_COLS=["Storage Bin","Storage Type","No. of HUs","Empty Storage Bin"];
const binSheet=sheets=>sheets.find(x=>{const h=heads(x);return BIN_COLS.every(n=>h.includes(n))&&!h.includes("Product")});
function parseBins(sheets,name){
  const a=binSheet(sheets);if(!a)throw new Error("This file is missing these columns: "+BIN_COLS.filter(n=>!heads(sheets[0]||[]).includes(n)).join(", ")+". Load the SAP storage bin export.");
  const h=heads(a),c=n=>h.indexOf(n),v=(r,n)=>c(n)<0?"":r[c(n)],g=(r,n)=>String(v(r,n)??"").trim(),X=(r,n)=>g(r,n).toUpperCase()==="X";
  const bins=[],seen=new Set();let empty=0,hus=0,blocked=0;
  for(let i=1;i<a.length;i++){const r=a[i],b=g(r,"Storage Bin");if(!b||seen.has(b))continue;seen.add(b);
    const n=Math.max(0,Math.round(+v(r,"No. of HUs")||0)),e=X(r,"Empty Storage Bin"),pb=X(r,"Putaway Block"),rb=X(r,"Stock Removal Block");
    if(e)empty++;hus+=n;if(pb||rb)blocked++;
    bins.push([b.slice(0,24),g(r,"Storage Type").slice(0,8),n,(e?1:0)+(pb?2:0)+(rb?4:0),toDayNum(v(r,"Date of Last Movement")),toDayNum(v(r,"Date of First Putaway")),Math.round((+v(r,"Weight Used")||0)*100)/100])}
  if(!bins.length)throw new Error("No storage bins were found in this file.");
  return {file:fileName(name),n:bins.length,empty,hus,blocked,day:Math.floor(wallNow()/86400),bins}}
/* Each load replaces the one before: the export is a picture of the storage bins at one moment. */
async function saveBins(ctx,d){
  const {Fs,fs}=ctx,rows=JSON.stringify({v:1,day:d.day,bins:d.bins});if(rows.length>900000)throw new Error("too-big");
  await Fs.setDoc(Fs.doc(fs,"invview","bins"),{n:d.n,empty:d.empty,hus:d.hus,blocked:d.blocked,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
  return {n:d.n,empty:d.empty,hus:d.hus,blocked:d.blocked}}

/* ---------- Unit cost ----------
   Reads the cost file: one line per material, plant and storage location, with a Unit Cost. One cost is kept per part number. Where
   a part has more than one cost in the file (it is valued differently in different storage locations) the highest is kept, so value
   is not understated; a cost of zero is not a cost. Part numbers are kept without dashes, spaces or leading zeros, because the file
   writes SM17C31-585 where SAP EWM writes SM17C31585 (keep in step with norm in assets/cost.js). */
const COST_PN=["Material Number","Material","Product","Part Number"],COST_COL=["Unit Cost","Unit Price","Standard Price","Cost"];
const costNorm=p=>String(p==null?"":p).toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/^0+(?=.)/,"");
const costSheet=sheets=>sheets.find(x=>{const h=heads(x);return COST_PN.some(n=>h.includes(n))&&COST_COL.some(n=>h.includes(n))&&!h.includes("Storage Bin")&&!h.includes("Warehouse Task")});
function parseCost(sheets,name){
  const a=costSheet(sheets);if(!a)throw new Error("This file has no part number and unit cost columns. Load the cost file (Material Number, Unit Cost).");
  const h=heads(a),pc=h.indexOf(COST_PN.find(n=>h.includes(n))),cc=h.indexOf(COST_COL.find(n=>h.includes(n))),m=new Map(),all=new Set(),seen=new Map();let lines=0,multi=0;
  for(let i=1;i<a.length;i++){const k=costNorm(a[i][pc]);if(!k)continue;lines++;all.add(k);
    const v=typeof a[i][cc]==="number"?a[i][cc]:parseFloat(String(a[i][cc]).replace(/[$,\s]/g,""));if(!(v>0)||!isFinite(v))continue;
    const c=Math.round(v*10000)/10000,s=seen.get(k);if(!s)seen.set(k,new Set([c]));else s.add(c);
    if(!(m.get(k)>=c))m.set(k,c)}
  if(!lines)throw new Error("No part numbers were found in this file.");
  for(const s of seen.values())if(s.size>1)multi++;
  return {file:fileName(name),lines,parts:all.size,priced:m.size,zero:all.size-m.size,multi,c:m}}
/* A load adds to the saved costs: a part the file names gets the file's cost, a part it does not name keeps the cost it had. */
async function saveCost(ctx,d){
  const {Fs,fs}=ctx,ref=Fs.doc(fs,"cost","current"),c={};let added=0,changed=0;
  const old=await Fs.getDoc(ref);
  if(old.exists()){try{const j=JSON.parse(old.data().rows);if(j&&j.c)for(const k in j.c)if(typeof j.c[k]==="number"&&j.c[k]>0)c[k]=j.c[k]}catch(_){}}
  for(const [k,v] of d.c){if(!(k in c))added++;else if(c[k]!==v)changed++;c[k]=v}
  const rows=JSON.stringify({v:1,c}),n=Object.keys(c).length;if(rows.length>900000)throw new Error("too-big");
  await Fs.setDoc(ref,{n,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
  return {lines:d.lines,parts:d.parts,priced:d.priced,zero:d.zero,multi:d.multi,added,changed,total:n}}

/* ---------- Cycle counts ----------
   Reads the SAP physical inventory export: one line per count of a product in a storage bin. Status COUN is a count, RECO a count that
   was sent for recount (the later document replaces it) and ACTI an open document nobody has counted yet. An item is a storage bin,
   product and stock type; its result is its latest count, so a recount replaces the count before it. Each item is kept as
   [bin, product, description, stock type, book qty, counted qty, difference, times counted, count day, counter, 1 when a recount is still owed]. */
const COUNT_COLS=["Physical Inventory Document","Storage Bin","Product","Book Quantity","Counted Quantity","Physical Inventory Status"];
const countSheet=sheets=>sheets.find(x=>{const h=heads(x);return COUNT_COLS.every(n=>h.includes(n))});
function parseCounts(sheets,name){
  const a=countSheet(sheets);if(!a)throw new Error("This file is missing these columns: "+COUNT_COLS.filter(n=>!heads(sheets[0]||[]).includes(n)).join(", ")+". Load the SAP physical inventory export.");
  const h=heads(a),c=n=>h.indexOf(n),v=(r,n)=>c(n)<0?"":r[c(n)],g=(r,n)=>String(v(r,n)??"").trim(),r3=x=>Math.round((+x||0)*1000)/1000;
  const m=new Map(),per=new Map();let lines=0,open=0,minDay=Infinity,maxDay=-1;
  for(let i=1;i<a.length;i++){const r=a[i],b=g(r,"Storage Bin"),p=g(r,"Product");if(!b||!p)continue;lines++;
    const st=g(r,"Physical Inventory Status").toUpperCase();if(st==="ACTI"){open++;continue}
    const dt=toDayNum(v(r,"Count Date"));if(dt<0)continue;
    const x={doc:g(r,"Physical Inventory Document"),b,p,d:g(r,"Product Short Description").slice(0,60),sk:g(r,"Stock Type"),bk:r3(v(r,"Book Quantity")),ct:r3(v(r,"Counted Quantity")),
      st,ts:dt*86400+Math.max(0,toSec(v(r,"Count Time"))),dt,by:g(r,"Counter").slice(0,40),hu:g(r,"Higher-Level Handling Unit")||g(r,"Handling Unit")};
    x.df=c("Difference Quantity")>=0?r3(v(r,"Difference Quantity")):r3(x.ct-x.bk);x.k=b+"|"+p+"|"+x.sk;
    const dk=x.doc+"|"+x.k;per.set(dk,(per.get(dk)||0)+1);(m.get(x.k)||m.set(x.k,[]).get(x.k)).push(x)}
  if(!lines)throw new Error("No count lines were found in this file.");
  const items=[];
  for(const list of m.values()){
    /* an empty line with no handling unit next to a real line of the same item in the same document adds nothing */
    const L=list.filter(x=>!(per.get(x.doc+"|"+x.k)>1&&!x.hu&&!x.bk&&!x.ct)).sort((x,y)=>x.ts-y.ts);if(!L.length)continue;
    const l=L[L.length-1];if(l.dt<minDay)minDay=l.dt;if(l.dt>maxDay)maxDay=l.dt;
    items.push([l.b,l.p,l.d,l.sk,l.bk,l.ct,l.df,L.length,l.dt,l.by,l.st==="RECO"?1:0])}
  return {file:fileName(name),lines,open,items,minDay,maxDay}}
/* Each load replaces the one before: the export is the set of counts pulled for one period. */
async function saveCounts(ctx,d){
  const {Fs,fs}=ctx,rows=JSON.stringify({v:1,items:d.items});if(rows.length>900000)throw new Error("too-big");
  const ok=d.items.filter(x=>!x[6]).length;
  await Fs.setDoc(Fs.doc(fs,"ccount","current"),{n:d.items.length,ok,open:d.open,lines:d.lines,from:d.minDay,to:d.maxDay,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()});
  return {lines:d.lines,items:d.items.length,ok,open:d.open,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- Cycle count resolution ----------
   The same SAP physical inventory export, kept whole for the cycle count resolution tool, which follows every count, recount and
   deleted document. Per line: [document, bin, product index, stock type, counter index, book, counted, difference, status,
   time of the count in seconds or -1]. prods is [product, description] and counters the counter names those indexes point at. */
function parseCountLines(sheets,name){
  const a=countSheet(sheets);if(!a)throw new Error("This file is missing these columns: "+COUNT_COLS.filter(n=>!heads(sheets[0]||[]).includes(n)).join(", ")+". Load the SAP physical inventory export.");
  const h=heads(a),c=n=>h.indexOf(n),v=(r,n)=>c(n)<0?"":r[c(n)],g=(r,n)=>String(v(r,n)??"").trim(),num=(r,n)=>+v(r,n)||0;
  const prods=[],pi=new Map(),counters=[],ci=new Map(),lines=[],ix=(m,l,k,x)=>{let i=m.get(k);if(i==null){i=l.length;m.set(k,i);l.push(x)}return i};
  let counted=0,min=Infinity,max=-1,dup=0;const seen=new Set();
  for(let i=1;i<a.length;i++){const r=a[i],doc=g(r,"Physical Inventory Document");if(!doc)continue;
    /* a line repeated in every column is the same line twice, so it is kept once */
    const whole=r.map(x=>x instanceof Date?x.getTime():String(x??"").trim()).join("\u0001");if(seen.has(whole)){dup++;continue}seen.add(whole);
    const p=g(r,"Product"),ct=g(r,"Counter").slice(0,40),d=toDayNum(v(r,"Count Date"));
    if(d>=0&&ct){counted++;if(d<min)min=d;if(d>max)max=d}
    lines.push([+doc||doc,g(r,"Storage Bin").slice(0,24),ix(pi,prods,p,[p,g(r,"Product Short Description").slice(0,50)]),g(r,"Stock Type").slice(0,4),ix(ci,counters,ct,ct),
      num(r,"Book Quantity"),num(r,"Counted Quantity"),num(r,"Difference Quantity"),g(r,"Physical Inventory Status").toUpperCase().slice(0,6),d<0?-1:d*86400+Math.max(0,toSec(v(r,"Count Time")))])}
  if(!lines.length)throw new Error("No count lines were found in this file.");
  return {file:fileName(name),prods,counters,lines,counted,dup,minDay:counted?min:-1,maxDay:max}}
/* Every load is added to what is already saved, so the counts build up over the year and the same count is never kept twice.
   A count is known by its document, storage bin, product and stock type (one or more lines, one per handling unit). When a file
   brings a count that is already saved, the lines from the file take its place: unchanged lines stay as they were and a count
   whose status moved on in SAP (open to counted, counted to recount or deleted) is brought up to date. The saved lines are only
   kept over the file when they are further along, which happens when an older export is loaded after a newer one.
   old is what readCountLines returned or null, d what parseCountLines returned. Returns the merged {prods, counters, lines,
   loads} with the numbers for the message: added, updated, same and older in lines of the file. */
const CC_LOADS=60,ccRank=s=>!s||s==="ACTI"?0:s==="COUN"?1:2;
function mergeCountLines(old,d,load){
  const prods=[],pi=new Map(),counters=[],ci=new Map(),lines=[],ix=(m,l,k,x)=>{let i=m.get(k);if(i==null){i=l.length;m.set(k,i);l.push(x)}return i};
  const groups=src=>{const m=new Map();for(const l of src.lines){const k=l[0]+"|"+l[1]+"|"+((src.prods[l[2]]||[""])[0])+"|"+l[3];(m.get(k)||m.set(k,[]).get(k)).push(l)}return m};
  const put=(src,g)=>{for(const l of g){const p=src.prods[l[2]]||["",""],c=src.counters[l[4]]||"",x=l.slice();
    const i=ix(pi,prods,p[0],[p[0],p[1]]);if(p[1]&&src===d)prods[i][1]=p[1];x[2]=i;x[4]=ix(ci,counters,c,c);lines.push(x)}};
  const sig=(src,g)=>g.map(l=>[src.counters[l[4]]||"",l[5],l[6],l[7],l[8],l[9]].join("|")).sort().join("\n");
  const score=g=>{let t=-1,r=0;for(const l of g){if(l[9]>t)t=l[9];r+=ccRank(l[8])}return [t,r/g.length]};
  const N=groups(d);let added=0,updated=0,same=0,older=0;
  if(old){const O=groups(old);
    for(const [k,g] of O){const n=N.get(k);
      if(!n){put(old,g);continue}
      if(sig(old,g)===sig(d,n)){same+=n.length;put(d,n)}
      else{const a=score(g),b=score(n);
        if(a[0]>b[0]||(a[0]===b[0]&&a[1]>b[1])){older+=n.length;put(old,g)}else{updated+=n.length;put(d,n)}}
      N.delete(k)}}
  for(const g of N.values()){added+=g.length;put(d,g)}
  let counted=0,min=Infinity,max=-1;for(const l of lines)if(l[9]>=0&&counters[l[4]]){counted++;const day=Math.floor(l[9]/86400);if(day<min)min=day;if(day>max)max=day}
  const loads=((old&&old.loads)||[]).concat([Object.assign({file:d.file,lines:d.lines.length,added,updated,same,older},load||{})]).slice(-CC_LOADS);
  return {prods,counters,lines,loads,counted,minDay:counted?min:-1,maxDay:max,added,updated,same,older}}
/* The lines are gzipped and cut into pieces small enough for one document each:
   cchist/current says what is saved and which pieces (gen, n) hold it, cchist/{gen-i} is one piece. A load reads what is
   saved, adds the file to it (mergeCountLines), writes new pieces, points cchist/current at them, then removes the old ones.
   A year of counts is about 26,000 lines and fills one piece, so 8 pieces hold several years. */
const CC_PIECE=700000,CC_MAX=8;
async function gz(u8,T){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new T("gzip"))).arrayBuffer())}
async function saveCountLines(ctx,d){
  const {Fs,fs}=ctx,at=Date.now();let old=null,had=null;
  const o=await Fs.getDoc(Fs.doc(fs,"cchist","current"));old=o.exists()?o.data():null;
  /* never write over saved counts that could not be read: that would lose every load before this one */
  if(old&&old.gen){try{had=await readCountLines(ctx,old)}catch(x){if(x&&x.code==="resource-exhausted")throw x;throw new Error("old-unreadable")}
    if(!had.loads.length)had.loads=[{file:old.file||"",at:old.at||0,by:old.byName||"",lines:had.lines.length,added:had.lines.length,updated:0,same:0,older:0}]}
  const m=mergeCountLines(had,d,{at,by:ctx.byName||""});
  let u8=new TextEncoder().encode(JSON.stringify({v:2,prods:m.prods,counters:m.counters,lines:m.lines,loads:m.loads})),z=false;
  if(typeof CompressionStream!=="undefined"){u8=await gz(u8,CompressionStream);z=true}
  const n=Math.max(1,Math.ceil(u8.length/CC_PIECE));if(n>CC_MAX)throw new Error("too-big");
  const gen="g"+at.toString(36)+Math.random().toString(36).slice(2,6);
  for(let i=0;i<n;i++)await Fs.setDoc(Fs.doc(fs,"cchist",gen+"-"+i),{gen,i,by:ctx.uid,d:Fs.Bytes.fromUint8Array(u8.subarray(i*CC_PIECE,(i+1)*CC_PIECE))});
  await Fs.setDoc(Fs.doc(fs,"cchist","current"),{gen,n,z,sz:u8.length,lines:m.lines.length,counted:m.counted,from:m.minDay,to:m.maxDay,file:d.file,by:ctx.uid,byName:ctx.byName,at});
  if(old&&old.gen&&old.gen!==gen)for(let i=0;i<Math.min(+old.n||0,CC_MAX);i++)Fs.deleteDoc(Fs.doc(fs,"cchist",old.gen+"-"+i)).catch(()=>{});
  return {lines:d.lines.length,counted:d.counted,minDay:d.minDay,maxDay:d.maxDay,dup:d.dup||0,first:!had,added:m.added,updated:m.updated,same:m.same,older:m.older,
    total:m.lines.length,loads:m.loads.length,allMin:m.minDay,allMax:m.maxDay}}
/* Reads back what saveCountLines stored. meta is cchist/current. Returns {file, at, prods, counters, lines, loads}: file is the
   newest file and loads one entry per load that was added, oldest first. */
async function readCountLines(ctx,meta){
  const {Fs,fs}=ctx,n=Math.min(+meta.n||0,CC_MAX),docs=await Promise.all(Array.from({length:n},(_,i)=>Fs.getDoc(Fs.doc(fs,"cchist",meta.gen+"-"+i))));
  const parts=docs.map(x=>{if(!x.exists())throw new Error("missing-piece");return x.data().d.toUint8Array()});
  let u8=new Uint8Array(parts.reduce((t,x)=>t+x.length,0)),o=0;for(const x of parts){u8.set(x,o);o+=x.length}
  if(meta.z)u8=await gz(u8,DecompressionStream);
  const j=JSON.parse(new TextDecoder().decode(u8));return {file:meta.file||"",at:meta.at||0,prods:j.prods||[],counters:j.counters||[],lines:j.lines||[],loads:j.loads||[]}}

/* ---------- Task release times ----------
   When work is released (the task is created) and when it is confirmed, by functional area and hour. Nothing about a person is
   kept: only counts. reldays/{YYYY-MM-DD} is one document per confirmation date, replaced when a file brings that date again,
   the same way wtdays works. Its "rows" is JSON:
     a    one entry per functional area index (REL_AREAS), only areas with work that day:
            c  [24] tasks confirmed in each hour             u  [24] associates who confirmed at least one in the hour
            us [3] associates per shift (1st, 2nd, overnight) ud associates that day
            r  {days back: [24]} tasks released in each hour of the day that many days before this one
          and for the areas where work waits between release and confirm (REL_QUEUED):
            o  {days back: [24]} tasks open at the start of each hour (a task stops counting once it is a day old)
            l  {release hour: [tasks, confirmed in the same shift, confirmed on a later day, then REL_BINS+1 counts of the wait in
               half hours, the last one being everything longer]}
     all  {u, us, ud} the same associate counts across every area
     w    [[wave, first release, picks, last confirm, minutes waited in total, pickers]] the wave picks confirmed that day
   The functional area comes from the warehouse process type and which side of the task the line holds (relArea). */
const REL_AREAS=["Receiving","Putaway","Wave picking","Order picking","PS/PN picking","Manual stock removal","Internal moves","Quality moves","Cycle counts","Adjustments and other"];
const REL_QUEUED=[1,2,3,4],REL_BINS=24,REL_BACK=60;
const REL_OTHER={"9999":1,"3053":1,"3054":1,"4010":1,"4016":1};
/* 0 = 1st shift (6:00 to 14:59), 1 = 2nd shift (15:00 to 23:59), 2 = overnight (0:00 to 5:59) */
const relShift=h=>h<6?2:h<15?0:1;
function relArea(r){const pt=r[3],s=r[8],d=r[9];
  return pt==="3040"?(/GR-ZONE/i.test(s)?0:6):pt==="1010"?(d?1:-1):pt==="2105"?(s?2:-1):pt==="2101"?(s?3:-1):pt==="2201"?(s?4:-1)
    :pt==="2010"?5:pt==="3030"?6:pt==="3035"?7:REL_OTHER[pt]?9:-1}
function parseRelease(d){
  const z=()=>new Array(24).fill(0),byTask=new Map();
  for(const r of d.rows){if(r[12]!=="C"||r[17]<0||r[13]<0)continue;const a=relArea(r);if(a<0)continue;
    const k=r[11]||("#"+byTask.size),o=byTask.get(k);if(!o||r[17]>o.cf)byTask.set(k,{a,cr:r[13],cf:r[17],u:r[1],w:r[19]})}
  const days=new Map(),day=n=>{let o=days.get(n);if(!o){o={a:{},users:new Map(),waves:new Map(),n:0};days.set(n,o)}return o};
  const area=(o,a)=>o.a[a]||(o.a[a]={c:z(),r:{},o:{},l:{},users:new Map()});
  let n=0,minDay=Infinity,maxDay=-1;
  for(const t of byTask.values()){
    const cd=Math.floor(t.cf/86400),ch=Math.floor(t.cf%86400/3600),rd=Math.floor(t.cr/86400),rh=Math.floor(t.cr%86400/3600),o=day(cd),A=area(o,t.a),back=cd-rd;
    n++;o.n++;if(cd<minDay)minDay=cd;if(cd>maxDay)maxDay=cd;
    A.c[ch]++;
    for(const m of [A.users,o.users]){let s=m.get(t.u);if(!s){s=new Set();m.set(t.u,s)}s.add(ch)}
    if(back>=0&&back<=REL_BACK)(A.r[back]||(A.r[back]=z()))[rh]++;
    if(!REL_QUEUED.includes(t.a)||t.cf<t.cr)continue;
    const end=Math.min(t.cf,t.cr+86400);
    for(let x=Math.ceil(t.cr/3600)*3600;x<end;x+=3600){const b=cd-Math.floor(x/86400);(A.o[b]||(A.o[b]=z()))[Math.floor(x%86400/3600)]++}
    const L=A.l[rh]||(A.l[rh]=new Array(3+REL_BINS+1).fill(0));L[0]++;if(back===0&&relShift(rh)===relShift(ch))L[1]++;if(back>0)L[2]++;
    L[3+Math.min(REL_BINS,Math.floor((t.cf-t.cr)/1800))]++;
    if(t.a===2&&t.w){let w=o.waves.get(t.w);if(!w){w=[t.w,t.cr,0,t.cf,0,new Set()];o.waves.set(t.w,w)}
      if(t.cr<w[1])w[1]=t.cr;w[2]++;if(t.cf>w[3])w[3]=t.cf;w[4]+=Math.round((t.cf-t.cr)/60);w[5].add(t.u)}}
  const people=m=>{const u=z(),sh=[new Set(),new Set(),new Set()];for(const [name,hs] of m)for(const h of hs){u[h]++;sh[relShift(h)].add(name)}return {u,us:sh.map(x=>x.size),ud:m.size}};
  const out=[];
  for(const [dn,o] of days){const a={};
    for(const k in o.a){const A=o.a[k];a[k]=Object.assign({c:A.c,r:A.r},people(A.users),REL_QUEUED.includes(+k)?{o:A.o,l:A.l}:{})}
    out.push({day:dn,n:o.n,rows:{a,all:people(o.users),w:[...o.waves.values()].map(w=>[w[0],w[1],w[2],w[3],w[4],w[5].size])}})}
  out.sort((x,y)=>x.day-y.day);
  return {file:d.file,days:out,n,minDay:n?minDay:-1,maxDay}}
async function saveRelease(ctx,d,say){
  const {Fs,fs}=ctx,docs=d.days.map(x=>{const rows=JSON.stringify(x.rows);if(rows.length>900000)throw new Error("too-big");
    return {date:iso(x.day),n:x.n,rows,file:d.file,by:ctx.uid,byName:ctx.byName,at:Date.now()}});
  for(let i=0;i<docs.length;i+=8){await Promise.all(docs.slice(i,i+8).map(x=>Fs.setDoc(Fs.doc(fs,"reldays",x.date),x)));if(docs.length>8&&say)say("Saving release times, day "+Math.min(docs.length,i+8)+" of "+docs.length+"…")}
  return {n:d.n,days:docs.length,minDay:d.minDay,maxDay:d.maxDay}}

/* ---------- one load for every tool ----------
   ctx: {Fs, fs, uid, byName}. buf: the file as a Uint8Array. say: called with short progress text.
   Throws when the file is neither export. For the warehouse task export returns
     {file, tasks, diffs, putaways, picks}  each one the saved result, {skipped:"why"} or {error:"what went wrong"}.
   For the stock export returns the same shape with every task tool skipped, plus {stock}: the saved result or {error}.
   For the physical inventory export the same again, with {counts} in place of {stock} plus {history}: every line kept for the
   cycle count resolution tool. For the storage bin export it carries {bins}.
   The stock export also carries {view}: the saved stock lines for the inventory view, or {error}. */
function failText(e,what){
  if(e&&e.code==="resource-exhausted")return "The file could not be saved. The tools’ database has reached its free usage limit, so it is refusing reads and saves until the limit resets (the daily limits reset at midnight Pacific time). Your connection is fine. Tell the tool owner.";
  if(e&&e.message==="too-big")return what==="tasks"?"One day in this file has too many task lines to save. Split the export into smaller date ranges and load them one at a time."
    :what==="putaways"?"One day in this file has too many putaways to save. Tell the tool owner."
    :what==="picks"?"One day in this file has too many picks to save. Tell the tool owner."
    :what==="moves"?"One day in this file has too many bin to bin moves to save. Tell the tool owner."
    :what==="stock"?"This export has too many handling units to save in one piece. Tell the tool owner."
    :what==="inbound"?"One day in this file has too many inbound lines to save. Tell the tool owner."
    :what==="release"?"One day in this file has too much work to save for the task release times. Tell the tool owner."
    :what==="pickview"?"The picks could not be saved for the inventory view."
    :what==="view"?"This export has too many stock lines to save for the inventory view. Tell the tool owner."
    :what==="bins"?"This export has too many storage bins to save in one piece. Tell the tool owner."
    :what==="counts"?"This export has too many counts to save in one piece for the dashboard. Load a shorter date range."
    :what==="cost"?"This cost file has too many part numbers to save in one piece. Tell the tool owner."
    :what==="history"?"The saved cycle counts are full, so this file could not be added to them. Tell the tool owner."
    :"One day in this file has too many differences to save. Tell the tool owner.";
  if(e&&e.message==="old-unreadable")return "The counts already saved could not be read, so this file was not added to them and nothing was changed. Check the connection and load it again.";
  if(what==="cost"&&e&&e.code==="permission-denied")return "The cost file could not be saved because Firebase refused it. Either your user group does not have edit on Inventory cost (an admin sets it on the Access page), or the latest security rules have not been published yet.";
  return "The file could not be saved"+(e&&e.code==="permission-denied"?" because Firebase refused it. Either your account is not a supervisor or admin, or the latest security rules have not been published yet.":". Check the connection and load it again.")}
async function loadAll(ctx,buf,name,say){
  say=say||(()=>{});const sheets=readSheets(buf);
  if(costSheet(sheets)){const s=parseCost(sheets,name),why="This file is the cost file, so it was read for unit cost only. Load the SAP warehouse task export to update this tool.";
    const o={file:s.file,cost:null,tasks:{skipped:why,dates:[],dup:{same:0,legs:0}},diffs:{skipped:why},putaways:{skipped:why},picks:{skipped:why}};
    say("Saving the cost of "+nf(s.priced)+" part numbers…");try{o.cost=await saveCost(ctx,s)}catch(e){o.cost={error:failText(e,"cost")}}
    return o}
  if(stockSheet(sheets)){const s=parseStock(sheets,name),why="This file is the SAP stock export, so it was read for HU consolidation only. Load the SAP warehouse task export to update this tool.";
    const o={file:s.file,stock:null,tasks:{skipped:why,dates:[],dup:{same:0,legs:0}},diffs:{skipped:why},putaways:{skipped:why},picks:{skipped:why}};
    say("Saving "+nf(s.skus.length)+" SKUs…");try{o.stock=await saveStock(ctx,s)}catch(e){o.stock={error:failText(e,"stock")}}
    say("Saving "+nf(s.lines)+" stock lines…");try{o.view=await saveStockView(ctx,s)}catch(e){o.view={error:failText(e,"view")}}
    return o}
  if(binSheet(sheets)){const s=parseBins(sheets,name),why="This file is the SAP storage bin export, so it was read for the inventory view only. Load the SAP warehouse task export to update this tool.";
    const o={file:s.file,bins:null,tasks:{skipped:why,dates:[],dup:{same:0,legs:0}},diffs:{skipped:why},putaways:{skipped:why},picks:{skipped:why}};
    say("Saving "+nf(s.n)+" storage bins…");try{o.bins=await saveBins(ctx,s)}catch(e){o.bins={error:failText(e,"bins")}}
    return o}
  if(countSheet(sheets)){const s=parseCounts(sheets,name),why="This file is the SAP physical inventory export, so it was read for cycle counts only. Load the SAP warehouse task export to update this tool.";
    const o={file:s.file,counts:null,tasks:{skipped:why,dates:[],dup:{same:0,legs:0}},diffs:{skipped:why},putaways:{skipped:why},picks:{skipped:why}};
    say("Saving "+nf(s.items.length)+" counts…");try{o.counts=await saveCounts(ctx,s)}catch(e){o.counts={error:failText(e,"counts")}}
    try{const hd=parseCountLines(sheets,name);say("Saving "+nf(hd.lines.length)+" count lines…");o.history=await saveCountLines(ctx,hd)}catch(e){o.history={error:failText(e,"history")}}
    return o}
  const d=parseTasks(sheets,name),out={file:d.file,tasks:null,diffs:null,putaways:null,picks:null};let x=null;
  try{x=parseDiffs(sheets,name)}catch(_){out.diffs={skipped:"This layout of the export has no difference quantity column, so no differences were read from it."}}
  say("Saving "+nf(d.rows.length)+" task lines…");
  try{out.tasks=await saveTasks(ctx,d,say)}catch(e){out.tasks={error:failText(e,"tasks")}}
  if(x){
    if(!x.rows.length)out.diffs={lines:x.lines,found:0,added:0,days:0,minDay:x.minDay,maxDay:x.maxDay};
    else{say("Saving "+nf(x.rows.length)+" differences…");try{out.diffs=await saveDiffs(ctx,x,say)}catch(e){out.diffs={error:failText(e,"diffs")}}}}
  let ib=null;try{ib=parseInbound(sheets,name)}catch(_){ib=null}
  const pw=parsePutaways(d);
  /* each putaway carries the inbound delivery its pallet was received on, when the receipt is in this file */
  if(ib&&ib.rows.length){try{const by=inboundByHu(ib);for(const r of pw.rows){const dl=r.hu&&by.get(r.hu);if(dl)r.dl=dl}}catch(_){}}
  if(!pw.rows.length)out.putaways={found:0,added:0,days:0};
  else{say("Saving "+nf(pw.rows.length)+" putaways…");try{out.putaways=await savePutaways(ctx,pw,say)}catch(e){out.putaways={error:failText(e,"putaways")}}}
  const pk=parsePicks(d);
  if(!pk.rows.length)out.picks={found:0,added:0,days:0};
  else{say("Saving "+nf(pk.rows.length)+" picks…");try{out.picks=await savePicks(ctx,pk,say)}catch(e){out.picks={error:failText(e,"picks")}}}
  const mo=parseMoves(d);
  if(!mo.rows.length)out.moves={found:0,added:0,days:0};
  else{say("Saving "+nf(mo.rows.length)+" bin to bin moves…");try{out.moves=await saveMoves(ctx,mo,say)}catch(e){out.moves={error:failText(e,"moves")}}}
  const rl=parseRelease(d);
  if(!rl.n)out.release={n:0,days:0};
  else{say("Saving release times…");try{out.release=await saveRelease(ctx,rl,say)}catch(e){out.release={error:failText(e,"release")}}}
  if(ib){if(!ib.rows.length)out.inbound={receipts:0,pallets:0,days:0,hasHU:ib.hasHU};
    else{say("Saving "+nf(ib.receipts)+" inbound receipts…");try{out.inbound=await saveInbound(ctx,ib,say)}catch(e){out.inbound={error:failText(e,"inbound")}}}}
  const pv=parsePickView(d);
  if(pv.maxDay>=0){say("Saving picks by location…");try{out.pickview=await savePickView(ctx,pv)}catch(e){out.pickview={error:failText(e,"pickview")}}}
  return out}
const historyText=h=>{const ln=n=>nf(n)+(n===1?" line":" lines"),was=n=>n===1?" was":" were";
  return "Read "+ln(h.lines)+" from this file, "+nf(h.counted)+" counted"+(h.counted?", from "+mdyDay(h.minDay)+" to "+mdyDay(h.maxDay):"")+"."
    +(h.dup?" "+ln(h.dup)+was(h.dup)+" in the file twice and "+(h.dup===1?"was":"were")+" kept once.":"")
    +(h.first?" These are the first counts saved.":(h.added?" "+ln(h.added)+was(h.added)+" new and "+(h.added===1?"was":"were")+" added.":" None of them were new.")
      +(h.updated?" "+ln(h.updated)+was(h.updated)+" already saved and "+(h.updated===1?"was":"were")+" brought up to date.":"")
      +(h.same?" "+ln(h.same)+was(h.same)+" already saved and "+(h.same===1?"was":"were")+" not added again.":"")
      +(h.older?" "+ln(h.older)+was(h.older)+" older than what is saved and "+(h.older===1?"was":"were")+" left out.":"")
      +" The tool now holds "+ln(h.total)+(h.allMin>=0?", counts from "+mdyDay(h.allMin)+" to "+mdyDay(h.allMax):"")+".")};
/* What happened, in words, one entry per tool: [{tool, ok, text}]. */
function describe(r){
  const out=[],t=r.tasks,x=r.diffs,w=r.putaways,k=r.picks,s=r.stock;
  const co=r.cost;
  if(co)return [co.error?{tool:"Inventory cost",ok:false,text:co.error}
    :{tool:"Inventory cost",ok:true,text:"Read "+nf(co.lines)+" lines for "+nf(co.parts)+" part numbers, "+nf(co.priced)+" with a unit cost"+(co.zero?" and "+nf(co.zero)+" with a cost of zero, which "+(co.zero===1?"is":"are")+" left without a cost":"")+"."
      +(co.multi?" "+nf(co.multi)+(co.multi===1?" part number has":" part numbers have")+" more than one cost in the file; the highest is kept.":"")
      +" "+nf(co.added)+" new, "+nf(co.changed)+" changed. Every inventory tool now has a cost for "+nf(co.total)+" part numbers."}];
  if(s){const vw=r.view;return [s.error?{tool:"HU consolidation",ok:false,text:s.error}
    :{tool:"HU consolidation",ok:true,text:"Read "+nf(s.bins)+" locations with stock and "+nf(s.hus)+" handling units. "+(s.found?nf(s.found)+(s.found===1?" SKU":" SKUs")+" can go onto fewer handling units, which would free "+nf(s.free)+(s.free===1?" handling unit.":" handling units."):"No SKU can go onto fewer handling units.")}]
    .concat(vw?[vw.error?{tool:"Inventory view",ok:false,text:vw.error}:{tool:"Inventory view",ok:true,text:"Saved "+nf(vw.lines)+" stock lines, so the view shows what is in each location."}]:[])}
  const bn=r.bins;
  if(bn)return [bn.error?{tool:"Inventory view",ok:false,text:bn.error}
    :{tool:"Inventory view",ok:true,text:"Read "+nf(bn.n)+" storage bins: "+nf(bn.n-bn.empty)+" with stock, "+nf(bn.empty)+" empty and "+nf(bn.blocked)+" blocked, holding "+nf(bn.hus)+" handling units."}];
  const cc=r.counts;
  if(cc)return [cc.error?{tool:"Cycle counts",ok:false,text:cc.error}
    :{tool:"Cycle counts",ok:true,text:"Read "+nf(cc.lines)+" count lines: "+nf(cc.items)+(cc.items===1?" item":" items")+" counted, "+nf(cc.ok)+" with no variance"+(cc.items?" ("+(cc.ok/cc.items*100).toFixed(1)+"%)":"")+", and "+nf(cc.open)+" open count "+(cc.open===1?"document":"documents")+" not counted yet."}]
    .concat(r.history?[r.history.error?{tool:"Cycle count resolution",ok:false,text:r.history.error}:{tool:"Cycle count resolution",ok:true,text:historyText(r.history)}]:[]);
  if(t.error)out.push({tool:"Warehouse transactions",ok:false,text:t.error});
  else{const dup=t.dup.same+t.dup.legs;
    out.push({tool:"Warehouse transactions",ok:true,text:(t.dates.length?"Loaded "+(t.dates.length===1?mdy(t.dates[0]):t.dates.length+" days, "+mdy(t.dates[0])+" to "+mdy(t.dates[t.dates.length-1]))
        +(t.openSaved?", with "+nf(t.open)+" open tasks.":". Open tasks were left as they are because a newer export is already loaded.")
      :"This file has no confirmed task lines."+(t.openSaved?" Open tasks were updated ("+nf(t.open)+").":""))
      +(dup?" "+nf(dup)+" duplicate "+(dup===1?"line was":"lines were")+" removed ("+nf(t.dup.same)+" repeated, "+nf(t.dup.legs)+" second lines of a two-line task).":"")
      +(t.hu?" "+nf(t.huLines)+" of "+nf(t.lines)+" task lines name a handling unit, which every tool now shows.":t.lines?" This file has no handling unit column, so no handling units were read from it. Lines already saved keep the handling unit they have.":"")})}
  if(x.error)out.push({tool:"Inventory differences",ok:false,text:x.error});
  else if(x.skipped)out.push({tool:"Inventory differences",ok:true,skipped:true,text:x.skipped});
  else out.push({tool:"Inventory differences",ok:true,text:x.found?"Found "+nf(x.found)+" task "+(x.found===1?"line":"lines")+" with a difference. "+(x.added?nf(x.added)+(x.added===1?" is":" are")+" new to the list.":"All of them were already on the list.")
      :"None of the "+nf(x.lines)+" task lines has a difference, so nothing was added."});
  if(w){if(w.error)out.push({tool:"Putaway audit",ok:false,text:w.error});
    else out.push({tool:"Putaway audit",ok:true,text:w.found?"Found "+nf(w.found)+" "+(w.found===1?"putaway":"putaways")+" out of the GR-ZONE. "+(w.added?nf(w.added)+(w.added===1?" is":" are")+" new to the list.":"All of them were already on the list.")
      :"This file has no confirmed putaways out of the GR-ZONE, so nothing was added."})}
  if(k){if(k.error)out.push({tool:"Picking audit",ok:false,text:k.error});
    else out.push({tool:"Picking audit",ok:true,text:k.found?"Found "+nf(k.found)+" "+(k.found===1?"pick":"picks")+" out of storage bins. "+(k.added?nf(k.added)+(k.added===1?" is":" are")+" new to the list.":"All of them were already on the list.")
      :"This file has no confirmed picks out of a storage bin, so nothing was added."})}
  const mo=r.moves;
  if(mo){if(mo.error)out.push({tool:"Bin to bin move audit",ok:false,text:mo.error});
    else out.push({tool:"Bin to bin move audit",ok:true,text:mo.found?"Found "+nf(mo.found)+" bin to bin "+(mo.found===1?"move":"moves")+". "+(mo.added?nf(mo.added)+(mo.added===1?" is":" are")+" new to the list.":"All of them were already on the list.")
      :"This file has no confirmed moves from one bin to another, so nothing was added."})}
  const rl=r.release;
  if(rl)out.push(rl.error?{tool:"Task release times",ok:false,text:rl.error}:{tool:"Task release times",ok:true,text:rl.n?"Read the release and confirm time of "+nf(rl.n)+" tasks confirmed on "+(rl.days===1?mdyDay(rl.maxDay):nf(rl.days)+" days, "+mdyDay(rl.minDay)+" to "+mdyDay(rl.maxDay))+".":"This file has no confirmed tasks for the functional areas, so nothing was added."});
  const ib=r.inbound;
  if(ib)out.push(ib.error?{tool:"Inbound flow",ok:false,text:ib.error}:{tool:"Inbound flow",ok:true,text:ib.receipts||ib.pallets?"Read "+nf(ib.receipts)+(ib.receipts===1?" receipt":" receipts")+" into the GR-ZONE and the putaway tasks of "+nf(ib.pallets)+(ib.pallets===1?" pallet":" pallets")+", "+mdy(ib.minDay)+(ib.maxDay!==ib.minDay?" to "+mdy(ib.maxDay):"")+"."+(ib.hasHU?"":" This file has no handling unit column, so pallets cannot be tied to their receipt.")
    :"This file has no receipts into the GR-ZONE and no putaway tasks, so nothing was added."});
  const v=r.pickview;
  if(v)out.push(v.error?{tool:"Inventory view",ok:false,text:v.error}:{tool:"Inventory view",ok:true,text:"Counted "+nf(v.picks)+" picks from "+nf(v.bins)+" locations for the pick heat map, "+mdyDay(v.minDay)+" to "+mdyDay(v.maxDay)+"."});
  return out}
const summary=r=>describe(r).map(x=>x.tool+": "+x.text).join(" ");

window.SapExport={inbound:INB,parseInbound,parseCost,loadAll,describe,summary,typ,readSheets,parseTasks,parseDiffs,parsePutaways,parsePicks,parseMoves,parseStock,planSku,fullQty,parseCounts,parseBins,mdyDay,parseCountLines,mergeCountLines,readCountLines,parsePickView,parseRelease,relArea,relShift,REL_AREAS,REL_QUEUED,REL_BINS};
})();
