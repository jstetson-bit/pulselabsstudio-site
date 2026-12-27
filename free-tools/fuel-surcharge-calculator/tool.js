/* Fuel surcharge: by miles a gallon, and by a step table. Prices are counted in tenths of a cent, so that a step is a step. Everything stays in this page. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},N=window.numbers,money=N.money,MOST=120;
var t3=function(n){return Math.round(n*1000)};
/* cents a mile; begun: a step counts as soon as it is begun, otherwise when it is full */
function surcharge(x,begun){
 var over=t3(x.today)-t3(x.base),step=t3(x.step),up=Math.max(0,over),n=begun?Math.ceil(up/step):Math.floor(up/step),exact=up/10/x.mpg,table=n*x.cents;
 return {over:over/10,exact:exact,exactLoad:exact*x.miles/100,n:n,table:table,tableLoad:table*x.miles/100};
}
/* the line of the table for n steps: from, to, cents */
function line(x,n,begun){var b=t3(x.base),s=t3(x.step);return begun?[n?b+(n-1)*s+1:0,b+n*s,n*x.cents]:[n?b+n*s:0,b+(n+1)*s-1,n*x.cents]}
window.surcharge={surcharge:surcharge,line:line};
var price=function(n){return '$'+(n/1000).toFixed(3)},few=function(n){return n.toLocaleString('en-US',{maximumFractionDigits:2})},cents=function(n){return few(n)+(few(n)==='1'?' cent':' cents')},span=function(l){return l[0]?price(l[0])+' to '+price(l[1]):'up to '+price(l[1])};
var F=[['base','the base price',.001,50,1],['today','today’s price',.001,50,1],['miles','the miles',0,2e4],['mpg','the miles a gallon, more than 0',.1,50,1],['step','the step, at least a tenth of a cent',.001,10,1],['cents','the cents a mile for a step',0,100]];
function show(){
 var none=$('base').value.trim()===''&&!$('base').validity.badInput,x=N.read(F),bad=none?'':x.bad;if(none)$('base').setAttribute('aria-invalid',false);
 var begun=$('begun').checked,byTable=$('bytable').checked;N.say('fsbad',bad);$('print').disabled=!!(bad||none);
 if(bad||none){N.say('fsbig',none?'What is your base price?':'No result yet');N.say('fsmore',none?'It stands in your contract or rate confirmation. Type it in the first box.':'');$('fsrows').textContent=$('fstable').textContent=$('fssheet').textContent='';$('fsnear').hidden=true;return}
 var r=surcharge(x,begun),c=byTable?r.table:r.exact,load=byTable?r.tableLoad:r.exactLoad;
 if(r.over<=0){N.say('fsbig','No surcharge');N.say('fsmore',r.over<0?'Today’s price is '+cents(-r.over)+' under the base. Some contracts take money off then: look in yours.':'Today’s price is the base price.')}
 else{N.say('fsbig',money(load)+' for the load');N.say('fsmore','That is '+cents(c)+' a mile for '+few(x.miles)+' miles. Fuel is '+cents(r.over)+' a gallon over the base.')}
 N.rows($('fsrows'),[['By miles a gallon',cents(r.exact)+' a mile',money(r.exactLoad)],['By the table',cents(r.table)+' a mile',money(r.tableLoad)]],function(i){return i===(byTable?1:0)});
 var from=Math.max(0,r.n-3),near=[],all=[],i;for(i=from;i<=r.n+3;i++)near.push([span(line(x,i,begun)),cents(line(x,i,begun)[2])]);
 $('fsnear').hidden=false;N.rows($('fstable'),near,function(k){return k+from===r.n});
 var last=Math.max(r.n+10,59),first=Math.max(0,last-MOST+1),s=$('fssheet'),cols=N.el('div',null,'sheet-cols');s.textContent='';
 for(i=first;i<=last;i++)all.push([span(line(x,i,begun)),few(line(x,i,begun)[2])]);
 for(i=0;i<3;i++){var t=N.el('table'),h=N.el('thead'),b=N.el('tbody'),tr=N.el('tr'),k=Math.ceil(all.length/3);['Fuel, a gallon','Cents a mile'].forEach(function(a){var e=N.el('th',a);e.scope='col';tr.append(e)});h.append(tr);N.rows(b,all.slice(i*k,(i+1)*k));t.append(h,b);cols.append(t)}
 s.append(N.el('h3','Fuel surcharge table'),N.el('p','Base price '+price(t3(x.base))+' a gallon, from the contract. Every '+cents(t3(x.step)/10)+' over it add '+cents(x.cents)+' a mile, '+(begun?'as soon as a step is begun.':'when the step is full.')),cols);
}
N.start('fuel-surcharge',$('fs'),show);
})();
