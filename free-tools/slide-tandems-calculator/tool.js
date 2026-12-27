/* Sliding the trailer tandems: which way, how many holes, what drives and tandems weigh after it. Everything stays in this page.
   The trailer rests on the kingpin and on the middle of its tandems. What lies on the tandems, less the running gear that rides along, times that distance stays the same. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},GEAR=5000,DRIVES=34000,MOST=30;
/* n holes: above 0 = forward, toward the tractor; h = inches between holes; feet = kingpin to the middle of the tandems */
function after(d,t,n,h,feet){var L=feet*12,S=Math.max(0,t-GEAR),more=S*L/(L-n*h)-S;return {n:n,drives:d-more,tandems:t+more}}
/* the fewest holes that make both legal with a little room; all that do */
function slide(d,t,h,feet,limit){
 var list=[],n;for(n=-MOST;n<=MOST;n++)list.push(after(d,t,n,h,feet));
 var room=function(x){return Math.min(DRIVES-x.drives,limit-x.tandems)},good=list.filter(function(x){return room(x)>=0}),near=function(a,b){return Math.abs(a.n)-Math.abs(b.n)};
 var easy=good.filter(function(x){return room(x)>=100}).sort(near),pick=good.filter(function(x){return x.n===0})[0]||easy[0]||good.slice().sort(near)[0]||null;
 var best=list.slice().sort(function(a,b){return room(b)-room(a)||near(a,b)})[0];
 return {pick:pick,best:best,good:good.map(function(x){return x.n}),over:d+t-DRIVES-limit};
}
window.tandems={after:after,slide:slide};
var lb=function(x){return Math.round(x/10)*10},say=function(x){return lb(x).toLocaleString('en-US')+' lb'},holes=function(n){n=Math.abs(n);return n+(n===1?' hole':' holes')},way=function(n){return n>0?'forward':'back'};
var F=[['drives','the weight on the drives',0,9e4,1],['tandems','the weight on the tandems',0,9e4,1],['steer','the weight on the steer axle',0,3e4,0],['king','the distance from the kingpin, 20 to 50 feet',20,50,0]];
function truck(n){   /* from the side, nose to the left: the tandems move under the trailer */
 var x=250-Math.max(-7,Math.min(7,n))*7,w=function(cx){return '<circle cx="'+cx+'" cy="108" r="11" fill="var(--iron-b)" stroke="currentColor" stroke-width="2"/>'};
 return '<svg viewBox="0 0 330 130" role="img" aria-label="'+(n?'The tandems go '+way(n):'The tandems stay')+'"><path d="M84 30h228l6 6v52l-6 6H84l-6-6V36z" fill="var(--iron-b)" stroke="currentColor" stroke-width="2"/><path d="M20 96V62l12-22h30l6 6v50z" fill="var(--edge-b)" stroke="currentColor" stroke-width="2"/><path d="M34 60l7-13h16v13z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 96h98" stroke="currentColor" stroke-width="3"/>'+w(30)+w(80)+w(104)+'<path d="M'+(x-22)+' 96h44" stroke="var(--accent)" stroke-width="6"/>'+w(x-12)+w(x+12)
 +(n?'<path d="M'+(n>0?(x-68)+' 78l16-10v6h20v8h-20v6z':(x+68)+' 78l-16-10v6h-20v8h20v6z')+'" transform="translate(0 -14)" fill="var(--accent)"/>':'')+'</svg>';
}
function show(){
 var x={},bad='';
 F.forEach(function(f){var e=$(f[0]),t=e.value.trim(),v=t===''?null:Number(t),wrong=e.validity.badInput||(v===null?!!f[4]:!isFinite(v)||v<f[2]||v>f[3]);x[f[0]]=v;e.setAttribute('aria-invalid',wrong);if(wrong&&!bad)bad='Check '+f[1]+'.'});
 var h=+document.querySelector('[name=hole]:checked').value,limit=+$('kind').value,feet=x.king||40;
 if(!bad&&x.tandems<GEAR)bad='Tandems under 5,000 lb? Check the ticket.';
 if($('stbad').textContent!==bad)$('stbad').textContent=bad;
 $('strows').textContent='';$('stpic').textContent='';
 if(bad){$('stbig').textContent='No result yet';$('stmore').textContent='';return}
 var r=slide(x.drives,x.tandems,h,feet,limit),p=r.pick,both=(DRIVES+limit).toLocaleString('en-US'),more=[],t=p||r.best,g=r.good;
 if(p&&p.n===0){$('stbig').textContent='Legal as it is';more.push('Drives '+say(DRIVES-x.drives)+' under, tandems '+say(limit-x.tandems)+' under.')}
 else if(p){$('stbig').textContent='Slide '+holes(p.n)+' '+way(p.n);more.push((p.n>0?'Toward the tractor. ':'Toward the doors. ')+'Then the drives weigh about '+say(p.drives)+' and the tandems '+say(p.tandems)+'.');if(g.length>1)more.push(Math.min.apply(null,g.map(Math.abs))+' to '+Math.max.apply(null,g.map(Math.abs))+' holes are inside the limits.')}
 else if(r.over>0){$('stbig').textContent=say(r.over)+' too much';more.push('Drives and tandems together are over '+both+'. Sliding only moves weight from one to the other: some of the load has to come off.')}
 else{$('stbig').textContent='No hole fits both';more.push('Only '+say(-r.over)+' to spare in all, and one hole moves more than that. Closest: '+(r.best.n?holes(r.best.n)+' '+way(r.best.n):'as it is')+'.')}
 var all=x.steer===null?null:x.steer+x.drives+x.tandems;
 if(all!==null)more.push(all>80000?'All together '+say(all)+': '+say(all-80000)+' over 80,000.':'All together '+say(all)+'.');
 if(x.king!==null&&t){var back=x.king-t.n*h/12+(limit===40000?5:2.04);more.push('Kingpin to the last axle: about '+(Math.round(back*10)/10)+' feet'+(back>40.05?'. California allows 40.':'.'))}
 $('stmore').textContent=more.join(' ');$('stpic').innerHTML=truck(t?t.n:0);
 var dir=t&&t.n?(t.n>0?1:-1):x.drives/DRIVES>=x.tandems/limit?1:-1,end=Math.max(4,Math.min(12,Math.abs(t?t.n:0)+2));
 for(var i=0;i<=end;i++){var a=after(x.drives,x.tandems,dir*i,h,feet),tr=document.createElement('tr');
  [i?i+' '+way(dir):'Now',(a.drives>DRIVES?'over: ':'')+say(a.drives).slice(0,-3),(a.tandems>limit?'over: ':'')+say(a.tandems).slice(0,-3)].forEach(function(s,c){var e=document.createElement(c?'td':'th');if(!c)e.scope='row';e.textContent=s;tr.append(e)});
  if(t&&t.n===dir*i)tr.className='pick';$('strows').append(tr)}
}
$('st').addEventListener('input',show);$('st').addEventListener('submit',function(e){e.preventDefault()});show();
})();
