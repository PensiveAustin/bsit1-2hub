const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,"0");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// D = the content. With Supabase connected it starts empty (or from cache) and is filled by loadRemote().
const D={ann:ANN,ev:EV,rem:REM,quiz:QUIZ_URL,cx:CANCEL,ch:CHANGES,sp:SUSPEND};
if(window.SB){D.ann=[];D.ev=[];D.rem=[];D.cx=[];D.ch=[];D.sp=[];D.quiz="";try{const c=JSON.parse(localStorage.getItem("bsit-cache")||"null");if(c)Object.assign(D,c)}catch(e){}D.quiz=D.quiz||QUIZ_URL}
const fmtT=t=>{if(!t)return"";const[h,m]=String(t).split(":").map(Number),ap=h>=12?"PM":"AM";return `${h%12||12}:${pad(m)} ${ap}`};
const fmtPosted=iso=>{try{return new Date(iso).toLocaleString("en-PH",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZone:"Asia/Manila"})}catch(e){return""}};
const rel=iso=>{const n=Math.round((new Date(iso+"T00:00")-new Date(todayISO()+"T00:00"))/864e5);return n<0?"":n==0?"Today":n==1?"Tomorrow":"in "+n+" days"};
const fmt=iso=>new Date(iso+"T00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric"});
const TC={Important:"",Class:"b",Event:"g"};
let store={};try{store=JSON.parse(localStorage.getItem("bsit-rem")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("bsit-rem",JSON.stringify(store))}catch(e){}};
const fmtSz=n=>n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round((n||0)/1024))+" KB";
const attHTML=l=>!l||!l.length?"":`<div class="atts">${l.filter(f=>/^https:\/\//.test(f.url)).map(f=>/^image\//.test(f.type)?`<button type="button" class="att-img" data-zoom aria-label="Enlarge image ${esc(f.name)}"><img src="${esc(f.url)}" alt="${esc(f.name)}" loading="lazy"></button>`:`<a class="att-file" href="${esc(f.url)}" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg><span>${esc(f.name)}</span><small>${fmtSz(f.size)}</small></a>`).join("")}</div>`;
const annHTML=a=>`<div class="it"><span class="tag ${TC[a.t]||""}">${esc(a.t)}</span> <span class="mut" style="font-size:14px">${fmt(a.d)}${a.tm?" · "+fmtT(a.tm):""}</span><h3>${esc(a.h)}</h3><p class="mut">${esc(a.b)}</p>${attHTML(a.at)}</div>`;
const KL={ev:"Activity",gc:"GCR Activity",dl:"GCR Activity",qz:"Quiz",ex:"Exam",pj:"Project"},KT={ev:"b",gc:"y",dl:"y",qz:"g",ex:"",pj:"p"},KP=["ex","qz","pj","gc","dl","ev"];
const ddOf=e=>e.dd||(e.k=="dl"?e.d:null),endOf=e=>{if(!e.d)return"9999-12-31";const x=ddOf(e);return x&&x>e.d?x:e.d};
const dtOf=e=>e.dt||(e.k=="dl"?e.tm:null),tmOf=e=>e.dd&&e.dd==e.d&&e.dt?e.dt:e.tm;
const EVS=()=>D.ev.slice().sort((a,b)=>{const x=a.d||"9999-12-31",y=b.d||"9999-12-31";return x<y?-1:x>y?1:0});
const eid=e=>e._k||(e.id?"e"+e.id:"e"+e.d+"|"+e.h);
const evHTML=e=>`<label class="cb"><input type="checkbox" data-id="${esc(eid(e))}" ${store[eid(e)]?"checked":""}><div><span class="tag ${KT[e.k]||""}">${KL[e.k]||"Activity"}</span> <span class="mut" style="font-size:14px">${e.d?(e.dd&&e.dd==e.d?"Due ":"")+fmt(e.d)+(tmOf(e)?" · "+fmtT(tmOf(e)):"")+(rel(e.d)?" · "+rel(e.d):""):"No date"}${ddOf(e)&&ddOf(e)!=e.d?" · due "+fmt(ddOf(e))+(e.dt?" "+fmtT(e.dt):""):""}</span><b style="display:block;margin-top:4px">${esc(e.h)}</b></div></label>`;
const remHTML=r=>`<label class="cb"><input type="checkbox" data-id="${esc(r.id)}" ${store[r.id]?"checked":""}><div><b>${esc(r.h)}</b>${r.s?`<p class="mut" style="font-size:14px">${esc(r.s)}</p>`:""}${(r.tm||r.pa)?`<p class="mut" style="font-size:13px">${[r.tm?"Due "+fmtT(r.tm):"",r.pa?"Posted "+fmtPosted(r.pa):""].filter(Boolean).join(" · ")}</p>`:""}</div></label>`;
const todayISO=()=>{const t=new Date();return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`};
function nextClass(){
 const now=new Date(),nm=now.getHours()*60+now.getMinutes(),all=mine();
 for(let k=0;k<14;k++){
  const dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k),iso=`${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}`;
  const list=all.filter(c=>c.day==dt.getDay()).map(c=>eff(iso,c)).filter(c=>!cxOf(iso,c)).sort((a,b)=>mins(a.s)-mins(b.s));
  const c=k?list[0]:list.find(c=>mins(c.e)>nm);
  if(c)return{iso,c,now:k==0&&mins(c.s)<=nm};
 }
 return null;
}
// ---- small motion helpers ----
const REDUCE=matchMedia("(prefers-reduced-motion:reduce)").matches;
const swapEl=sel=>{document.querySelectorAll(sel).forEach(el=>{el.classList.remove("swap");void el.offsetWidth;el.classList.add("swap");clearTimeout(el._sw);el._sw=setTimeout(()=>el.classList.remove("swap"),600)})};
const pkEl=sel=>{document.querySelectorAll(sel).forEach(el=>{el.classList.remove("pk");void el.offsetWidth;el.classList.add("pk");clearTimeout(el._pk);el._pk=setTimeout(()=>el.classList.remove("pk"),600)})};
// ---- rolling number (odometer) for the "To-do left" tile: same size as before, digits just scroll into place ----
let rollShown=null,rollTk=0;
const rollHTML=n=>String(n).split("").map(()=>`<span class="rd" aria-hidden="true"><span class="rc">${"0123456789".split("").map(d=>`<span>${d}</span>`).join("")}</span></span>`).join("");
function rollStart(){
 const b=$("#stats .roll");if(!b)return;
 const to=b.dataset.v,cols=[...b.querySelectorAll(".rc")],tk=++rollTk;
 const put=(v,anim)=>cols.forEach((c,i)=>{c.style.transition=anim?`transform ${(.85+i*.14).toFixed(2)}s cubic-bezier(.2,.8,.2,1)`:"none";c.style.transform=`translateY(${-(+v[i]||0)*10}%)`});
 if(REDUCE){put(to,false);rollShown=to;return}
 const from=rollShown==null?"0".repeat(to.length):String(rollShown).padStart(to.length,"0").slice(-to.length);
 put(from,false);
 Promise.resolve(window.introDone).then(()=>{if(tk!==rollTk)return;void b.offsetWidth;if(from!==to)put(to,true);rollShown=to});
}
function stats(){
 const t=todayISO(),nw=new Date(),hm=pad(nw.getHours())+":"+pad(nw.getMinutes()),gone=e=>{const x=ddOf(e),tm=dtOf(e);return !!(x&&x==endOf(e)&&x==t&&tm&&String(tm).slice(0,5)<hm)},open=e=>endOf(e)>=t&&!gone(e)&&!store[eid(e)],L=EVS(),dx=L.filter(e=>ddOf(e)&&ddOf(e)>=t&&!gone(e)&&!store[eid(e)]).sort((a,b)=>ddOf(a)<ddOf(b)?-1:1)[0],dl=dx&&{...dx,d:ddOf(dx),tm:dtOf(dx),_go:dx.d},ev=L.find(e=>["ev","qz","ex","pj"].includes(e.k)&&e.d>=t&&!store[eid(e)]),left=L.filter(open).length;
 const sub=e=>e?`${rel(e.d)} · ${fmt(e.d)}${e.tm?" · "+fmtT(e.tm):""}`:"";
 const tile=(c,l,h,s,go)=>`<a class="tile ${c}" href="#todo"${go?` data-goto="${go}"`:""}><span>${l}</span><b>${h}</b><i>${s}</i></a>`;
 const nx=nextClass(),nxT=nx?`<a class="tile v" href="#schedule"><span>${nx.now?"Class now":"Next class"} · Lab ${lab}</span><b>${esc(nx.c.h)}</b><i>${nx.now?"Until "+fmtT(nx.c.e):rel(nx.iso)+" · "+fmtT(nx.c.s)} · ${esc(nx.c.r)}</i></a>`:`<a class="tile v" href="#schedule"><span>Next class · Lab ${lab}</span><b>None soon</b><i>No classes coming up</i></a>`;
 $("#stats").innerHTML=nxT+tile("y","Next deadline",dl?esc(dl.h):"None yet",dl?sub(dl):"You're clear",dl&&dl._go)+tile("b","Coming up",ev?esc(ev.h):"None yet",ev?(KL[ev.k]||"Activity")+" · "+sub(ev):"Nothing planned",ev&&ev.d)+`<a class="tile g" href="#todo"><span>To-do left</span><b class="roll" data-v="${left}" aria-label="${left}">${rollHTML(left)}</b><i>${left?"Tick them off as you go":"All caught up!"}</i></a>`;
 rollStart();
}
function render(){
 stats();
 $("#h-ann").innerHTML=D.ann.slice(0,3).map(a=>annHTML(a).replace('<div class="it">','<div class="it" data-ann tabindex="0" role="button">')).join("")||'<p class="mut">No announcements yet.</p>';
 const up=EVS().filter(e=>endOf(e)>=todayISO()&&!store[eid(e)]&&!(ddOf(e)&&ddOf(e)==endOf(e)&&endOf(e)==todayISO()&&dtOf(e)&&String(dtOf(e)).slice(0,5)<(pad(new Date().getHours())+":"+pad(new Date().getMinutes())))).slice(0,4);$("#h-ev").innerHTML=up.length?up.map(evHTML).join(""):'<p class="mut">All caught up!</p>';
 $("#h-rem").innerHTML=D.rem.filter(r=>!store[r.id]).slice(0,3).map(remHTML).join("")||'<p class="mut">All set!</p>';
 $("#r1").innerHTML=D.rem.map(remHTML).join("")||'<p class="mut">Nothing to bring or prepare yet.</p>';
 drawAnn();updateBadges();
}
let filt="All";
function drawAnn(){
 $("#chips").innerHTML=["All","Important","Class","Event"].map(c=>`<button class="chip" aria-pressed="${c==filt}" data-c="${c}">${c}</button>`).join("");
 $("#ann").innerHTML=D.ann.filter(a=>filt=="All"||a.t==filt).map(a=>`<article class="box" data-ann tabindex="0" role="button" aria-label="Open announcement: ${esc(a.h)}">${annHTML(a)}${a.by?`<p style="font-size:14px;font-weight:600;margin-top:6px">Posted by ${esc(a.by)}</p>`:""}</article>`).join("")||'<p class="mut">No announcements yet.</p>';
}
document.addEventListener("click",e=>{const c=e.target.closest(".chip");if(c&&c.dataset.c){filt=c.dataset.c;drawAnn();swapEl("#ann");pkEl("#chips")}});
document.addEventListener("change",e=>{if(e.target.matches(".cb input")){store[e.target.dataset.id]=e.target.checked;const tid=e.target.dataset.id,ck=e.target.checked;save();render();drawCal();if(ck)document.querySelectorAll(".cb input").forEach(i=>{if(i.dataset.id===tid)i.classList.add("pop")})}});
let cy=new Date().getFullYear(),cm=new Date().getMonth(),sel=null;
function drawCal(){
 $("#mt").textContent=new Date(cy,cm,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});
 const first=new Date(cy,cm,1).getDay(),n=new Date(cy,cm+1,0).getDate(),today=todayISO();
 let h="Sun Mon Tue Wed Thu Fri Sat".split(" ").map(d=>`<div class="w">${d}</div>`).join("")+'<div class="day x"></div>'.repeat(first);
 for(let i=1;i<=n;i++){const iso=`${cy}-${pad(cm+1)}-${pad(i)}`,ks=EVS().filter(x=>x.d==iso).map(x=>x.k),k=KP.find(x=>ks.includes(x));
  h+=`<button class="day ${k||""} ${iso==today?"td":""} ${iso==sel?"sel":""}" data-d="${iso}">${i}</button>`}
 $("#cal").innerHTML=h;
 const list=sel?EVS().filter(e=>e.d==sel):EVS().filter(e=>e.d.startsWith(`${cy}-${pad(cm+1)}`));
 $("#dt").textContent=sel?fmt(sel):"This month";
 const und=sel?[]:EVS().filter(e=>!e.d);
 $("#de").innerHTML=(list.length?list.map(evHTML).join(""):(und.length?"":'<p class="mut" style="margin-top:12px">Nothing scheduled.</p>'))+(und.length?'<h3 style="margin:18px 0 4px">No date</h3>'+und.map(evHTML).join(""):"");
}
$("#cal").addEventListener("click",e=>{const b=e.target.closest(".day[data-d]");if(b){sel=sel==b.dataset.d?null:b.dataset.d;drawCal();swapEl("#de");swapEl("#dt");pkEl("#cal .day.sel")}});
document.addEventListener("click",e=>{const g=e.target.closest("[data-goto]");if(g){const i=g.dataset.goto;cy=+i.slice(0,4);cm=+i.slice(5,7)-1;sel=i;drawCal()}});
const slide=(c,id="#cal")=>{const el=$(id);el.classList.remove("sl-p","sl-n");void el.offsetWidth;el.classList.add(c)};
$("#prev").onclick=()=>{cm--;if(cm<0){cm=11;cy--}sel=null;slide("sl-p");drawCal()};
$("#next").onclick=()=>{cm++;if(cm>11){cm=0;cy++}sel=null;slide("sl-n");drawCal()};

// ---- class schedule (weekly, repeats automatically; Lab A / Lab B) ----
const DAYN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],DAYS=[1,2,3,4,5,6];
let lab="A",scy=new Date().getFullYear(),scm=new Date().getMonth(),ssel=todayISO();
try{const l=localStorage.getItem("bsit-lab");if(l=="A"||l=="B")lab=l}catch(e){}
const mins=t=>{const[h,m]=t.split(":").map(Number);return h*60+m};
const mine=()=>SCHED.filter(c=>c.lab=="all"||c.lab==lab).sort((x,y)=>x.day-y.day||mins(x.s)-mins(y.s));
const dow=iso=>new Date(iso+"T00:00").getDay();
const spOf=iso=>D.sp.find(x=>iso>=x.s&&iso<=x.e&&(x.lab=="all"||x.lab==lab));
const cxOf=(iso,c)=>D.cx.find(x=>x.d==iso&&x.h==c.h&&(x.lab=="all"||x.lab==lab))||(spOf(iso)?{note:spOf(iso).note||"No classes"}:undefined);
const chOf=(iso,c)=>D.ch.find(x=>x.d==iso&&x.h==c.h&&(x.lab=="all"||x.lab==lab));
const eff=(iso,c)=>{const x=chOf(iso,c);return x?{...c,s:x.s,e:x.e,r:x.r||c.r,mv:{s:c.s,e:c.e,note:x.note}}:c};
const clsHTML=(c,st,x)=>`<div class="it cls ${x?"off":st||""}"><span class="tag ${c.lab=="all"?"b":"g"}">${c.lab=="all"?"Everyone":"Lab "+c.lab}</span>${x?' <span class="tag">Cancelled</span>':""}${!x&&c.mv?' <span class="tag b">Moved</span>':""}${!x&&st=="now"?' <span class="tag">Now</span>':!x&&st=="next"?' <span class="tag b">Up next</span>':""}<h3>${esc(c.h)}</h3><p class="mut" style="font-size:14px">${fmtT(c.s)} – ${fmtT(c.e)} · ${esc(c.r)}${c.mv?`<br><span class="was">Usually ${fmtT(c.mv.s)} – ${fmtT(c.mv.e)}</span>`:""}</p>${x&&x.note?`<p style="font-size:14px;font-weight:600">${esc(x.note)}</p>`:!x&&c.mv&&c.mv.note?`<p style="font-size:14px;font-weight:600">${esc(c.mv.note)}</p>`:""}</div>`;
function drawSched(){
 $("#labs").innerHTML='<span class="lbl">My lab group:</span>'+["A","B"].map(l=>`<button class="chip" aria-pressed="${l==lab}" data-lab="${l}">Lab ${l}</button>`).join("")+(SCHED.some(c=>c.lab==lab)?"":`<span class="mut" style="font-size:14px">Lab ${lab} schedule coming soon. Showing shared classes only.</span>`);
 const all=mine(),today=todayISO(),now=new Date(),nm=now.getHours()*60+now.getMinutes();
 $("#smt").textContent=new Date(scy,scm,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});
 const first=new Date(scy,scm,1).getDay(),n=new Date(scy,scm+1,0).getDate();
 let h="Sun Mon Tue Wed Thu Fri Sat".split(" ").map(d=>`<div class="w">${d}</div>`).join("")+'<div class="day x"></div>'.repeat(first);
 for(let i=1;i<=n;i++){const iso=`${scy}-${pad(scm+1)}-${pad(i)}`,dc=all.filter(x=>x.day==dow(iso)),c=dc.filter(x=>!cxOf(iso,x)).length;
  h+=`<button class="day ${dc.length?"cl":""} ${dc.length&&!c?"cx":""} ${iso==today?"td":""} ${iso==ssel?"sel":""}" data-sd="${iso}">${i}${dc.length?`<span class="cn">${c||"✕"}</span>`:""}</button>`}
 $("#scal").innerHTML=h;
 const d=dow(ssel),list=all.filter(c=>c.day==d).map(c=>eff(ssel,c)).sort((x,y)=>mins(x.s)-mins(y.s));
 let nowI=-1,nextI=-1;
 if(ssel==today){nowI=list.findIndex(c=>!cxOf(ssel,c)&&mins(c.s)<=nm&&nm<mins(c.e));nextI=list.findIndex(c=>!cxOf(ssel,c)&&mins(c.s)>nm)}
 $("#sd-t").textContent=DAYN[d]+", "+fmt(ssel)+(ssel==today?" (today)":"")+" · Lab "+lab;
 $("#sd").innerHTML=(spOf(ssel)?`<div class="notice" style="margin:4px 0 6px"><b>No classes${spOf(ssel).note?":":""}</b> ${esc(spOf(ssel).note)}</div>`:"")+(list.length?list.map((c,i)=>clsHTML(c,i==nowI?"now":i==nextI?"next":"",cxOf(ssel,c))).join(""):'<p class="mut" style="margin-top:12px">No classes. Enjoy the free day!</p>');
 const sps=D.sp.filter(x=>x.e>=today&&(x.lab=="all"||x.lab==lab)).slice(0,5);
 $("#cxn").innerHTML=sps.length?`<div class="notice"><b>No classes:</b> ${sps.map(x=>`${fmt(x.s)}${x.e!=x.s?" – "+fmt(x.e):""}${x.note?" ("+esc(x.note)+")":""}`).join(" · ")}</div>`:"";
 const up=D.cx.filter(x=>x.d>=today&&(x.lab=="all"||x.lab==lab)).slice(0,5);
 $("#cxn").innerHTML+=up.length?`<div class="notice"><b>No class:</b> ${up.map(x=>`${esc(x.h)} on ${new Date(x.d+"T00:00").toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"})}${x.note?" ("+esc(x.note)+")":""}`).join(" · ")}</div>`:"";
 const upc=D.ch.filter(x=>x.d>=today&&(x.lab=="all"||x.lab==lab)).slice(0,5);
 $("#cxn").innerHTML+=upc.length?`<div class="notice b"><b>Time change:</b> ${upc.map(x=>`${esc(x.h)} on ${new Date(x.d+"T00:00").toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"})} → ${fmtT(x.s)} – ${fmtT(x.e)}${x.r?" · "+esc(x.r):""}`).join(" · ")}</div>`:"";
 const td=now.getDay();
 $("#sw").innerHTML=DAYS.map(d=>{const l=all.filter(c=>c.day==d);return `<div class="wk ${d==td?"tdy":""}"><b>${DAYN[d].slice(0,3)}</b><div>${l.length?l.map(c=>`<p><span class="mut">${fmtT(c.s)}</span> ${esc(c.h)}${c.lab!="all"?` <span class="tag g">Lab ${c.lab}</span>`:""}</p>`).join(""):'<p class="mut">No classes</p>'}</div></div>`}).join("");
 drawGrid();
}

// ---- schedule: optional week-grid view (Calendar / Week grid toggle) ----
let svw="cal",gwk=null;
try{const v=localStorage.getItem("bsit-view");if(v=="grid")svw="grid"}catch(e){}
const isoOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const monOf=iso=>{const d=new Date(iso+"T00:00"),w=d.getDay();d.setDate(d.getDate()-(w==0?6:w-1));return isoOf(d)};
const addDays=(iso,n)=>{const d=new Date(iso+"T00:00");d.setDate(d.getDate()+n);return isoOf(d)};
const ecOf=h=>{const b=n=>String(n).replace(/\s*LAB$/i,""),u=[...new Set(SCHED.map(c=>b(c.h)))];return "ec"+(Math.max(0,u.indexOf(b(h)))%8)};
function applyView(){
 const g=svw=="grid";
 $("#sv-cal").style.display=g?"none":"";$("#sv-wk").style.display=g?"none":"";$("#sv-grid").style.display=g?"":"none";
 document.querySelectorAll("[data-vw]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.vw==svw));
}
function drawGrid(){
 const g=$("#wg");if(!g)return;
 if(!gwk)gwk=monOf(todayISO());
 const all=mine(),today=todayISO(),now=new Date(),nm=now.getHours()*60+now.getMinutes();
 const days=DAYS.map(d=>({d,iso:addDays(gwk,d-1)}));
 days.forEach(x=>{x.list=all.filter(c=>c.day==x.d).map(c=>{const e=eff(x.iso,c);return{...e,_x:!!cxOf(x.iso,c)}}).sort((a,b)=>mins(a.s)-mins(b.s)||mins(a.e)-mins(b.e));x.sp=spOf(x.iso)});
 let lo=7,hi=17;
 days.forEach(x=>x.list.forEach(c=>{lo=Math.min(lo,Math.floor(mins(c.s)/60));hi=Math.max(hi,Math.ceil(mins(c.e)/60))}));
 const HH=52,H=(hi-lo)*HH,top=m=>(m-lo*60)/60*HH;
 const a=new Date(gwk+"T00:00"),b=new Date(addDays(gwk,5)+"T00:00");
 const mo=d=>d.toLocaleDateString("en-US",{month:"short"});
 $("#gt").textContent=mo(a)+" "+a.getDate()+" – "+(mo(b)!=mo(a)?mo(b)+" ":"")+b.getDate();
 let h='<div></div>'+days.map(x=>{const dt=new Date(x.iso+"T00:00");return `<div class="gh ${x.iso==today?"tdy":""} ${x.sp?"nc":""}">${DAYN[x.d].slice(0,3)}<b>${dt.getDate()}</b></div>`}).join("");
 h+=`<div class="gt" style="height:${H}px">`+Array.from({length:hi-lo},(_,i)=>`<i style="top:${i*HH+(i?0:6)}px">${fmtT(pad(lo+i)+":00").replace(":00","")}</i>`).join("")+'</div>';
 days.forEach(x=>{
  // simple side-by-side split for overlapping classes
  const cols=[];x.list.forEach(c=>{let k=0;while(cols[k]&&mins(cols[k])>mins(c.s))k++;c._k=k;cols[k]=c.e});
  x.list.forEach(c=>{c._n=x.list.filter(o=>mins(o.s)<mins(c.e)&&mins(c.s)<mins(o.e)).reduce((m,o)=>Math.max(m,o._k+1),c._k+1)});
  const cur=x.iso==today;
  h+=`<div class="gc ${cur?"tdy":""} ${x.sp?"nc":""}" style="height:${H}px">`+x.list.map(c=>{
   const t=top(mins(c.s)),ht=Math.max(24,(mins(c.e)-mins(c.s))/60*HH-3),w=100/c._n,tall=ht>=58,isNow=cur&&!c._x&&mins(c.s)<=nm&&nm<mins(c.e);
   return `<div class="ev ${ecOf(c.h)} ${c._x?"off":""} ${isNow?"nowc":""}" style="top:${t+1}px;height:${ht}px;left:calc(${c._k*w}% + 2px);width:calc(${w}% - 4px)" title="${esc(c.h)} · ${fmtT(c.s)} – ${fmtT(c.e)} · ${esc(c.r)}"><b>${esc(c.h)}</b>${ht>=40?`<span>${fmtT(c.s).replace(" ","")}–${fmtT(c.e).replace(" ","")}</span>`:""}${tall?`<span>${esc(c.r)}${c.lab!="all"?`<em>Lab ${c.lab}</em>`:""}${c.mv&&!c._x?"<em>Moved</em>":""}${c._x?"<em>Cancelled</em>":""}</span>`:""}</div>`}).join("")+
   (cur&&nm>=lo*60&&nm<hi*60?`<div class="nl2" style="top:${top(nm)}px"></div>`:"")+'</div>'});
 g.innerHTML=h;
}
document.addEventListener("click",e=>{
 const v=e.target.closest("[data-vw]");if(v){svw=v.dataset.vw;try{localStorage.setItem("bsit-view",svw)}catch(_){}applyView();drawGrid();return}
 if(e.target.closest("#gprev")){gwk=addDays(gwk||monOf(todayISO()),-7);drawGrid();swapEl("#wg")}
 else if(e.target.closest("#gnext")){gwk=addDays(gwk||monOf(todayISO()),7);drawGrid();swapEl("#wg")}
 else if(e.target.closest("#gtoday")){gwk=monOf(todayISO());drawGrid();swapEl("#wg")}
});
document.addEventListener("click",e=>{
 const l=e.target.closest("[data-lab]");if(l){lab=l.dataset.lab;try{localStorage.setItem("bsit-lab",lab)}catch(_){}drawSched();stats();swapEl("#sd");swapEl("#sd-t");swapEl("#sw");swapEl("#scal");pkEl("#labs");updateBadges();return}
 const d=e.target.closest("[data-sd]");if(d){const was=ssel;ssel=d.dataset.sd;drawSched();if(ssel!=was){swapEl("#sd");swapEl("#sd-t")}pkEl("#scal .day.sel")}});
applyView();
$("#sprev").onclick=()=>{scm--;if(scm<0){scm=11;scy--}slide("sl-p","#scal");drawSched()};
$("#snext").onclick=()=>{scm++;if(scm>11){scm=0;scy++}slide("sl-n","#scal");drawSched()};
setInterval(()=>{stats();if($("#schedule").classList.contains("on"))drawSched()},60000);
// ---- "new" badges on the tabs: red circle + how many things were added/changed since you last opened that page ----
const SEEN_K="bsit-seen";let seen=null,dataReady=!window.SB||!!localStorage.getItem("bsit-cache");
try{seen=JSON.parse(localStorage.getItem(SEEN_K)||"null")}catch(e){}
const secItems=()=>{const t=todayISO();return{
 announcements:D.ann.map(a=>["a"+a.d+"|"+a.h+"|"+(a.tm||""),"all"]),
 schedule:[...D.cx.filter(x=>x.d>=t).map(x=>["x"+x.d+"|"+x.h+"|"+x.lab,x.lab]),...D.ch.filter(x=>x.d>=t).map(x=>["c"+x.d+"|"+x.h+"|"+x.lab+"|"+x.s+"|"+x.e+"|"+(x.r||""),x.lab]),...D.sp.filter(x=>x.e>=t).map(x=>["s"+x.s+"|"+x.e+"|"+x.lab,x.lab])],
 todo:D.ev.filter(e=>endOf(e)>=t).map(e=>[eid(e),"all"]),
 tobring:D.rem.map(r=>["r"+r.id,"all"])}};
const saveSeen=()=>{try{localStorage.setItem(SEEN_K,JSON.stringify(seen))}catch(e){}};
const markSeen=sec=>{if(!secItems()[sec])return;seen[sec]=secItems()[sec].map(x=>x[0]);saveSeen()};
(function(){document.querySelectorAll(".nl").forEach(a=>{const h=(a.getAttribute("href")||"").slice(1);if(h&&h!="home"){const b=document.createElement("span");b.className="bdg";b.dataset.s=h;b.hidden=true;a.appendChild(b)}})})();
function updateBadges(){
 if(!dataReady)return;
 const it=secItems(),cur=(document.querySelector(".view.on")||{}).id;
 if(!seen){seen={};for(const k in it)seen[k]=it[k].map(x=>x[0]);saveSeen()} // first visit: nothing counts as new
 for(const sec in it){
  let n=0;
  if(sec==cur){if(it[sec].some(x=>!(seen[sec]||[]).includes(x[0])))markSeen(sec)}
  else{const set=new Set(seen[sec]||[]);n=it[sec].filter(x=>!set.has(x[0])&&(x[1]=="all"||x[1]==lab)).length}
  document.querySelectorAll('.bdg[data-s="'+sec+'"]').forEach(b=>{
   if(n){const v=n>9?"9+":String(n);if(b.textContent!==v){b.textContent=v;b.classList.remove("in");void b.offsetWidth;b.classList.add("in")}b.setAttribute("aria-label",n+" new");b.hidden=false}
   else{b.hidden=true;b.textContent="";b.classList.remove("in")}})}
}
function route(){if(typeof rollShown!=="undefined"&&(location.hash||"#home")==="#home"){rollShown=null;stats()}let id=(location.hash||"#home").slice(1);if(id=="calendar")id="todo";if(id=="reminders")id="tobring";const ok=["home","announcements","schedule","todo","tobring"].includes(id)?id:"home";
 document.querySelectorAll(".view").forEach(v=>{v.classList.toggle("on",v.id==ok);v.classList.remove("enter")});
 const av=$("#"+ok);av.classList.add("enter");clearTimeout(window._en);window._en=setTimeout(()=>av.classList.remove("enter"),900);
 document.querySelectorAll(".nl").forEach(a=>{if(a.getAttribute("href")=="#"+ok)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 if(seen&&dataReady)markSeen(ok=="home"?"":ok);window.scrollTo(0,0);updateBadges()}
addEventListener("hashchange",route);
const q=$("#quiz"),okUrl=u=>/^https?:\/\//i.test(u||"");
function setQuiz(){if(okUrl(D.quiz)){q.href=D.quiz;q.target="_blank";q.rel="noopener"}else{q.href="#home";q.removeAttribute("target");q.removeAttribute("rel")}}
q.addEventListener("click",e=>{if(!okUrl(D.quiz)){e.preventDefault();const t=$("#toast");t.textContent="Mock quiz link coming soon!";t.style.display="block";setTimeout(()=>t.style.display="none",2200)}});
// ---- load live content from Supabase (falls back to js/data.js if not connected) ----
let lastLoad=Date.now();
async function loadRemote(){
 if(!window.SB)return;lastLoad=Date.now();
 try{
  const [a,e,r,s,cx,ch,sp]=await Promise.all([
   SB.from("announcements").select("*").order("posted_on",{ascending:false}).order("id",{ascending:false}),
   SB.from("events").select("*").order("event_date").order("event_time",{nullsFirst:false}),
   SB.from("reminders").select("*").order("id"),
   SB.from("settings").select("*").eq("key","quiz_url"),
   SB.from("class_cancellations").select("*").order("cancel_date"),
   SB.from("class_changes").select("*").order("change_date"),
   SB.from("class_suspensions").select("*").order("start_date")]);
  for(const x of [a,e,r,s])if(x.error)throw x.error;
  D.ann=a.data.map(x=>({t:x.type,d:x.posted_on,h:x.title,b:x.body,by:x.posted_by,tm:x.posted_time,at:(Array.isArray(x.attachments)?x.attachments:[]).filter(f=>f&&f.path).map(f=>({name:f.name,type:f.type,size:f.size,url:SB.storage.from("announcements").getPublicUrl(f.path).data.publicUrl}))}));
  D.ev=e.data.map(x=>({id:x.id,d:x.event_date||"",k:x.kind,h:x.title,tm:x.event_time,dd:x.deadline_date,dt:x.deadline_time}));
  D.rem=r.data.map(x=>({id:String(x.id),h:x.title,s:x.note,tm:x.due_time,pa:x.created_at}));
  // cancellations are optional: if the SQL hasn't been run yet, the rest of the site still works
  D.cx=cx.error?[]:cx.data.map(x=>({d:x.cancel_date,h:x.subject,lab:x.lab,note:x.note}));
  D.ch=ch.error?[]:ch.data.map(x=>({d:x.change_date,h:x.subject,lab:x.lab,s:String(x.new_start).slice(0,5),e:String(x.new_end).slice(0,5),r:x.new_room,note:x.note}));
  D.sp=sp.error?[]:sp.data.map(x=>({s:x.start_date,e:x.end_date,lab:x.lab,note:x.note}));
  D.quiz=(s.data[0]&&s.data[0].value)||QUIZ_URL;
  try{localStorage.setItem("bsit-cache",JSON.stringify({ann:D.ann,ev:D.ev,rem:D.rem,cx:D.cx,ch:D.ch,sp:D.sp,quiz:D.quiz}))}catch(_){}
  dataReady=true;render();drawCal();drawSched();setQuiz();
 }catch(err){console.warn("Could not load live content:",err)}
}
// coming back to the tab after a while: check for new posts/changes
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-lastLoad>60000)loadRemote()});
// ---- pixel mascot: types with both hands ----
(function(){
 const ns="http://www.w3.org/2000/svg",kg=$("#keys");
 for(let r=0;r<2;r++)for(let k=0;k<9;k++){const e=document.createElementNS(ns,"rect");e.setAttribute("x",230+k*5);e.setAttribute("y",93+r*5);e.setAttribute("width",3);e.setAttribute("height",3);e.setAttribute("fill",(r+k)%7==3?"#5AA0EB":"#46597D");kg.appendChild(e)}
 const keys=[...kg.children],T=["Welcome BSIT 1-2 Peeps","This is our section hub"],l=[$("#l1"),$("#l2")],cur=$("#cur"),hl=$("#hl"),hr=$("#hr");
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){l[0].textContent=T[0];l[1].textContent=T[1];cur.remove();return}
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const place=i=>{cur.setAttribute("y",i?55:41);cur.setAttribute("x",34+(l[i].getComputedTextLength()||0)+1)};
 let n=0,last=null;
 function press(){const side=n++%2;(side?hr:hl).setAttribute("transform","translate(0,-2)");(side?hl:hr).setAttribute("transform","");
  const k=keys[Math.floor(Math.random()*keys.length)];if(last)last.setAttribute("fill",last.dataset.f);k.dataset.f=k.getAttribute("fill");k.setAttribute("fill","#FFC933");last=k;
  setTimeout(()=>{hl.setAttribute("transform","");hr.setAttribute("transform","")},70)}
 setInterval(()=>{const t=Date.now();cur.style.opacity=(t/450|0)%2?0:1;const b=t%4200<130;for(const id of["e1","e2"]){const e=$("#"+id);e.setAttribute("y",b?56:52);e.setAttribute("height",b?2:6)}$("#eh").style.display=b?"none":"";
  $("#clouds").setAttribute("transform",`translate(${(t/400|0)%340-30},0)`);$("#mas").setAttribute("transform",`translate(0,${((t/900|0)%2)*2})`)},100);
 (async function loop(){await window.introDone;for(;;){l[0].textContent=l[1].textContent="";place(0);await wait(700);
  for(let i=0;i<2;i++){for(const ch of T[i]){l[i].textContent+=ch;place(i);press();await wait(85+Math.random()*60)}await wait(i?2800:500);if(!i)place(1)}}})();
})();
render();drawCal();drawSched();route();setQuiz();loadRemote();

// ---- live clock on the Schedule page ----
(function(){const d=$("#clk-d"),t=$("#clk-t");if(!d||!t)return;
 const tick=()=>{const n=new Date();d.textContent=n.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});t.textContent=n.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",second:"2-digit"})};
 tick();setInterval(tick,1000)})();
