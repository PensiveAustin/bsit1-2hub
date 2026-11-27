// Click an announcement picture -> it grows smoothly from where it sits to the middle of the screen.
// Click anywhere, press Esc, or tap the X to shrink it back. (No new tab, no file opened.)
(function(){
 var lb=null,th=null,busy=false,rect0=null,W=0,H=0;
 function fit(img,r){
  var nw=img.naturalWidth||r.width,nh=img.naturalHeight||r.height;
  var k=Math.min(innerWidth*.94/nw,innerHeight*.84/nh,2);
  return{w:Math.round(nw*k),h:Math.round(nh*k)};
 }
 function tf(r){
  var l=(innerWidth-W)/2,t=(innerHeight-H)/2;
  return"translate("+(r.left-l)+"px,"+(r.top-t)+"px) scale("+(r.width/W)+","+(r.height/H)+")";
 }
 function open(btn){
  if(lb||busy)return;
  var src=btn.querySelector("img");if(!src)return;
  th=src;rect0=src.getBoundingClientRect();
  var s=fit(src,rect0);W=s.w;H=s.h;
  lb=document.createElement("div");lb.className="lb";lb.setAttribute("role","dialog");lb.setAttribute("aria-modal","true");lb.setAttribute("aria-label","Enlarged image");
  var im=document.createElement("img");im.src=src.currentSrc||src.src;im.alt=src.alt||"";
  im.style.cssText="left:"+(innerWidth-W)/2+"px;top:"+(innerHeight-H)/2+"px;width:"+W+"px;height:"+H+"px;transform:"+tf(rect0);
  var x=document.createElement("button");x.type="button";x.className="lb-x";x.setAttribute("aria-label","Close");x.textContent="\u00d7";
  lb.appendChild(im);lb.appendChild(x);document.body.appendChild(lb);
  src.style.visibility="hidden";busy=true;
  void lb.offsetWidth;
  requestAnimationFrame(function(){lb.classList.add("on");im.style.transform="none";setTimeout(function(){busy=false},360)});
  x.focus({preventScroll:true});
 }
 function close(){
  if(!lb||busy)return;
  busy=true;
  var box=lb,im=box.querySelector("img"),src=th;
  var r=src&&document.body.contains(src)?src.getBoundingClientRect():null;
  var visible=r&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
  box.classList.remove("on");
  if(visible){im.style.transform=tf(r)}else{im.style.transition="opacity .3s ease,transform .3s ease";im.style.opacity="0";im.style.transform="scale(.96)"}
  setTimeout(function(){
   if(src)src.style.visibility="";
   box.remove();lb=null;th=null;busy=false;
  },360);
 }
 document.addEventListener("click",function(e){
  if(lb){e.preventDefault();close();return}
  var b=e.target.closest&&e.target.closest("button[data-zoom]");
  if(b){e.preventDefault();open(b)}
 });
 document.addEventListener("keydown",function(e){if(lb&&(e.key==="Escape"||e.key==="Esc")){e.preventDefault();close()}});
 addEventListener("resize",function(){if(lb&&!busy)close()});
})();
