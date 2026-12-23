/* Pulse Labs Studio home page. No libraries. Everything that moves stops when it is off screen, when the tab is hidden, or when the visitor asks for less motion. */
(function(){
'use strict';
var root=document.documentElement,$=function(s,r){return(r||document).querySelector(s)},all=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion:reduce)');
/* the three looks */
var looks=['red','blue','bw'];
$('#eye').onclick=function(){var n=looks[(looks.indexOf(root.dataset.look)+1)%3];root.dataset.look=n;try{localStorage.setItem('pls.look',n);localStorage.setItem('pls.invert',n==='blue'?'1':'0')}catch(e){}color()};
var ab=$('#about');$('#info').onclick=function(){ab.showModal()};$('#aboutX').onclick=function(){ab.close()};ab.onclick=function(e){if(e.target===ab)ab.close()};
all('.dialog-close').forEach(function(b){b.onclick=function(){b.closest('dialog').close()}});var mb=$('#menu'),dr=$('#drawer');mb.onclick=function(){dr.hidden=!dr.hidden;mb.setAttribute('aria-expanded',String(!dr.hidden))};
/* hero */
var stage=$('#stage'),scenes=all('.scene'),picks=all('.sel'),cur=0,run=!still.matches,held=still.matches,seen=true,timer=0,HOLD=8200;
var cv=$('#beat'),cx=cv.getContext('2d'),W=0,H=0,D=1,rgb='255,60,68',head=0,goal=0,base=0,t0=0,phase='go',raf=0;
function color(){all('img[data-blue]').forEach(function(m){if(!m.dataset.red)m.dataset.red=m.getAttribute('src');var b=root.dataset.look==='blue';m.classList.toggle('own',b);var w=b?m.dataset.blue:m.dataset.red;if(m.getAttribute('src')!==w)m.src=w});rgb={red:'255,60,68',blue:'96,158,255',bw:'255,255,255'}[root.dataset.look]||'255,60,68';kick()}
function small(){return innerWidth<=760}
function size(){D=Math.min(devicePixelRatio||1,2);W=stage.clientWidth;H=small()?Math.min(innerWidth*.82,400):stage.clientHeight;cv.style.height=H+'px';cv.width=W*D;cv.height=H*D;cx.setTransform(D,0,0,D,0,0);var ar=$('.art',scenes[cur]);base=H*.8245;goal=ar.offsetLeft+ar.offsetWidth*(+scenes[cur].dataset.hit)/1920;if(small())goal=Math.max(60,goal)}
/* one heartbeat every PER pixels: a small bump, the spike, a small bump */
var PER=460;
function wave(x){var u=((x+150)%PER)/PER,a=H*.13;
 if(u>.30&&u<.36)return-a*.16*Math.sin((u-.30)/.06*Math.PI);
 if(u>=.40&&u<.415)return a*.14*(u-.40)/.015;
 if(u>=.415&&u<.44)return a*.14-(a*1.14)*(u-.415)/.025;
 if(u>=.44&&u<.475)return-a+(a*1.42)*(u-.44)/.035;
 if(u>=.475&&u<.495)return a*.42*(1-(u-.475)/.02);
 if(u>.56&&u<.65)return-a*.22*Math.sin((u-.56)/.09*Math.PI);return 0}
function trace(a,b){cx.beginPath();for(var x=a;x<=b;x+=2){var y=base+wave(x);x===a?cx.moveTo(x,y):cx.lineTo(x,y)}}
function draw(now){raf=0;if(!W)size();if(!t0)t0=now;var dt=now-t0,sp=phase==='go'?1150:2100,k=Math.min(1,dt/sp);head=goal*(phase==='go'?1-Math.pow(1-k,1.6):k);
 cx.clearRect(0,0,W,H);cx.lineJoin='miter';cx.miterLimit=3;
 if(phase!=='go'||true){cx.strokeStyle='rgba('+rgb+','+(phase==='go'?.10:.26)+')';cx.lineWidth=1.6;trace(0,phase==='go'?head:goal);cx.stroke()}
 var tail=Math.max(0,head-W*.34),g=cx.createLinearGradient(tail,0,Math.max(tail+1,head),0);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(1,'rgba('+rgb+',1)');
 cx.save();cx.shadowColor='rgba('+rgb+',1)';cx.shadowBlur=18;cx.strokeStyle=g;cx.lineWidth=phase==='go'?4:2.4;trace(tail,head);cx.stroke();cx.restore();
 if(k<1){cx.save();cx.fillStyle='#fff';cx.shadowColor='rgba('+rgb+',1)';cx.shadowBlur=26;cx.beginPath();cx.arc(head,base+wave(head),phase==='go'?4.6:2.8,0,7);cx.fill();cx.restore()}
 if(k>=1){if(phase==='go'){strike()}phase='idle';t0=now+1500;setTimeout(kick,1500);if(still.matches)return;return}
 if(seen&&!document.hidden)raf=requestAnimationFrame(draw)}
function kick(){if(!raf&&seen&&!document.hidden){if(still.matches){size();head=goal;phase='idle';cx.clearRect(0,0,W,H);cx.strokeStyle='rgba('+rgb+',.7)';cx.lineWidth=2.4;trace(0,goal);cx.stroke();return}raf=requestAnimationFrame(function(n){if(t0>n)t0=n;draw(n)})}}
function strike(){var s=scenes[cur];s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit')}
function show(i,byHand){i=(i+scenes.length)%scenes.length;scenes.forEach(function(s,n){var on=n===i;s.classList.toggle('on',on);s.classList.remove('hit');s.inert=!on;on?s.removeAttribute('aria-hidden'):s.setAttribute('aria-hidden','true')});
 picks.forEach(function(p,n){p.setAttribute('aria-selected',String(n===i));p.tabIndex=n===i?0:-1});cur=i;if(byHand&&small())picks[i].scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});phase='go';t0=0;size();kick();clock()}
function clock(){clearTimeout(timer);if(!held&&seen&&!document.hidden)timer=setTimeout(function(){show(cur+1)},HOLD)}
picks.forEach(function(p,i){p.onclick=function(){show(i,true)};p.onkeydown=function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();show(cur+d,true);picks[cur].focus()}}});
var hb=$('#hold');function mark(){hb.setAttribute('aria-label',held?'Start the show':'Stop the show');hb.innerHTML=held?'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'}hb.onclick=function(){held=!held;mark();clock()};mark();
stage.addEventListener('focusin',function(){clearTimeout(timer)});stage.addEventListener('focusout',clock);
addEventListener('resize',function(){size();kick()});document.addEventListener('visibilitychange',function(){if(!document.hidden){t0=0;kick()}clock()});
new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen){t0=0;kick()}clock()},{threshold:.15}).observe(stage);
size();color();clock();
/* bright and dark */
var wp=$('#wipe');if(wp)$('input',wp).oninput=function(){wp.style.setProperty('--x',this.value+'%')};
/* clips play only while they can be seen */
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!still.matches){var p=v.play();p&&p.catch(function(){})}else v.pause()})},{threshold:.25});all('video').forEach(function(v){io.observe(v)});
/* up up down down */
var code='ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a'.split(','),at=0;addEventListener('keydown',function(e){at=e.key===code[at]?at+1:(e.key===code[0]?1:0);if(at===code.length){at=0;var n=0,iv=setInterval(function(){$('#eye').click();if(++n>=6)clearInterval(iv)},260)}});
})();
