/* Detention time: what they owe, and an invoice as a PDF made right here. Nothing typed leaves this page. Times are minutes, money is cents. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
/* step: 0 to the minute, 15/30/60 each one begun, -60 full hours only. cap: cents or null */
function owed(stay,free,rate,step,cap){
 var over=Math.max(0,stay-free),billed=step>0?Math.ceil(over/step)*step:step<0?Math.floor(over/60)*60:over,sum=Math.round(rate*billed/60);
 return {stay:stay,over:over,billed:billed,sum:cap!=null&&sum>cap?cap:sum,capped:cap!=null&&sum>cap};
}
var money=function(c){return (c/100).toLocaleString('en-US',{style:'currency',currency:'USD'})};
var span=function(m){var h=Math.floor(m/60),r=m%60;return h?h+' h'+(r?' '+r+' min':''):r+' min'};
var stamp=function(d){return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})+', '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})};

/* A small PDF, letter size, with the two Helvetica cuts every reader has. */
var REG=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
var BOLD=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
var MORE={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
function code(ch){var c=ch.codePointAt(0);return c>=32&&c<127||c>=160&&c<256?c:MORE[c]||0}
function width(s,size,bold){var t=bold?BOLD:REG,n=0;Array.from(s).forEach(function(ch){var c=code(ch);if(c>=192){var b=ch.normalize('NFD').charCodeAt(0);c=b<127?b:0}n+=c>=32&&c<127?t[c-32]:600});return n*size/1000}
function wrap(s,size,bold,room){
 var out=[];s.split('\n').forEach(function(l){
  var cur='';l.trim().split(/\s+/).forEach(function(w){
   var t=cur?cur+' '+w:w;if(width(t,size,bold)<=room){cur=t;return}
   if(cur)out.push(cur);cur='';Array.from(w).forEach(function(ch){if(width(cur+ch,size,bold)>room){out.push(cur);cur=''}cur+=ch});
  });if(cur)out.push(cur);
 });return out;
}
function pdf(v){
 var pages=[],ops,y,L=54,R=558,missing={};
 var esc=function(s){return Array.from(s).map(function(ch){var c=code(ch);if(!c){missing[ch]=1;c=63}return c===40||c===41||c===92?'\\'+String.fromCharCode(c):c>126?'\\'+('00'+c.toString(8)).slice(-3):String.fromCharCode(c)}).join('')};
 var page=function(){ops=[];pages.push(ops);y=738};
 var text=function(s,x,size,bold,right){ops.push('BT /F'+(bold?2:1)+' '+size+' Tf '+(right?x-width(s,size,bold):x).toFixed(2)+' '+y.toFixed(2)+' Td ('+esc(s)+') Tj ET')};
 var line=function(at,w){ops.push(w+' w '+L+' '+at.toFixed(2)+' m '+R+' '+at.toFixed(2)+' l S')};
 var need=function(h){if(y-h<54)page()};
 page();text(v.title,L,24,1);y-=14;line(y,1.5);y-=24;
 var top=y,low=y,col=function(x,room,head,body){y=top;text(head,x,9,1);y-=15;wrap(body,11,0,room).forEach(function(l){text(l,x,11);y-=14.5});low=Math.min(low,y)};
 col(L,230,'FROM',v.from||' ');col(306,252,'BILL TO',v.to||' ');y=low-14;
 v.rows.forEach(function(r){var ls=wrap(r[1]||' ',11,0,330);need(ls.length*14.5+12);text(r[0],L,11,1);(ls.length?ls:[' ']).forEach(function(l){text(l,214,11);y-=14.5});line(y+5,.5);y-=9});
 need(60);y-=14;text(v.totalname,L,16,1);text(v.total,R,20,1,1);y-=12;line(y,1.5);y-=26;
 if(v.note)wrap(v.note,11,0,R-L).forEach(function(l){need(20);text(l,L,11);y-=14.5});
 need(70);y-=40;line(y,.5);y-=13;text('Times confirmed by: name, signature, date',L,9);
 var objs=['<</Type/Catalog/Pages 2 0 R/Lang(en-US)>>','','<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>','<</Title('+esc(v.title)+')>>'],kids=[];
 pages.forEach(function(p){var s=p.join('\n');objs.push('<</Length '+s.length+'>>stream\n'+s+'\nendstream');objs.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents '+objs.length+' 0 R>>');kids.push(objs.length+' 0 R')});
 objs[1]='<</Type/Pages/Count '+kids.length+'/Kids['+kids.join(' ')+']>>';
 var out='%PDF-1.4\n',at=[];objs.forEach(function(o,i){at.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 var x=out.length;out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+at.map(function(a){return ('000000000'+a).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size '+(objs.length+1)+'/Root 1 0 R/Info 5 0 R>>\nstartxref\n'+x+'\n%%EOF\n';
 return {data:out,missing:Object.keys(missing)};
}
window.detention={owed:owed,pdf:pdf};

var now=null;
function read(){
 var a=new Date($('in').value),b=new Date($('out').value),f=$('free').valueAsNumber,r=$('rate').valueAsNumber,c=$('cap').value===''&&!$('cap').validity.badInput?null:$('cap').valueAsNumber,bad='',at='';
 if(isNaN(a)){bad='Type when you arrived, date and time.';at='in'}else if(isNaN(b)){bad='Type when you left, date and time.';at='out'}
 else if(b<a){bad='You left before you arrived. Look at the dates.';at='out'}
 else if(!(f>=0&&f<=240)){bad='Type the free hours as a number, 0 when there are none.';at='free'}
 else if(!(r>=0&&r<=10000)){bad='Type the price an hour as a number.';at='rate'}
 else if(c!==null&&!(c>=0)){bad='Type the most it can be as a number, or leave it empty.';at='cap'}
 ['in','out','free','rate','cap'].forEach(function(i){$(i).setAttribute('aria-invalid',i===at)});
 if($('dtbad').textContent!==bad)$('dtbad').textContent=bad;
 if(bad)return null;
 var free=Math.round(f*60),o=owed(Math.round((b-a)/60000),free,Math.round(r*100),+$('step').value,c===null?null:Math.round(c*100));
 o.free=free;o.rate=Math.round(r*100);o.cap=c===null?null:Math.round(c*100);o.a=a;o.b=b;o.from=new Date(a.getTime()+free*60000);return o;
}
function rows(o){
 var counted=$('step').value==='0'?'':', '+$('step').selectedOptions[0].textContent;
 return [['Arrived',stamp(o.a)],['Left',stamp(o.b)],['Time there',span(o.stay)],['Free time',span(o.free)],['Detention time',span(o.billed)+(counted&&o.over?counted:'')],['Price an hour',money(o.rate)]].concat(o.capped?[['Agreed most',money(o.cap)]]:[]);
}
function el(t,c,s){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e}
function invoice(o){
 var d=$('date').value?new Date($('date').value+'T12:00'):null,v=function(i){return $(i).value.trim()};
 return {title:'Detention invoice'+(v('num')?' '+v('num'):''),from:v('fromwho'),to:v('towho'),totalname:'Amount due',total:money(o.sum),note:v('note'),
  rows:[['Invoice date',d&&!isNaN(d)?d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):''],['Load number',v('load')],['Where',v('place')]].filter(function(r){return r[1]}).concat(rows(o))};
}
function show(){
 var o=now=read(),t=$('dtrows'),s=$('sheet');t.textContent='';s.textContent='';$('ivsay').textContent='';$('save').disabled=$('print').disabled=!o;
 if(!o){$('dtbig').textContent='No result yet';$('dtmore').textContent='';return}
 $('dtbig').textContent=o.billed?'They owe '+money(o.sum):'Nothing owed yet';
 $('dtmore').textContent=o.billed?span(o.billed)+' of detention at '+money(o.rate)+' an hour'+(o.capped?', held at the most you agreed on.':'.'):o.over?'Less than one full hour over the free time.':'You were there '+span(o.stay)+', and '+span(o.free)+' are free.';
 [['Time there',span(o.stay)],['Free time ended',stamp(o.from)],['Over the free time',span(o.over)],['Counted',span(o.billed)]].forEach(function(r){var tr=el('tr'),h=el('th','',r[0]);h.scope='row';tr.append(h,el('td','',r[1]));t.append(tr)});
 var v=invoice(o),two=el('div','sheet-two'),tb=el('table'),b=el('tbody');
 [['From',v.from],['Bill to',v.to]].forEach(function(x){var c=el('div');c.append(el('h4','',x[0]),el('p','',x[1]||' '));two.append(c)});
 v.rows.forEach(function(r){var tr=el('tr'),h=el('th','',r[0]);h.scope='row';tr.append(h,el('td','',r[1]));b.append(tr)});tb.append(b);
 var sum=el('p','sheet-sum');sum.append(el('span','',v.totalname),el('strong','',v.total));
 s.append(el('h3','',v.title),two,tb,sum);if(v.note)s.append(el('p','sheet-note',v.note));s.append(el('p','sheet-sign','Times confirmed by: name, signature, date'));
}
$('save').addEventListener('click',function(){
 if(!now)return;var r=pdf(invoice(now));
 if(r.missing.length){$('ivsay').textContent='The PDF can’t show these letters: '+r.missing.join(' ')+'. Press Print and choose “Save as PDF” there: that way every letter works.';return}
 var b=new Uint8Array(r.data.length);for(var i=0;i<b.length;i++)b[i]=r.data.charCodeAt(i);
 var a=el('a'),name=($('num').value||$('load').value||'').trim().replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'');
 a.href=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));a.download='detention-invoice'+(name?'-'+name:'')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);
 $('ivsay').textContent='Saved as '+a.download+' in your downloads.';
});
$('print').addEventListener('click',function(){window.print()});
var p=function(x){return ('0'+x).slice(-2)},t=new Date(),today=t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate());
$('in').value=today+'T08:00';$('out').value=today+'T12:30';$('date').value=today;
['dt','iv'].forEach(function(f){$(f).addEventListener('input',show);$(f).addEventListener('change',show);$(f).addEventListener('submit',function(e){e.preventDefault()})});
show();
})();
