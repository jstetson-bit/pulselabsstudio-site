/* 70 hours in 8 days, 60 in 7: what is left today and what comes back at midnight. Everything stays in this page. All hours are minutes in here. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
/* "8:30", "8.5", "8,5", "8h30", "8" -> minutes; "" -> 0; nonsense or more than a day -> null */
function minutes(t){
 t=String(t).trim().toLowerCase().replace(/\s/g,'');if(!t)return 0;
 var m=/^(\d{1,2})(?::|h)([0-5]\d)m?$/.exec(t),r;
 if(m)r=+m[1]*60+ +m[2];else if(/^\d{1,2}h$/.test(t))r=parseInt(t,10)*60;else if(/^(\d{1,2}([.,]\d{0,2})?|[.,]\d{1,2})$/.test(t))r=Math.round(parseFloat(t.replace(',','.'))*60);else return null;
 return r<=1440?r:null;
}
function clock(m){m=Math.round(m);return Math.floor(m/60)+':'+('0'+m%60).slice(-2)}
/* days: minutes on duty, oldest first, today last: 8 of them for 70 hours, 7 for 60. before: how many of the oldest lie before a finished restart. plan: minutes for each day from tomorrow.
   next: for each midnight what falls out of the window and what the new day starts with. Nobody plans more than there is. */
function recap(limit,days,before,plan){
 var n=limit===70*60?8:7,all=days.slice(-n).map(function(m,i){return i<before?0:m}),sum=function(a){return a.reduce(function(x,y){return x+y},0)},used=sum(all),next=[];
 for(var k=1;k<=7;k++){
  var gone=all[all.length-n],start=Math.max(0,limit-sum(all.slice(-(n-1))));
  next.push({back:gone,start:start});all.push(Math.min(plan,start));
 }
 return {used:used,left:Math.max(0,limit-used),over:Math.max(0,used-limit),next:next};
}
function restart(date){return new Date(date.getTime()+34*3600e3)}
window.recap={minutes:minutes,recap:recap,restart:restart};

var now=new Date(),day=function(k){return new Date(now.getFullYear(),now.getMonth(),now.getDate()+k)};
var name=function(k){return k===0?'Today':day(k).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
var limit=function(){return +document.querySelector('[name=limit]:checked').value};
function fields(){
 var n=limit()===70?8:7,box=$('rcdays'),had={},picked=$('restart').value;
 box.querySelectorAll('input').forEach(function(i){had[i.dataset.k]=i.value});box.textContent='';
 for(var k=-(n-1);k<=0;k++){
  var l=document.createElement('label'),s=document.createElement('span'),i=document.createElement('input');
  s.textContent=name(k);i.className='field';i.id='d'+-k;i.dataset.k=k;i.inputMode='text';i.placeholder='0';i.maxLength=6;i.value=had[k]||'';if(k===0)l.className='today';
  l.append(s,i);box.append(l);
 }
 var r=$('restart');r.textContent='';r.add(new Option('No',''));for(k=0;k>=-(n-1);k--)r.add(new Option('Yes, it ended '+(k?name(k):'today'),k));
 r.value=picked;if(r.selectedIndex<0)r.value='';
}
function show(){
 var L=limit(),n=L===70?8:7,inputs=[].slice.call($('rcdays').querySelectorAll('input')),wrong='',before=$('restart').value===''?0:n-1+ +$('restart').value;
 var days=inputs.map(function(i,at){var m=minutes(i.value),out=at<before;i.disabled=out;i.parentNode.classList.toggle('out',out);i.setAttribute('aria-invalid',m===null&&!out);if(m===null&&!out)wrong=wrong||i.parentNode.firstChild.textContent;return m||0});
 var plan=minutes($('plan').value);$('plan').setAttribute('aria-invalid',plan===null);
 var bad=wrong?wrong+': type hours like 8:30 or 8.5, 24 at most.':plan===null?'Type the hours you expect like 8:30 or 8.5, 24 at most.':'';
 if($('rcbad').textContent!==bad)$('rcbad').textContent=bad;
 $('rcnext').textContent='';
 if(bad){$('rcbig').textContent='No result yet';$('rcmore').textContent='';$('rcnote').textContent='';return}
 var r=recap(L*60,days,before,plan);
 $('rcbig').textContent=clock(r.left)+' left today';
 $('rcmore').textContent=r.over?'You are '+clock(r.over)+' over the '+L+' hours. No driving until enough comes back or a restart is done.':clock(r.used)+' of '+L+' hours used in the last '+n+' days, today included.';
 r.next.forEach(function(x,i){
  var tr=document.createElement('tr');[name(i+1),x.back?'+'+clock(x.back):'0:00',clock(x.start)].forEach(function(t,c){var e=document.createElement(c?'td':'th');if(!c)e.scope='row';e.textContent=t;tr.append(e)});$('rcnext').append(tr);
 });
 $('rcnote').textContent=(plan?'With '+clock(plan)+' of work each day from tomorrow, or what is left when that is less. ':'If you don’t work from tomorrow on. Type the hours you expect to see it with work. ')+'Only the weekly limit: 11 hours of driving, the 14-hour window and the 30-minute break count too.';
}
function rest(){
 var v=$('off').value,d=v&&new Date(v);if(!d||isNaN(d)){$('rsout').textContent='Type when you went off duty.';return}
 var e=restart(d);$('rsout').textContent='Done '+e.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+' at '+e.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})+', if you do no work before that. Then you have the full '+limit()+' hours again.';
}
$('rc').addEventListener('input',function(e){if(e.target.name==='limit'){fields();rest()}show()});
$('rc').addEventListener('submit',function(e){e.preventDefault()});$('rs').addEventListener('submit',function(e){e.preventDefault()});
$('off').addEventListener('input',rest);
fields();
var p=function(x){return ('0'+x).slice(-2)};$('off').value=now.getFullYear()+'-'+p(now.getMonth()+1)+'-'+p(now.getDate())+'T'+p(now.getHours())+':00';
show();rest();
})();
