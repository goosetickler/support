"use strict";
const el=id=>document.getElementById(id);
const providers={
  fox:["FOX","FOX Sports","https://www.foxsports.com/live","#ecf1fa","#153c72","#ffffff"],
  paramount:["P+","Paramount+","https://www.paramountplus.com/shows/nfl-on-cbs/","#194a9f","#ecf4ff","#3670c4"],
  apple:["Apple TV","Apple TV","https://tv.apple.com/","#101218","#fff","#525967"],
  fubo:["Fubo","Fubo","https://www.fubo.tv/","#b53310","#fff","#f06740"],
  espn:["ESPN","ESPN","https://www.espn.com/watch/","#902435","#fff2f3","#b63b50"],
  peacock:["PEACOCK","Peacock","https://www.peacocktv.com/sports","#62368a","#f5eaff","#8556a7"],
  prime:["PRIME","Prime Video","https://www.primevideo.com/","#086f99","#baf3ff","#2188ad"]
};
const football=[
 ["Q4 · 3:32",17,20,242,221,91,109,17,18,"Seattle picks up a first down."],
 ["Q4 · 3:08",17,20,260,221,91,109,18,18,"An 18-yard completion moves Seattle into the red zone."],
 ["Q4 · 2:41",17,20,260,221,99,109,18,18,"Seattle gains eight yards on the ground."],
 ["Q4 · 2:16",24,20,266,221,99,109,19,18,"Seattle scores on a six-yard pass and adds the extra point."],
 ["Q4 · 1:58",24,20,266,235,99,109,19,19,"Los Angeles answers with a 14-yard completion."]
];
const soccer=[
 ["72′",1,1,8,9,3,4,4,3,"Seattle wins possession at midfield."],
 ["73′",1,1,9,9,4,4,4,3,"Los Angeles saves a shot from the edge of the box."],
 ["74′",1,1,9,9,4,4,5,3,"Seattle earns a corner kick."],
 ["75′",2,1,10,9,5,4,5,3,"Seattle heads in the corner to take the lead."],
 ["76′",2,1,10,10,5,4,5,3,"Los Angeles fires wide."]
];
let mls=false,step=0,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
const dialog=document.querySelector(".demo dialog");
function draw(){
  const [time,a,b,x,y,m,n,u,v,play]=(mls?soccer:football)[step];
  el("clock").textContent=time;
  el("a").textContent=a;
  el("b").textContent=b;
  el("a").classList.toggle("ball",!mls&&step<3);
  el("heading").textContent="SEA "+a+" @ "+b+" LA · "+time;
  const labels=mls?["Shots","On target","Corners"]:["Passing yards","Rushing yards","First downs"];
  el("numbers").innerHTML=[[x,y],[m,n],[u,v]].map(([left,right],i)=>
    '<div class="line"><b>'+left+'</b><span>'+labels[i]+'</span><b>'+right+'</b></div>').join("")+
    '<p>'+play+'</p><div class="tools"><button class="toggle"></button><button class="advance">Next play →</button></div>';
  el("numbers").querySelector(".advance").onclick=()=>advance(true);
  el("numbers").querySelector(".toggle").onclick=toggle;
  syncPause();
}
function syncPause(){
  el("pause").textContent=paused?"Play":"Pause";
  dialog.querySelector(".toggle").textContent=el("pause").textContent;
}
function toggle(){paused=!paused;syncPause()}
function advance(manual=false){
  const focus=dialog.querySelector(".advance")===document.activeElement;
  if(manual)paused=true;
  step=(step+1)%football.length;
  draw();
  if(focus)dialog.querySelector(".advance").focus();
}
function panel(id){
  for(const name of ["stations","providers"]){
    el(name).hidden=name!==id;
    document.querySelectorAll('[aria-controls="'+name+'"]').forEach(btn=>btn.setAttribute("aria-expanded",String(name===id)));
  }
}
function select(){
  const hash=location.hash.slice(1).toLowerCase();
  if((hash==="coverage"||hash==="publisher")&&el("pill").textContent)return;
  const key=Object.hasOwn(providers,hash)?hash:"fox";
  const [pill,name,url,fill,ink,edge]=providers[key];
  mls=key==="apple";
  step=0;
  el("pill").textContent=pill;
  el("pill").style.cssText="--fill:"+fill+";--ink:"+ink+";--edge:"+edge;
  el("watch").href=url;
  el("watch").setAttribute("aria-label","Visit "+name+" in a new tab");
  el("service").textContent=name;
  el("local").hidden=!["fox","paramount"].includes(key);
  el("kick").textContent=mls?"SAT 7:30 PM":({espn:"MON 5:15 PM",prime:"THU 5:15 PM",peacock:"SUN 5:20 PM",paramount:"SUN 1:05 PM"}[key]||"SUN 1:25 PM");
  el("providers").innerHTML=Object.entries(providers).map(([k,p])=>'<a href="#'+k+'" '+(key===k?'aria-current="true"':'')+'>'+p[1]+'</a>').join("");
  el("station").textContent=mls?"950 AM":"710 AM";
  el("stations").innerHTML='<span>Seattle · '+el("station").textContent+'</span><span>Los Angeles · '+(mls?"ESPN LA":"93.1 FM")+'</span>';
  function side(id,abbr,title,record,colors){
    const icon=mls?'<span class="crest">'+abbr+'</span>':'<img alt="" src="'+ggHelmetUrl(...colors)+'">';
    el(id).innerHTML='<div>'+icon+'<small>'+record+'</small></div><span>'+title+'</span>';
  }
  side("away","SEA",mls?"Seattle":"Seahawks",mls?"8-4-3":"9-3",["#012444","#69bf29"]);
  side("home","LA",mls?"LAFC":"Rams",mls?"9-3-3":"8-4",["#013693","#fda403"]);
  panel(null);
  draw();
}
document.querySelectorAll(".demo [aria-controls]").forEach(btn=>btn.onclick=()=>{
  const id=btn.getAttribute("aria-controls");
  panel(el(id).hidden?id:null);
});
document.querySelectorAll(".demo [aria-haspopup]").forEach(btn=>btn.onclick=()=>dialog.showModal());
dialog.querySelector(".close").onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
el("pause").onclick=toggle;
el("next").onclick=()=>advance(true);
el("providers").onclick=()=>panel(null);
addEventListener("hashchange",select);
select();
setInterval(()=>{if(!paused&&!document.hidden)advance()},8500);
