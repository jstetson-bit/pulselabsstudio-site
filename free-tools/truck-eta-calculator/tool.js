/* When a truck gets there, with the breaks and the nights the hours of service ask for (49 CFR 395.3, freight). Everything stays in this page. All times are minutes in here. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
/* "8:30", "8.5", "8,5", "8h30", "8" -> minutes; "" -> 0; nonsense -> null */
function minutes(t){
 t=String(t).trim().toLowerCase().replace(/\s/g,'');if(!t)return 0;
 var m=/^(\d{1,2})(?::|h)([0-5]\d)m?$/.exec(t),r;
 if(m)r=+m[1]*60+ +m[2];else if(/^\d{1,2}h$/.test(t))r=parseInt(t,10)*60;else if(/^(\d{1,2}([.,]\d{0,2})?|[.,]\d{1,2})$/.test(t))r=Math.round(parseFloat(t.replace(',','.'))*60);else return null;
 return r;
}
/* miles, mph, drive and window: minutes left on the clocks; since: minutes driven since the last half hour off; stops: minutes a day.
   steps: [what, from, minutes, miles left after it]; at: minutes from the start to the door */
function trip(miles,mph,drive,window_,since,stops){
 var left=miles/mph*60,t=0,steps=[],nights=0,breaks=0,driven=0,guard=0,E=1e-6,go=function(what,m){steps.push([what,t,m,Math.max(0,left)*mph/60]);t+=m};
 function off(){go('off',600);nights++;drive=660;window_=840;since=0;stop()}
 function stop(){if(stops>0){go('stops',stops);window_-=stops}}
 if(left>E&&Math.min(drive,window_)>E)stop();
 while(left>E&&guard++<200){
  var can=Math.min(drive,window_,480-since);
  if(can>E){var d=Math.min(can,left);left-=d;driven+=d;drive-=d;window_-=d;since+=d;steps.push(['drive',t,d,Math.max(0,left)*mph/60]);t+=d;continue}
  var gain=Math.min(drive,window_-30);   // half an hour off is worth it when more than that comes after it, or the door does
  if(gain>E&&(gain>30+E||gain>=left-E)){go('break',30);breaks++;window_-=30;since=0;continue}
  if(stops>=840-E&&nights)return null;
  off();
 }
 return guard>=200?null:{at:t,steps:steps,nights:nights,breaks:breaks,driven:driven};
}
window.trucketa={minutes:minutes,trip:trip};
var clock=function(m){m=Math.round(m);return Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')},few=function(n,one,many){return (n===1?'one '+one:n+' '+many)},num=function(n){return Math.round(n).toLocaleString('en-US')};
var time={hour:'numeric',minute:'2-digit'},long=function(d){return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+' at '+d.toLocaleTimeString('en-US',time)},brief=function(d){return d.toLocaleDateString('en-US',{weekday:'short'})+' '+d.toLocaleTimeString('en-US',time)};
function show(){
 var bad='',mark=function(id,wrong,say){$(id).setAttribute('aria-invalid',wrong);if(wrong&&!bad)bad=say},number=function(id,lo,hi,say){var e=$(id),t=e.value.trim(),v=t===''?(lo>0?NaN:0):Number(t);mark(id,e.validity.badInput||!isFinite(v)||v<lo||v>hi,say);return v},hours=function(id,most,say){var v=minutes($(id).value);mark(id,v===null||v>most,say);return v};
 var miles=number('miles',0,1e4,'Check the miles.'),mph=number('speed',1,90,'Check the average speed, 1 to 90.'),start=new Date($('start').value);mark('start',isNaN(start),'Type when you leave.');
 var drive=hours('drive',660,'Driving hours: like 8:30, 11 at most.'),win=hours('window',840,'Left of your 14: like 8:30, 14 at most.'),since=hours('since',480,'Driven since your last break: like 4:30, 8 at most.'),stops=number('stops',0,600,'Check the minutes for stops, 600 at most.');
 var appt=$('appt').value?new Date($('appt').value):null,r=bad?null:trip(miles,mph,drive,win,since,stops);if(!bad&&!r)bad='That never gets there. Check speed and stops.';
 if($('etbad').textContent!==bad)$('etbad').textContent=bad;
 $('etrows').textContent='';
 if(bad){$('etbig').textContent='No result yet';$('etmore').textContent='';return}
 var zone=+$('zone').value*36e5,end=new Date(start.getTime()+Math.round(r.at)*6e4),there=new Date(end.getTime()+zone),more=[];
 $('etbig').textContent=long(there);
 var parts=[clock(r.driven)+' of driving'];if(r.breaks)parts.push(few(r.breaks,'30-minute break','30-minute breaks'));if(r.nights)parts.push(few(r.nights,'night of 10 hours','nights of 10 hours'));
 more.push(parts.join(', ')+'.');if(zone)more.push('That is '+brief(end)+' by your clock.');
 if(appt&&!isNaN(appt)){var gap=Math.round((appt-there)/6e4);more.push(gap>=0?(gap?clock(gap)+' before the appointment.':'Right at the appointment.'):clock(-gap)+' after the appointment.')}
 $('etmore').textContent=more.join(' ');
 var WHAT={stops:'Stops',break:'30-minute break',off:'10 hours off'};
 r.steps.map(function(s){return [new Date(start.getTime()+s[1]*6e4),s[0]==='drive'?'Drive '+clock(s[2]):WHAT[s[0]]+(s[0]==='stops'?', '+clock(s[2]).replace('0 h ',''):''),num(s[3])]}).concat([[end,'There',0]]).forEach(function(row,i,all){
  var tr=document.createElement('tr');[brief(row[0]),row[1],String(row[2])].forEach(function(x,c){var e=document.createElement(c?'td':'th');if(!c)e.scope='row';e.textContent=x;tr.append(e)});if(i===all.length-1)tr.className='pick';$('etrows').append(tr)});
}
$('et').addEventListener('input',show);$('et').addEventListener('submit',function(e){e.preventDefault()});
var now=new Date(),p=function(x){return ('0'+x).slice(-2)};now.setMinutes(Math.ceil(now.getMinutes()/15)*15,0,0);
$('start').value=now.getFullYear()+'-'+p(now.getMonth()+1)+'-'+p(now.getDate())+'T'+p(now.getHours())+':'+p(now.getMinutes());show();
})();
