/* CEVA tools — unit cost per part number, shared by every inventory tool.

   The cost file (the customer's ABC classification report: Material Number, Unit Cost) is loaded once on the Data upload page, or
   by dropping it on any tool that loads SAP exports. assets/sap-export.js reads it and keeps one cost per part number in
   cost/current. Every inventory tool reads that one document through this file and shows unit cost and value (quantity x unit cost).

   Who sees cost is set by user group on the Access page, on the "Inventory cost" line: view shows cost, edit also loads the cost
   file. A group without it cannot read cost/current (firestore.rules), so its pages look as they did before cost was added.

   A page calls CevaCost.start(Fs, fs, d, redraw) from its access check (d is what CevaAccess.watch hands back) and then uses
     CevaCost.on            true once costs are loaded and this person may see them
     CevaCost.of(part)      unit cost, or null when the file has no cost for the part
     CevaCost.ext(part,qty) quantity x unit cost, or null
     CevaCost.money(v)      "$1,234.56" ("" for null), CevaCost.big(v) "$1.2M"
   Part numbers are matched without dashes, spaces or leading zeros, because the cost file writes SM17C31-585 where SAP EWM
   writes SM17C31585. */
(function(){
"use strict";
const norm=p=>String(p==null?"":p).toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/^0+(?=.)/,"");
let map=null,meta=null,un=null,started=false,cbs=[];
const fire=()=>cbs.forEach(f=>{try{f()}catch(_){}});
function read(snap){
  map=null;meta=null;
  if(snap&&snap.exists()){const x=snap.data()||{};try{const j=JSON.parse(x.rows);if(j&&j.c&&typeof j.c==="object"){map=new Map(Object.entries(j.c));meta={n:map.size,file:x.file||"",at:+x.at||0,byName:x.byName||""}}}catch(_){}}
  fire()}
function stop(){if(un){try{un()}catch(_){}}un=null;started=false;const had=!!map;map=null;meta=null;if(had)fire()}
function start(Fs,fs,d,cb){
  if(cb&&!cbs.includes(cb))cbs.push(cb);
  if(!d||!d.canCost){stop();return}
  if(started)return;started=true;
  un=Fs.onSnapshot(Fs.doc(fs,"cost","current"),read,()=>{map=null;meta=null;fire()})}
const of=p=>{if(!map)return null;const v=map.get(norm(p));return typeof v==="number"&&v>0?v:null};
const ext=(p,q)=>{const c=of(p);return c==null||q==null||q===""||!isFinite(+q)?null:Math.round(c*(+q)*100)/100};
const money=v=>v==null||v===""||!isFinite(+v)?"":(+v<0?"-":"")+"$"+Math.abs(+v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const big=v=>{if(v==null||!isFinite(+v))return "";const a=Math.abs(+v),s=+v<0?"-":"";
  return a>=1e9?s+"$"+(a/1e9).toFixed(2)+"B":a>=1e6?s+"$"+(a/1e6).toFixed(a>=1e8?0:1)+"M":a>=1e4?s+"$"+Math.round(a/1e3)+"K":s+"$"+a.toLocaleString("en-US",{maximumFractionDigits:0})};
/* Adds up quantity x cost over a list. get(x) returns [part, quantity]. Returns {v: value, n: lines with a cost, miss: lines without}. */
function sum(list,get){let v=0,n=0,miss=0;for(const x of list){const g=get(x),e=ext(g[0],g[1]);if(e==null)miss++;else{v+=e;n++}}return {v:Math.round(v*100)/100,n,miss}}
window.CevaCost={norm,start,stop,of,ext,money,big,sum,get on(){return !!map},get meta(){return meta},get version(){return meta?meta.at:0}};
})();
