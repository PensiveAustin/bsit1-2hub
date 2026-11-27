// Announcements: click a card -> it pops up big in the middle (the "main attraction"). X / Esc / click outside closes it.
// Inside the pop-up, click a picture -> it zooms even bigger. All animations grow from / shrink back to where they came from.
(function(){
 var root=document.documentElement,pop=null,popCard=null,img=null,imgThumb=null,busy=false,ibusy=false,T=560;
 function lock(on){
  if(on){var sw=innerWidth-root.clientWidth;root.classList.add("lbo");if(sw>0)root.style.paddingRight=sw+"px"}
  else if(!pop&&!img){root.classList.remove("lbo");root.style.paddingRight=""}
 }
 function shift(r,el){ // from the middle of the screen to the middle of rect r
  return{dx:r.left+r.width/2-innerWidth/2,dy:r.top+r.height/2-innerHeight/2};
 }
 function onScreen(r){return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}

 /* ---------- announcement pop-up ---------- */
 function openAnn(card){
  if(pop||busy)return;
  var inner=card.matches("article")?card.innerHTML:'<div class="it">'+card.innerHTML+"</div>";
  var bg=document.createElement("div");bg.className="lb annv";
  var m=document.createElement("article");m.className="box ann-pop";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.tabIndex=-1;
  m.innerHTML='<div class="ann-xw"><button type="button" class="ann-x" aria-label="Close">\u00d7</button></div>'+inner;
  var h3=m.querySelector("h3");if(h3)m.setAttribute("aria-label",h3.textContent);
  bg.appendChild(m);document.body.appendChild(bg);lock(true);
  pop=bg;popCard=card;busy=true;
  var r=card.getBoundingClientRect(),w=m.offsetWidth,s=Math.max(.35,Math.min(1,r.width/w)),d=shift(r);
  m.style.transform="translate("+d.dx+"px,"+d.dy+"px) scale("+s+")";
  void m.offsetWidth;
  requestAnimationFrame(function(){bg.classList.add("on");m.classList.add("on");m.style.transform="none";setTimeout(function(){busy=false},T)});
  m.focus({preventScroll:true});
 }
 function closeAnn(){
  if(!pop||busy)return;
  busy=true;
  var bg=pop,m=bg.querySelector(".ann-pop"),card=popCard;
  var r=card&&document.body.contains(card)?card.getBoundingClientRect():null;
  bg.classList.remove("on");m.classList.remove("on");
  if(r&&onScreen(r)){var s=Math.max(.35,Math.min(1,r.width/m.offsetWidth)),d=shift(r);m.style.transform="translate("+d.dx+"px,"+d.dy+"px) scale("+s+")"}
  else m.style.transform="scale(.94)";
  setTimeout(function(){bg.remove();pop=null;popCard=null;busy=false;lock(false);if(card&&card.focus&&document.body.contains(card))try{card.focus({preventScroll:true})}catch(e){}},T-20);
 }

 /* ---------- picture zoom (only inside the pop-up) ---------- */
 function openImg(btn){
  if(img||ibusy)return;
  var src=btn.querySelector("img");if(!src)return;
  var r=src.getBoundingClientRect(),nw=src.naturalWidth||r.width,nh=src.naturalHeight||r.height;
  var k=Math.min(innerWidth*.94/nw,innerHeight*.84/nh,2),W=Math.round(nw*k),H=Math.round(nh*k);
  var bg=document.createElement("div");bg.className="lb imgv";bg.setAttribute("role","dialog");bg.setAttribute("aria-modal","true");bg.setAttribute("aria-label","Enlarged image");
  var im=document.createElement("img");im.src=src.currentSrc||src.src;im.alt=src.alt||"";
  im.style.width=W+"px";im.style.height=H+"px";
  var d=shift(r);im.style.transform="translate("+d.dx+"px,"+d.dy+"px) scale("+r.width/W+","+r.height/H+")";
  var x=document.createElement("button");x.type="button";x.className="lb-x";x.setAttribute("aria-label","Close image");x.textContent="\u00d7";
  bg.appendChild(im);bg.appendChild(x);document.body.appendChild(bg);
  img=bg;imgThumb=src;src.style.visibility="hidden";ibusy=true;
  void bg.offsetWidth;
  requestAnimationFrame(function(){bg.classList.add("on");im.style.transform="none";setTimeout(function(){ibusy=false},T-40)});
  x.focus({preventScroll:true});
 }
 function closeImg(){
  if(!img||ibusy)return;
  ibusy=true;
  var bg=img,im=bg.querySelector("img"),src=imgThumb;
  var r=src&&document.body.contains(src)?src.getBoundingClientRect():null;
  bg.classList.remove("on");
  if(r&&onScreen(r)){var d=shift(r),W=parseFloat(im.style.width),H=parseFloat(im.style.height);im.style.transform="translate("+d.dx+"px,"+d.dy+"px) scale("+r.width/W+","+r.height/H+")"}
  else{im.style.transition="opacity .45s cubic-bezier(.65,0,.35,1),transform .45s cubic-bezier(.65,0,.35,1)";im.style.opacity="0";im.style.transform="scale(.96)"}
  setTimeout(function(){if(src)src.style.visibility="";bg.remove();img=null;imgThumb=null;ibusy=false},T-40);
 }

 document.addEventListener("click",function(e){
  var t=e.target;
  if(img){e.preventDefault();closeImg();return}
  if(pop){
   if(t.closest(".ann-x")){closeAnn();return}
   var z=t.closest("button[data-zoom]");
   if(z&&pop.contains(z)){e.preventDefault();openImg(z);return}
   if(!t.closest(".ann-pop"))closeAnn();
   return;
  }
  var c=t.closest&&t.closest("[data-ann]");
  if(c&&!t.closest("a")){e.preventDefault();openAnn(c)}
 });
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"||e.key==="Esc"){
   if(img){e.preventDefault();closeImg()}else if(pop){e.preventDefault();closeAnn()}
   return;
  }
  if((e.key==="Enter"||e.key===" ")&&!pop&&!img){
   var c=document.activeElement;
   if(c&&c.hasAttribute&&c.hasAttribute("data-ann")&&e.target===c){e.preventDefault();openAnn(c)}
  }
 });
})();
