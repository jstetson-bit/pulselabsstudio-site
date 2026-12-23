/* Pulse Labs Studio: the three looks and the heartbeat, on every page but the home page (that one has pulse.js). No libraries.
   Loaded in the head so the right look is there before the first paint. Everything stops when it is off screen or when the visitor asks for less motion. */
(function(){
'use strict';
var root=document.documentElement,looks=['red','blue','bw'],l='red';
try{l=localStorage.getItem('pls.look')||(localStorage.getItem('pls.invert')==='1'?'blue':'red')}catch(e){}
root.dataset.look=looks.indexOf(l)<0?'red':l;root.classList.remove('asus-light');
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-theme]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
 var n=looks[(looks.indexOf(root.dataset.look)+1)%3];root.dataset.look=n;try{localStorage.setItem('pls.look',n);localStorage.setItem('pls.invert',n==='blue'?'1':'0')}catch(x){}if(again)again()},true);
var again=null;
document.addEventListener('DOMContentLoaded',function(){
 [].forEach.call(document.querySelectorAll('.desktop-theme[data-theme]'),function(b){b.title='Change the look';b.setAttribute('aria-label','Change the look');b.removeAttribute('aria-pressed');
  b.innerHTML='<svg class="eye" viewBox="0 0 28 28" aria-hidden="true"><path d="M2 14C6 7.4 10 5 14 5s8 2.4 12 9c-4 6.600-8 9-12 9S6 20.600 2 14Z"/><circle cx="14" cy="14" r="5.400"/><path d="M14 8.600a5.400 5.400 0 0 1 0 10.800Z" fill="currentColor" stroke="none"/></svg>'});
 [].forEach.call(document.querySelectorAll('.mobile-nav [data-theme],.foot [data-theme]'),function(b){b.textContent='Change the look'});
 var st=document.getElementById('overview');if(!st||!st.classList.contains('product-section'))return;
 var still=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=document.createElement('canvas');cv.className='beat';cv.setAttribute('aria-hidden','true');st.insertBefore(cv,st.firstChild);
 var cx=cv.getContext('2d'),W=0,H=0,base=0,goal=0,rgb='',t0=0,first=true,raf=0,seen=true,hit=+root.dataset.hit||1060;
 function size(){var D=Math.min(devicePixelRatio||1,2),aw;W=st.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;cx.setTransform(D,0,0,D,0,0);aw=H*1920/820;base=H*.8245;
  goal=Math.max(60,W-aw+(innerWidth>680&&innerWidth<=1080?W*.17:0)+aw*hit/1920);rgb={red:'255,60,68',blue:'96,158,255',bw:'255,255,255'}[root.dataset.look]}
 function wave(x){var u=((x+150)%460)/460,a=H*.13;if(u>.30&&u<.36)return-a*.16*Math.sin((u-.30)/.06*Math.PI);if(u>=.40&&u<.415)return a*.14*(u-.40)/.015;if(u>=.415&&u<.44)return a*.14-(a*1.14)*(u-.415)/.025;
  if(u>=.44&&u<.475)return-a+(a*1.42)*(u-.44)/.035;if(u>=.475&&u<.495)return a*.42*(1-(u-.475)/.02);if(u>.56&&u<.65)return-a*.22*Math.sin((u-.56)/.09*Math.PI);return 0}
 function trace(a,b){cx.beginPath();for(var x=a;x<=b;x+=2){var y=base+wave(x);x===a?cx.moveTo(x,y):cx.lineTo(x,y)}}
 function draw(now){raf=0;if(!t0)t0=now;var k=Math.min(1,(now-t0)/(first?1150:2100)),head=goal*(first?1-Math.pow(1-k,1.6):k),tail=Math.max(0,head-W*.34),g;
  cx.clearRect(0,0,W,H);cx.lineJoin='miter';cx.miterLimit=3;cx.strokeStyle='rgba('+rgb+','+(first?.10:.26)+')';cx.lineWidth=1.6;trace(0,first?head:goal);cx.stroke();
  g=cx.createLinearGradient(tail,0,Math.max(tail+1,head),0);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(1,'rgba('+rgb+',1)');cx.save();cx.shadowColor='rgba('+rgb+',1)';cx.shadowBlur=18;cx.strokeStyle=g;cx.lineWidth=first?4:2.4;trace(tail,head);cx.stroke();cx.restore();
  if(k<1){cx.save();cx.fillStyle='#fff';cx.shadowColor='rgba('+rgb+',1)';cx.shadowBlur=26;cx.beginPath();cx.arc(head,base+wave(head),first?4.6:2.8,0,7);cx.fill();cx.restore();if(seen&&!document.hidden)raf=requestAnimationFrame(draw);return}
  if(first){st.classList.remove('hit');void st.offsetWidth;st.classList.add('hit')}first=false;t0=0;setTimeout(kick,1500)}
 function kick(){size();if(still){cx.clearRect(0,0,W,H);cx.strokeStyle='rgba('+rgb+',.7)';cx.lineWidth=2.4;trace(0,goal);cx.stroke();return}if(!raf&&seen&&!document.hidden){t0=0;raf=requestAnimationFrame(draw)}}
 again=function(){first=true;kick()};addEventListener('resize',kick);document.addEventListener('visibilitychange',kick);
 new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)kick()},{threshold:.1}).observe(st);kick();
});
})();
