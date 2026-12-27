/* A week of medicines on paper: what the label says, with boxes to tick. Nothing typed leaves this page, and it knows nothing about medicines. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},box=$('meds'),count=0;
var PARTS=[['Morning',480],['Noon',720],['Evening',1080],['Bedtime',1320]],DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],LONG=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function el(t,c,s){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e}
function field(label,id,type,max,hint){var d=el('div'),l=el('label','',label),i=el('input','field');l.htmlFor=i.id=id;i.type=type;if(max)i.maxLength=max;if(hint)i.placeholder=hint;d.append(l,i);return d}
function picks(legend,list,name,on){
 var f=el('fieldset','wide'),p=el('div','picks');f.append(el('legend','',legend),p);
 list.forEach(function(x,k){var l=el('label'),i=el('input');i.type='checkbox';i.dataset[name]=k;i.checked=on;i.setAttribute('aria-label',name==='day'?LONG[k]:x);l.append(i,x);p.append(l)});return f;
}
function add(focus){
 var n=++count,f=el('form','tool-form tool-form-3 med');f.noValidate=true;f.autocomplete='off';
 var h=el('h3','wide');f.append(h);
 f.append(field('Medicine','m'+n,'text',80,'as on the label'),field('How much','a'+n,'text',80,'1 tablet, 5 mL'),field('Note (optional)','n'+n,'text',100,'with food'));
 f.append(picks('When',PARTS.map(function(p){return p[0]}),'part',false));
 f.append(field('Or at this time','t'+n,'time'),field('And at','u'+n,'time'),field('And at','v'+n,'time'));
 f.append(picks('On which days',DAYS,'day',true));
 var r=el('button','button outline','Remove');r.type='button';r.addEventListener('click',function(){f.remove();number();show();$('mdsay').textContent='Medicine removed.';$('add').focus()});
 var w=el('div','wide');w.append(r);f.append(w);f.addEventListener('submit',function(e){e.preventDefault()});box.append(f);number();if(focus)f.querySelector('input').focus();
}
function number(){var all=box.querySelectorAll('.med');all.forEach(function(f,i){f.querySelector('h3').textContent='Medicine '+(i+1);f.setAttribute('aria-label','Medicine '+(i+1));f.querySelector('button').setAttribute('aria-label','Remove medicine '+(i+1));f.querySelector('button').parentNode.hidden=all.length<2})}
function clock(v){var p=v.split(':'),h=+p[0];return (h%12||12)+':'+p[1]+(h<12?' AM':' PM')}
/* meds: [{name, amount, note, parts:[0..3], times:['08:30'], days:[true x 7]}] -> [{when, at, items:[…]}] in the order of the day */
function plan(meds){
 var by={};
 meds.forEach(function(m){
  var at=m.parts.map(function(k){return [PARTS[k][0],PARTS[k][1]-.5]}).concat(m.times.filter(function(v,i,a){return v&&a.indexOf(v)===i}).map(function(v){var p=v.split(':');return [clock(v),+p[0]*60+ +p[1]]}));
  if(!at.length)at=[['When?',9999]];
  at.forEach(function(x){(by[x[0]]=by[x[0]]||{when:x[0],at:x[1],items:[]}).items.push(m)});
 });
 return Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return a.at-b.at});
}
window.medicines={plan:plan};
function read(){
 return [].map.call(box.querySelectorAll('.med'),function(f){
  var v=f.querySelectorAll('input.field'),on=function(n){return [].filter.call(f.querySelectorAll('[data-'+n+']'),function(i){return i.checked}).map(function(i){return +i.dataset[n]})},d=on('day');
  return {name:v[0].value.trim(),amount:v[1].value.trim(),note:v[2].value.trim(),parts:on('part'),times:[v[3].value,v[4].value,v[5].value],days:DAYS.map(function(_,k){return d.indexOf(k)>=0})};
 }).filter(function(m){return m.name||m.amount||m.note});
}
function show(){
 var s=$('sheet'),meds=read(),w=$('week').value?new Date($('week').value+'T12:00'):null,first=w&&!isNaN(w)?(w.getDay()+6)%7:0,who=$('who').value.trim();s.textContent='';
 if(w&&isNaN(w))w=null;
 s.append(el('h3','',who?'Medicines for '+who:'My medicines'));
 var order=DAYS.map(function(_,i){return (first+i)%7}),t=el('table'),h=el('thead'),tr=el('tr');
 var line=el('p','meds-line',w?'Week of '+w.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'Week of');if(!w)line.append(el('span','blank'));s.append(line);
 ['When','Medicine and amount'].forEach(function(x){var c=el('th','',x);c.scope='col';tr.append(c)});
 order.forEach(function(k,i){var c=el('th','d',DAYS[k]);c.scope='col';if(w){var d=new Date(w);d.setDate(d.getDate()+i);c.append(el('small','',(d.getMonth()+1)+'/'+d.getDate()))}tr.append(c)});
 h.append(tr);t.append(h);
 /* the time stands in every line: a list that goes on to the next page still says when */
 var row=function(b,when,m){
  var r=el('tr'),c=el('th','when',when);c.scope='row';r.append(c);
  var i=el('td','what');if(m){i.append(el('strong','',m.name||' '));if(m.amount)i.append(el('span','',m.amount));if(m.note)i.append(el('em','',m.note))}r.append(i);
  order.forEach(function(k){var c=el('td','d');if(!m||m.days[k]){var x=el('i','tick');c.append(x)}else c.append(el('span','no','—'));r.append(c)});b.append(r);
 };
 if(meds.length)plan(meds).forEach(function(g){var b=el('tbody');g.items.forEach(function(m){row(b,g.when,m)});t.append(b)});
 else{var b=el('tbody');for(var i=0;i<9;i++)row(b,'',null);t.append(b)}
 s.append(t);var ph=$('phone').value.trim();s.append(el('p','meds-foot',(ph?'Doctor or pharmacy: '+ph+'\n':'')+'Check this sheet against the labels. Questions? Ask your pharmacist or doctor.'));
 var open=meds.filter(function(m){return !m.parts.length&&!m.times.some(Boolean)}),none=meds.filter(function(m){return m.days.indexOf(true)<0});
 $('mdsay').textContent=open.length?'No time picked yet for: '+open.map(function(m){return m.name||m.amount||m.note}).join(', ')+'.':none.length?'No day picked for: '+none.map(function(m){return m.name||m.amount||m.note}).join(', ')+'.':'';
}
$('add').addEventListener('click',function(){add(true);show()});
$('print').addEventListener('click',function(){window.print()});
[$('md'),box].forEach(function(f){f.addEventListener('input',show);f.addEventListener('change',show)});
$('md').addEventListener('submit',function(e){e.preventDefault()});
add(false);show();
})();
