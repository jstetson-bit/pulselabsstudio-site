/* What a mile costs an owner-operator, and what a loaded one has to bring. Everything stays in this page. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},N=window.numbers,money=N.money;
var MONTH=[['truck','Truck and trailer payment'],['ins','Insurance'],['plates','Plates and permits'],['eld','ELD'],['phone','Phone'],['parking','Parking'],['other','Anything else'],['own','Your own pay']],MILE=[['tires','Tires'],['repair','Repairs and maintenance'],['tolls','Tolls']];
/* items: [id, name, dollars a month], the heaviest first */
function cost(x){
 var items=MONTH.map(function(f){return [f[0],f[1],x[f[0]]]}).concat([['fuel','Fuel',x.miles/x.mpg*x.fuel]],MILE.map(function(f){return [f[0],f[1],x[f[0]]*x.miles]})).filter(function(i){return i[2]>0}).sort(function(a,b){return b[2]-a[2]});
 var total=items.reduce(function(n,i){return n+i[2]},0);
 return {items:items,total:total,mile:total/x.miles,loaded:total/(x.miles-x.empty)};
}
window.costmile={cost:cost};
var num=function(n){return Math.round(n).toLocaleString('en-US')},now=null;
var F=MONTH.map(function(f){return [f[0],f[1].charAt(0).toLowerCase()+f[1].slice(1),0,1e5]}).concat([['miles','the miles a month',1,4e4,1],['empty','the empty miles',0,4e4],['fuel','the price of fuel',0,50],['mpg','your miles a gallon, more than 0',.1,50,1],['tires','tires a mile',0,50],['repair','repairs a mile',0,50],['tolls','tolls a mile',0,50]]);
F[3][1]='the ELD';
function whatif(){
 var m=+$('ifmiles').value,f=+$('iffuel').value;$('ifmilessay').textContent=num(m);$('iffuelsay').textContent=money(f);
 $('ifmiles').setAttribute('aria-valuetext',num(m)+' miles a month');$('iffuel').setAttribute('aria-valuetext',money(f)+' a gallon');
 if(!now){N.say('ifsay','');return}
 var x=Object.assign({},now.x,{miles:m,empty:m*now.x.empty/now.x.miles,fuel:f}),r=cost(x),d=Math.round(r.mile*100)-Math.round(now.r.mile*100);
 N.say('ifsay','A mile costs '+money(r.mile)+', a loaded one has to bring '+money(r.loaded)+'. '+(d?Math.abs(d)+(Math.abs(d)===1?' cent ':' cents ')+(d<0?'less':'more')+' a mile than now.':'The same a mile as now.'));
}
/* the slider starts at the number in the box, also when that lies outside its usual range */
function slider(id,v,lo,hi,step){var s=$(id);s.step=step;s.min=Math.min(lo,v);s.max=Math.max(hi,v);if(Math.abs((v-s.min)/step-Math.round((v-s.min)/step))>1e-6)s.step='any';s.value=v}
function show(){
 var x=N.read(F),bad=x.bad;if(!bad&&x.empty>=x.miles){bad='The empty miles are part of all the miles: they have to be fewer.';$('empty').setAttribute('aria-invalid',true)}
 N.say('cmbad',bad);now=null;$('print').disabled=!!bad;$('take').hidden=!!bad;$('ifmiles').disabled=$('iffuel').disabled=!!bad;
 if(bad){N.say('cmbig','No result yet');N.say('cmmore','');$('cmrows').textContent=$('cmsheet').textContent='';whatif();return}
 var r=cost(x),top=r.items.slice(0,3);now={x:x,r:r};
 N.say('cmbig',money(r.mile)+' a mile');
 N.say('cmmore',(x.empty?'A loaded mile has to bring '+money(r.loaded)+': it pays for '+num(x.empty)+' empty miles too.':'With no empty miles, that is what a loaded mile has to bring.')+(top.length?' What weighs most: '+top.map(function(i){return i[1].charAt(0).toLowerCase()+i[1].slice(1)+' '+Math.round(i[2]/r.total*100)+'%'}).join(', ')+'.':''));
 var list=r.items.map(function(i){return [i[1],money(i[2],0),money(i[2]/x.miles,3)]}).concat([['All together',money(r.total,0),money(r.mile,3)]]);
 N.rows($('cmrows'),list,function(i){return i<top.length});
 var want=x.own/x.miles,other=(r.total-x.own-x.miles/x.mpg*x.fuel)/x.miles,cut=function(n){return String(+n.toFixed(4))};
 $('take').href='/free-tools/is-this-load-worth-it/#fuel='+cut(x.fuel)+'&mpg='+cut(x.mpg)+'&cost='+cut(other)+'&want='+cut(want);
 var s=$('cmsheet'),t=N.el('table'),h=N.el('thead'),b=N.el('tbody'),hr=N.el('tr'),sum=N.el('p',null,'sheet-sum');s.textContent='';
 ['Cost','A month','A mile'].forEach(function(a){var e=N.el('th',a);e.scope='col';hr.append(e)});h.append(hr);N.rows(b,list);t.append(h,b);sum.append(N.el('span','A loaded mile has to bring'),N.el('strong',money(r.loaded)));
 s.append(N.el('h3','Cost per mile'),N.el('p',num(x.miles)+' miles a month, '+num(x.empty)+' of them empty. Fuel '+money(x.fuel)+' a gallon, '+x.mpg+' miles a gallon.'),t,sum);
 slider('ifmiles',x.miles,2000,15000,100);slider('iffuel',x.fuel,2,8,.01);whatif();
}
$('ifmiles').addEventListener('input',whatif);$('iffuel').addEventListener('input',whatif);
N.start('cost-per-mile',$('cm'),show);
})();
