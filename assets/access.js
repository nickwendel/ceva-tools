/* CEVA tools — shared access by user group.

   Every account (roles/{uid}) is placed in one user group. A group (groups/{id}) sets a level for
   each tool: none, view, edit or full. The built-in Admin group has full access to everything and
   is the only group that can change people and groups.

     view  see the tool
     edit  also change things in it
     full  also delete, and change the tool's settings

   Loading a SAP export writes data for several tools at once, so it follows the level on the
   "data" entry (Data upload), not the level on each tool.

   Accounts that are not in a group yet keep working from their old role (viewer, user, supervisor,
   admin) until an admin places them in a group.

   A tool with `only` is closed to every group that is not listed there, whatever level is set: the overtime tracker because
   it holds pay data, the wall to wall count control because it is CEVA's own control book and not for the customer,
   posting change value because it names users against stock value.
   Admin always has them. Accounts with no group need the old admin role.

   "cost" (Inventory cost) is not a page. It sets who sees unit cost and value inside the inventory tools (see assets/cost.js).
   Accounts with no group see cost only with the old supervisor or admin role.

   Keep in step with firestore.rules, which enforces the same levels.

   A page calls CevaAccess.watch(Fs, fs, uid, toolKey, onSnap, onErr) where it used to listen to
   roles/{uid}. onSnap gets an object shaped like that document's snapshot, with `role` replaced by
   the role this person has in this tool (viewer, supervisor or admin; missing when the group has no
   access), plus level, canLoad, noAccess, isAdmin and groupName. */
(function(){
"use strict";
const TOOLS=[
  {key:"dock",name:"Receiving dock board",href:"dock-board/",view:"View the board",edit:"Update trucks and notices",full:"Update trucks and notices, change board settings"},
  {key:"inflow",name:"Inbound flow",href:"inbound-flow/",view:"View the loads, their pallets and putaway tasks",edit:"View, and enter the truck details on a load",full:"View, enter truck details, remove days"},
  {key:"inbound",name:"Non-conforming inbound",href:"nci-inbound/",view:"Read issues and the board",edit:"Raise and work issues, save the hold paperwork",full:"Work and delete issues, change settings"},
  {key:"dashboard",name:"Inventory operations dashboard",href:"dashboard/",view:"View the dashboard (each part also needs view on its tool)",edit:"View the dashboard",full:"View the dashboard, remove the cycle counts"},
  {key:"release",name:"Task release times",href:"release-times/",view:"View when work is released and confirmed, by area, hour and shift",edit:"View when work is released and confirmed, by area, hour and shift",full:"View, and remove days"},
  {key:"transactions",name:"Warehouse transactions",href:"transactions/",view:"View the dashboard",edit:"View the dashboard",full:"View the dashboard, remove days"},
  {key:"differences",name:"Inventory differences",href:"inventory-differences/",view:"View the differences",edit:"Work the differences",full:"Work differences, remove days, set thresholds"},
  {key:"putaway",name:"Putaway audit",href:"putaway-audit/",view:"View putaways and errors",edit:"Print sheets, enter audit results and close out",full:"Enter audit results, remove days and results"},
  {key:"picking",name:"Picking audit",href:"picking-audit/",view:"View picks and variances",edit:"Print sheets, enter audit results and close out",full:"Enter audit results, remove days and results"},
  {key:"moves",name:"Bin to bin move audit",href:"move-audit/",view:"View moves and errors",edit:"Print sheets, enter audit results and close out",full:"Enter audit results, remove days and results"},
  {key:"consolidation",name:"HU consolidation",href:"consolidation/",view:"View the SKUs to consolidate",edit:"Print sheets and set status",full:"Set status, remove the loaded data"},
  {key:"invview",name:"Inventory view",href:"inventory-view/",view:"View the locations, the map and the opportunities",edit:"View, export to Excel, record the empty bin check",full:"View, export, record the empty bin check, remove the loaded data"},
  {key:"cyclecount",name:"Cycle count resolution",href:"cycle-counts/",view:"View first pass accuracy, recounts and how variances end",edit:"View, export to Excel and build the customer workbook",full:"View, export, remove the loaded counts"},
  {key:"countreq",name:"Cycle count requests",href:"count-requests/",view:"Ask for counts and follow the requests from your own group",edit:"See, schedule, record and close every request",full:"Work every request, delete requests, set the reasons"},
  {key:"loccount",name:"Location count",href:"location-count/",view:"View the locations, what was found and the issues",edit:"Print count sheets, enter what was found, export to Excel",full:"Also remove every entry to start over"},
  {key:"w2w",name:"Wall to wall inventory",href:"wall-to-wall/",view:"View the control center, the sheets and the variances",edit:"Assign and print count sheets, enter counts and recounts",full:"Also set up a count, close, reopen and delete it"},
  {key:"labels",name:"Pallet and box labels",href:"labels/",view:"Load SAP exports and make the labels",edit:"Load SAP exports and make the labels",full:"Load SAP exports and make the labels"},
  {key:"picklabels",name:"Pick task labels",href:"pick-labels/",view:"Load the Pulls and task exports and print the labels",edit:"Load the Pulls and task exports and print the labels",full:"Load the Pulls and task exports and print the labels"},
  {key:"parts",name:"Part number lookup",href:"parts/",view:"Search the part numbers",edit:"Search, and load a new part number report",full:"Search, load and remove the part number report"},
  {key:"tracker",name:"Inventory action tracker",href:"action-tracker/",view:"View actions and export Excel",edit:"Add and update actions, import Excel",full:"Update, import, delete, set the site name"},
  {key:"training",name:"Training documents",href:"training-docs/",view:"Open and download documents",edit:"Add documents and upload new versions",full:"Add, update, archive, delete, set categories"},
  {key:"rewards",name:"Rewards board",href:"rewards/",view:"View the board",edit:"Log who took part in an activity",full:"Log and remove entries, set the activities, points and names"},
  {key:"overtime",name:"Overtime tracker",href:"overtime/",only:["ceva-white"],view:"View overtime hours by week and by employee",edit:"View, and load the weekly Kronos export",full:"View, load, remove weeks, set the billing rates"},
  {key:"w2wctl",name:"Wall to wall count control",href:"../CEVA_Opps/#/inventory/count-control",only:["ceva-white"],view:"View the count control book: progress, value, variances, reconciliation and the audit file",edit:"View, load the count documents and the other files, enter test counts and sign-offs",full:"Also load or replace the baseline and clear everything for a new count"},
  {key:"postchg",name:"Posting change value",href:"../CEVA_Opps/#/inventory/posting-changes",only:["ceva-white"],view:"View posting changes by user and value, the trends and the log",edit:"View, and load the posting change export and a cost file",full:"View, load, and remove the saved files"},
  {key:"cost",name:"Inventory cost",href:"data/",view:"See unit cost and value in the inventory tools",edit:"See cost, and load the cost file",full:"See cost, load and remove the cost file"},
  {key:"data",name:"Data upload",href:"data/",view:"See what is loaded",edit:"Load SAP exports for every tool",full:"Load SAP exports for every tool"}
];
/* The version of firestore.rules this site expects. The rules let an account read rulesver/{this value} and no other id there,
   so the System check page can tell whether the rules published in Firebase are the ones in the repository.
   Change it here and in firestore.rules (match /rulesver) in the same pull request, every time the rules change. */
const RULES_VERSION="r2026-12-31a";
const LEVELS=["none","view","edit","full"];
const LEVEL_LABEL={none:"No access",view:"View",edit:"Edit",full:"Full"};
const ADMIN="admin",ADMIN_NAME="Admin";
const ROLE_LABEL={viewer:"Viewer",user:"User",supervisor:"Supervisor",admin:"Admin"};
const all=l=>{const o={};TOOLS.forEach(t=>o[t.key]=l);return o};
/* Starting groups, written the first time an admin opens the Access page. Admins change them there. */
const DEFAULT_GROUPS=[
  {id:"lenovo",name:"Lenovo",order:1,tools:Object.assign(all("none"),{dock:"view",transactions:"view",countreq:"view"})},
  {id:"ceva-white",name:"CEVA White Collar",order:2,tools:all("edit")},
  {id:"ceva-blue",name:"CEVA Blue Collar",order:3,tools:Object.assign(all("none"),{dock:"view",consolidation:"view",countreq:"view",parts:"view",training:"view",rewards:"view"})}
];
/* Firebase answers resource-exhausted when the project is over its free quota. It is not a connection problem, so pages say so. */
const QUOTA="The tools’ database has reached its free usage limit, so it is refusing reads and saves until the limit resets (the daily limits reset at midnight Pacific time). Your connection is fine. Tell the tool owner.",isQuota=e=>!!e&&e.code==="resource-exhausted";
const NO_ACCESS="Your user group does not have access to this tool. Ask an admin if you need it.";

const onlyOf=key=>{const t=TOOLS.find(x=>x.key===key);return t&&t.only||null};
const closedTo=(key,groupId)=>{const o=onlyOf(key);return !!o&&groupId!==ADMIN&&!o.includes(groupId)};
function legacyLevel(d,key){
  const r=d.role;
  if(onlyOf(key))return r==="admin"?"full":"none";
  if(key==="training"&&d.company==="partner")return "none";
  if(key==="cost")return r==="admin"?"full":r==="supervisor"?"edit":"none";
  return r==="admin"?"full":r==="supervisor"?"edit":r==="user"?(key==="inbound"?"edit":"view"):r==="viewer"?"view":"none";
}
/* d: the roles document (or null). group: that person's groups document (or null). */
function levelOf(d,group,key){
  if(!d)return "none";
  if(d.group===ADMIN)return "full";
  if(d.group&&closedTo(key,d.group))return "none";
  if(d.group){const l=group&&group.tools&&group.tools[key];return LEVELS.includes(l)?l:"none"}
  return legacyLevel(d,key);
}
const hasAccount=d=>!!d&&(!!d.group||!!ROLE_LABEL[d.role]);
const isAdmin=d=>!!d&&(d.group===ADMIN||(!d.group&&d.role==="admin"));
const roleFor=l=>l==="full"?"admin":l==="edit"?"supervisor":l==="view"?"viewer":undefined;
const canDo=(l,need)=>LEVELS.indexOf(l)>=LEVELS.indexOf(need);
function groupLabel(d,group){
  if(!d)return "";
  if(d.group===ADMIN)return ADMIN_NAME;
  if(d.group)return group&&group.name?String(group.name).slice(0,40):"Unknown group";
  return ROLE_LABEL[d.role]?ROLE_LABEL[d.role]+" (no group yet)":"";
}

function watch(Fs,fs,uid,key,onSnap,onErr){
  let rSnap=null,gId="",gUn=null,gData=null,gReady=false,dead=false;
  const stopG=()=>{if(gUn){try{gUn()}catch(_){}}gUn=null;gData=null;gReady=false;gId=""};
  const emit=()=>{
    if(dead||!rSnap)return;
    const raw=rSnap.exists()?(rSnap.data()||{}):null;
    if(raw&&raw.group&&raw.group!==ADMIN&&!gReady)return; // wait for the group document
    const lvl=levelOf(raw,gData,key),dl=levelOf(raw,gData,"data");
    const d=raw?Object.assign({},raw,{role:roleFor(lvl),level:lvl,canLoad:canDo(dl,"edit"),canCost:canDo(levelOf(raw,gData,"cost"),"view"),noAccess:hasAccount(raw)&&lvl==="none",
      raw:raw,isAdmin:isAdmin(raw),groupName:groupLabel(raw,gData),group:raw.group||"",groupTools:gData&&gData.tools||null}):null;
    onSnap({exists:()=>!!raw,data:()=>d,metadata:rSnap.metadata||{fromCache:false}});
  };
  const rUn=Fs.onSnapshot(Fs.doc(fs,"roles",uid),{includeMetadataChanges:true},snap=>{
    rSnap=snap;
    const raw=snap.exists()?(snap.data()||{}):null,want=raw&&raw.group&&raw.group!==ADMIN?String(raw.group):"";
    if(want!==gId){
      stopG();gId=want;
      if(want)gUn=Fs.onSnapshot(Fs.doc(fs,"groups",want),g=>{gData=g.exists()?(g.data()||{}):null;gReady=true;emit()},()=>{gData=null;gReady=true;emit()});
    }
    emit();
  },e=>{if(!dead&&onErr)onErr(e)});
  return ()=>{dead=true;stopG();try{rUn()}catch(_){}};
}

/* The CEVA logo on every page that loads this file goes back to the tools page. The link is added here, not in each page, so a
   new tool gets it without doing anything. Printed sheets use the other logo file (ceva-logo.svg) and are left alone. */
const HOME=(()=>{try{return new URL("../",document.currentScript.src).href}catch(_){return "../"}})();
function linkLogos(){
  document.querySelectorAll('img[src*="ceva-logo-whitered"],#logoImg').forEach(img=>{
    if(img.closest("a"))return;
    const a=document.createElement("a");
    a.href=HOME;a.title="All tools";a.setAttribute("aria-label","CEVA Logistics, all tools");
    a.style.cssText="display:flex;align-items:center;height:100%;flex:none";
    img.parentNode.insertBefore(a,img);a.appendChild(img);
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",linkLogos);else linkLogos();

window.CevaAccess={RULES_VERSION,TOOLS,LEVELS,LEVEL_LABEL,ADMIN,ADMIN_NAME,ROLE_LABEL,DEFAULT_GROUPS,NO_ACCESS,QUOTA,isQuota,closedTo,levelOf,legacyLevel,hasAccount,isAdmin,roleFor,canDo,groupLabel,watch};
})();
