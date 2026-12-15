/* Kitting station color codes, shared by the label tools (Pallet and box labels, Pick task labels).

   The kitting area has five delivery stations and each one has a color: one station, one color, the same for Compute,
   Storage and Utility. The parts list workbook says which station a part number is delivered to by the fill color of
   its "Assigned Color" cell. The code goes at the bottom of every label as a band with the words KITTING STATION 1 BLUE:
   black with white words on the Zebra, or filled with the station's color in the color version.

   The list is read in the browser and kept in one database document, kitzones/current: {d, n, file, at, by, byName},
   where d is JSON text {"PART NUMBER": station number}. One read per visit. Part numbers stay out of this public
   repository. */
(function(){
"use strict";
const STATIONS=[null,
  {n:1,color:"Blue",hex:"#1F6FD0",ink:"#fff",what:"Heatsinks, motherboards, memory, processors, LGA carriers and clips, DC-SCM"},
  {n:2,color:"Green",hex:"#11AB4B",ink:"#fff",what:"Cables"},
  {n:3,color:"Yellow",hex:"#FFD400",ink:"#000",what:"Latches, card pop, ECAT"},
  {n:4,color:"Red",hex:"#FF0000",ink:"#fff",what:"Mechanical assemblies, brackets, covers and dummies"},
  {n:5,color:"Orange",hex:"#E97132",ink:"#000",what:"Power supplies, power boards, riser cards, chassis and fans"}];
const key=p=>String(p==null?"":p).trim().toUpperCase();
let MAP=new Map(),COLOR=false;

/* The station a fill color stands for, by its hue. 0 when the cell has no fill, or a white, grey or other color. */
function stationOfRgb(rgb){
  const m=/([0-9a-f]{6})$/i.exec(String(rgb||""));if(!m)return 0;
  const v=parseInt(m[1],16),r=(v>>16)/255,g=(v>>8&255)/255,b=(v&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
  if(d<.12||l>.94||l<.06)return 0;
  if(d/(1-Math.abs(2*l-1))<.25)return 0;
  let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360;
  return h<12||h>=340?4:h<42?5:h<75?3:h<170?2:h<265?1:0;
}
const cellText=x=>x&&x.v!=null?String(x.v).trim():"";
/* True for the first row of the parts list: it has Product and Assigned Color headings. */
function isList(headings){const h=(headings||[]).map(x=>String(x==null?"":x).trim().toLowerCase());return h.includes("assigned color")&&h.includes("product")}
/* Reads the parts list. Returns null when the workbook is not one, else
   {map:{PN:station}, parts, none, mixed}: parts with a station, part numbers with no color, part numbers with two colors
   (the color on the most lines wins). A color name typed in the cell counts when the cell has no fill. */
function fromWorkbook(XLSX,buf){
  const wb=XLSX.read(buf,{type:"array",dense:true,cellStyles:true});
  for(const name of wb.SheetNames){
    const ws=wb.Sheets[name],D=ws&&(ws["!data"]||ws);if(!Array.isArray(D)||!D.length)continue;
    const h=(D[0]||[]).map(cellText);if(!isList(h))continue;
    const low=h.map(x=>x.toLowerCase()),iP=low.indexOf("product"),iC=low.indexOf("assigned color"),votes=new Map();
    for(let i=1;i<D.length;i++){const r=D[i];if(!r)continue;const p=key(cellText(r[iP]));if(!p)continue;
      const c=r[iC],f=c&&c.s&&c.s.patternType&&c.s.patternType!=="none"?c.s.fgColor:null;
      let st=f&&f.rgb?stationOfRgb(f.rgb):0;
      if(!st){const t=cellText(c).toLowerCase(),k=STATIONS.findIndex(s=>s&&(t===s.color.toLowerCase()||t==="station "+s.n||t===String(s.n)));if(k>0)st=k}
      let v=votes.get(p);if(!v){v=[0,0,0,0,0,0];votes.set(p,v)}v[st]++}
    const map={};let parts=0,none=0,mixed=0;
    for(const [p,v] of votes){let best=0,kinds=0;for(let s=1;s<=5;s++)if(v[s]){kinds++;if(!best||v[s]>v[best])best=s}
      if(best){map[p]=best;parts++;if(kinds>1)mixed++}else none++}
    return {map:map,parts:parts,none:none,mixed:mixed};
  }
  return null;
}
function set(map){MAP=new Map();for(const p in map||{}){const s=+map[p];if(s>=1&&s<=5)MAP.set(key(p),s)}}
const of=p=>STATIONS[MAP.get(key(p))||0]||null;
const text=s=>s?"KITTING STATION "+s.n+"  "+s.color.toUpperCase():"";
/* Adds the station to a label: a band with the station and color in words. Black with white words for the Zebra, or
   filled with the station's color when the color version is on (a color printer). o is the label's list of marks, in
   inches. Nothing is added when the part number has no station. */
function band(o,p,x,y,w,h,pt,short){
  const s=of(p);if(!s)return false;
  o.push(COLOR?{t:"r",x:x,y:y,w:w,h:h,f:s.hex}:{t:"r",x:x,y:y,w:w,h:h});
  o.push({t:"s",x:x+w/2,y:y+h/2+pt*.36/72,s:short?"STATION "+s.n+"  "+s.color.toUpperCase():text(s),pt:pt,b:true,c:COLOR&&s.ink==="#000"?0:1,a:"c",mw:w-.14});
  return true;
}
/* The station as a colored chip for the list on the screen. */
function chip(p){const s=of(p);return s?'<span class="pill" style="background:'+s.hex+";color:"+s.ink+';border-color:transparent;font-weight:700">Station '+s.n+" "+s.color+"</span>":""}

/* The saved list. read gives {state:"ok"|"none"|"quota"|"denied"|"err", meta}. */
const str=(v,n)=>typeof v==="string"?v.trim().slice(0,n||200):"";
async function read(Fs,fs){
  try{const snap=await Fs.getDoc(Fs.doc(fs,"kitzones","current"));if(!snap.exists())return {state:"none"};
    const d=snap.data()||{};set(JSON.parse(d.d||"{}"));
    return {state:"ok",meta:{n:MAP.size,file:str(d.file,120),at:+d.at||0,byName:str(d.byName,60)}}}
  catch(e){return {state:window.CevaAccess&&CevaAccess.isQuota(e)?"quota":e&&e.code==="permission-denied"?"denied":"err"}}
}
async function save(Fs,fs,user,name,map,file){
  const d=JSON.stringify(map);if(d.length>600000)throw new Error("too big");
  const meta={n:Object.keys(map).length,file:str(file,120),at:Date.now(),byName:str(name||user.email||"",60)};
  await Fs.setDoc(Fs.doc(fs,"kitzones","current"),{d:d,n:meta.n,file:meta.file,at:meta.at,by:user.uid,byName:meta.byName});
  return meta;
}
/* One line for the page that says where the station codes come from. st: {state, meta, local}. */
function note(st,canSave){
  const n=MAP.size.toLocaleString("en-US"),m=st&&st.meta,load=" Load the kitting parts list (the workbook with the Assigned Color column) with the other files";
  if(st&&st.local)return "<b>Kitting stations:</b> "+n+" part numbers from "+esc(st.local)+", used until this page is closed."+(st.state==="denied"?" The list could not be saved for everyone because your user group cannot change it, or the latest security rules have not been published.":"");
  if(!st||st.state==="wait")return "Reading the kitting station list…";
  if(st.state==="ok")return "<b>Kitting stations:</b> "+n+" part numbers"+(m&&m.file?" from "+esc(m.file):"")+(m&&m.at?", loaded "+new Date(m.at).toLocaleDateString("en-US"):"")+(m&&m.byName?" by "+esc(m.byName):"")+". The station and color print on every label of a part number in the list."+(canSave?" To update it, load a newer parts list here.":"");
  if(st.state==="none")return "<b>No kitting station list yet.</b>"+load+" and the labels will carry the station and color."+(canSave?" It is saved for everyone.":"");
  if(st.state==="quota")return "<b>The kitting station list could not be read.</b> The tools’ database has reached its free usage limit for now."+load+" to use it for this visit.";
  if(st.state==="denied")return "<b>The kitting station list could not be read.</b> The latest security rules may not have been published yet."+load+" to use it for this visit.";
  return "<b>The kitting station list could not be read.</b> Check the connection and reload the page, or"+load.replace(" Load"," load")+".";
}
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const legend=()=>STATIONS.slice(1).map(s=>'<span class="pill" style="background:'+s.hex+";color:"+s.ink+';border-color:transparent;font-weight:700">Station '+s.n+" "+s.color+"</span> "+esc(s.what)).join(" &nbsp; ");

window.KitZones={STATIONS:STATIONS,stationOfRgb:stationOfRgb,isList:isList,fromWorkbook:fromWorkbook,set:set,of:of,text:text,band:band,has:p=>!!of(p),setColor:v=>{COLOR=!!v},rgb:h=>[1,3,5].map(i=>parseInt(String(h).slice(i,i+2),16)),chip:chip,read:read,save:save,note:note,legend:legend,size:()=>MAP.size};
})();
