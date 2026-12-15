"use strict";
const el=id=>document.getElementById(id);
const providers={
  youtubetv:["YT TV","YouTube TV","https://tv.youtube.com/","#a12039","#fff3f4","#d03b53"],
  hulu:["HULU","Hulu + Live TV","https://www.hulu.com/live-tv","#137b4b","#ceffe9","#249966"],
  directv:["DIRECTV","DIRECTV","https://www.directv.com/","#14517a","#d0f2ff","#287da7"],
  nflplus:["NFL+","NFL+","https://www.nfl.com/plus/","#1e3c67","#c1e9ff","#375b8a"],
  fox:["FOX","FOX Sports","https://www.foxsports.com/live","#ecf1fa","#153c72","#ffffff"],
  paramount:["P+","Paramount+","https://www.paramountplus.com/shows/nfl-on-cbs/","#194a9f","#ecf4ff","#3670c4"],
  apple:["Apple TV","Apple TV","https://tv.apple.com/","#101218","#fff","#525967"],
  fubo:["Fubo","Fubo","https://www.fubo.tv/","#b53310","#fff","#f06740"],
  espn:["ESPN","ESPN","https://www.espn.com/watch/","#902435","#fff2f3","#b63b50"],
  peacock:["PEACOCK","Peacock","https://www.peacocktv.com/sports","#62368a","#f5eaff","#8556a7"],
  prime:["PRIME","Prime Video","https://www.primevideo.com/","#086f99","#baf3ff","#2188ad"]
};
// Fixed, fictional plays and stat lines keep the preview independent of live feeds.
const football=[
  [["QB","Eli Mason","21/30 · 242 YDS · 2 TD"],["RB","Cole Blake","16 CAR · 91 YDS"],["WR","Drew Wade","6 REC · 86 YDS · 1 TD"]],
  [["QB","Noah Hayes","19/26 · 221 YDS · 1 TD"],["RB","Jace West","19 CAR · 109 YDS · 1 TD"],["WR","Ty Ellis","5 REC · 73 YDS · 1 TD"]]
];
const soccer=[
  [["FW","Luca Reed","3 SH · 1 GOAL"],["MF","Nico Lane","1 AST · 44 PASSES"],["GK","Leon Cruz","3 SAVES"]],
  [["FW","Max Dean","4 SH · 1 GOAL"],["MF","Kai Parker","1 AST · 38 PASSES"],["GK","Leo Bell","2 SAVES"]]
];
function expand(id,open){
  el(id).hidden=!open;
  document.querySelectorAll('[aria-controls="'+id+'"]').forEach(btn=>{
    btn.setAttribute("aria-expanded",String(open));
  });
}
document.querySelectorAll(".demo [aria-controls]").forEach(btn=>btn.onclick=()=>{
  const id=btn.getAttribute("aria-controls");
  if(id!=="leaders")expand(id==="providers"?"stations":"providers",false);
  expand(id,el(id).hidden);
});
function select(){
  const hash=location.hash.slice(1).toLowerCase();
  if((hash==="coverage"||hash==="publisher")&&el("pill").textContent)return;
  const key=Object.hasOwn(providers,hash)?hash:"fox";
  const [pill,name,url,fill,ink,edge]=providers[key];
  const mls=key==="apple";

  el("pill").textContent=pill;
  el("pill").style.cssText="--fill:"+fill+";--ink:"+ink+";--edge:"+edge;
  el("watch").href=url;
  el("watch").setAttribute("aria-label","Visit "+name+" in a new tab");
  el("service").textContent=name;
  el("local").hidden=!["fox","paramount"].includes(key);
  el("kick").textContent=mls?"SAT 7:30 PM":({espn:"MON 5:15 PM",prime:"THU 5:15 PM",peacock:"SUN 5:20 PM",paramount:"SUN 1:05 PM"}[key]||"SUN 1:25 PM");

  const alternatives={
    apple:["fox"],prime:["nflplus"],espn:["youtubetv","hulu","directv","nflplus"],
    peacock:["youtubetv","hulu","directv","nflplus"],
    fubo:["fox","youtubetv","directv"],fox:["youtubetv","hulu","directv","nflplus"],
    paramount:["youtubetv","hulu","directv","nflplus"]
  };
  const options=alternatives[key]||["fox","fubo"];
  el("providers").innerHTML=options.filter(k=>k!==key).map(k=>{
    const [label,service,href]=providers[k];
    return `<a class="media-option" aria-label="Visit ${service} in a new tab" href="${href}" target="_blank" rel="noopener noreferrer"><span class="media-network-pill media-provider-${k}">${label}</span><small aria-hidden="true">↗</small></a>`;
  }).join("");
  el("station").textContent=mls?"950 AM":"710 AM";
  el("stations").innerHTML=`<div class="station">${el("station").textContent}<small>SEATTLE · AWAY RADIO</small></div><div class="station">${mls?"ESPN LA":"93.1 FM"}<small>LOS ANGELES · HOME RADIO</small></div>`;
  function side(id,abbr,title,record,colors){
    const icon=mls?'<span class="crest">'+abbr+'</span>':'<img alt="" src="'+ggHelmetUrl(...colors)+'">';
    el(id).innerHTML='<span>'+icon+'<small>'+record+'</small></span><span>'+title+'</span>';
  }
  side("away","SEA",mls?"Seattle":"Seahawks",mls?"8-4-3":"9-3",["#012444","#69bf29"]);
  side("home","LA",mls?"LAFC":"Rams",mls?"9-3-3":"8-4",["#013693","#fda403"]);

  el("a").textContent=mls?"1":"17";
  el("b").textContent=mls?"1":"20";
  el("clock").textContent=mls?"72′":"Q4 · 3:32";
  el("a").classList.toggle("ball",!mls);
  el("leaders").innerHTML=(mls?soccer:football).map((players,i)=>
    `<div role="group" aria-label="${i?"Los Angeles":"Seattle"}">${players.map(([pos,name,line])=>
      `<div class="player"><b>${pos}</b>${name}<small>${line}</small></div>`).join("")}</div>`).join("");
  ["leaders","providers","stations"].forEach(id=>expand(id,false));
}
addEventListener("hashchange",select);
select();
