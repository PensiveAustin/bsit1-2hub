/* Mock Quiz splash: the overlay grows out of the button, shows "Quiz Hub" + a loading bar, then opens the quiz
   in this same tab. The layout numbers go in the URL hash so the Quiz Hub can draw the exact same screen on
   arrival and fade it out (see splash.js in the quiz site). Skipped for reduced motion / new-tab clicks. */
(function(){
 var q=document.getElementById("quiz");if(!q)return;
 var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,busy=false;
 q.addEventListener("click",function(e){
  if(e.defaultPrevented||busy||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
  var url=q.getAttribute("href")||"";if(!/^https?:\/\//i.test(url))return;
  if(reduce){e.preventDefault();location.href=url;return}
  e.preventDefault();busy=true;
  var vw=innerWidth,vh=innerHeight,r=q.getBoundingClientRect(),rad=getComputedStyle(q).borderRadius||"999px";
  var ov=document.createElement("div");ov.className="qsplash";ov.setAttribute("aria-hidden","true");
  ov.style.cssText="--t:"+r.top+"px;--l:"+r.left+"px;--r2:"+(vw-r.right)+"px;--b:"+(vh-r.bottom)+"px;--r:"+rad;
  var t=document.createElement("h2");t.className="stitle";t.textContent="Quiz Hub";ov.appendChild(t);
  var bar=document.createElement("div");bar.className="sbar";bar.innerHTML="<i></i>";
  var ld=document.createElement("div");ld.className="sload";ld.textContent="Loading...";
  ov.appendChild(bar);ov.appendChild(ld);document.body.appendChild(ov);
  var w=t.offsetWidth,th=t.offsetHeight,sc=Math.min(Math.min(vw*.84,560)/w,2.4);if(sc<1.15)sc=1.15;
  var fs=parseFloat(getComputedStyle(t).fontSize)*sc,L=(vw-w*sc)/2,T=vh/2-th*sc/2-24,BT=vh/2+th*sc/2+10,LT=vh/2+th*sc/2+44;
  bar.style.top=BT+"px";ld.style.top=LT+"px";
  t.style.left=L+"px";t.style.top=T+"px";t.style.opacity="0";t.style.transform="scale("+sc*.6+")";
  void ov.offsetWidth;
  requestAnimationFrame(function(){ov.classList.add("go");t.style.transform="scale("+sc+")";t.style.opacity="1"});
  var u;try{u=new URL(url);u.hash="splash="+encodeURIComponent(JSON.stringify({fs:fs,l:L,tp:T,bt:BT,lt:LT}));url=u.href}catch(_){}
  setTimeout(function(){location.href=url},1800);
 });
 addEventListener("pageshow",function(e){if(e.persisted){busy=false;var s=document.querySelector(".qsplash");if(s)s.remove()}});
})();
