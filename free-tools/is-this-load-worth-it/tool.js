/* Is this load worth it: what is left of the pay after fuel, costs and the empty miles. Everything stays in this page. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
/* all numbers as typed; days 0 = not given */
function load(x){
 var miles=x.loaded+x.empty,fuel=miles/x.mpg*x.fuel,cost=miles*x.cost,out=fuel+cost+x.tolls,left=x.pay-out;
 var ask=Math.ceil((out+miles*x.want-1e-6)/5)*5;
 return {miles:miles,fuel:fuel,cost:cost,out:out,left:left,perLoaded:x.loaded?x.pay/x.loaded:null,perAll:miles?x.pay/miles:null,leftMile:miles?left/miles:null,leftDay:x.days?left/x.days:null,even:out,ask:ask};
}
window.loadworth={load:load};
var money=function(n){return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})},round=function(n){var r=Math.round(n);return (r<0?'−':'')+'$'+Math.abs(r).toLocaleString('en-US')},num=function(n){return n.toLocaleString('en-US',{maximumFractionDigits:1})};
var F=[['pay','what it pays',0,1e6],['loaded','the loaded miles',0,2e4],['empty','the empty miles',0,2e4],['fuel','the price of fuel',0,50],['mpg','your miles a gallon, more than 0',.1,50],['cost','your other costs a mile',0,50],['tolls','tolls and extras',0,1e5],['want','what you want a mile',0,50],['days','the days',0,60]];
function show(){
 var x={},bad='';
 F.forEach(function(f){var e=$(f[0]),t=e.value.trim(),v=t===''?(f[0]==='mpg'?NaN:0):Number(t),wrong=e.validity.badInput||!isFinite(v)||v<f[2]||v>f[3];x[f[0]]=v;e.setAttribute('aria-invalid',wrong);if(wrong&&!bad)bad='Check '+f[1]+'.'});
 if(!bad&&!(x.loaded+x.empty>0))bad='Type the miles.';
 if($('lwbad').textContent!==bad)$('lwbad').textContent=bad;
 $('lwrows').textContent='';
 if(bad){$('lwbig').textContent='No result yet';$('lwmore').textContent='';return}
 var r=load(x);
 $('lwbig').textContent=Math.round(r.left)>0?round(r.left)+' left for you':Math.round(r.left)<0?'You pay '+round(-r.left)+' to haul it':'Nothing left for you';
 $('lwmore').textContent=r.leftMile>=x.want-.00499?'That is '+money(r.leftMile)+' for every mile you drive, empty ones too. You wanted '+money(x.want)+'.':'That is '+money(r.leftMile)+' for every mile you drive. For the '+money(x.want)+' you want, ask for at least '+round(r.ask)+'.';
 var rows=[['Pay a loaded mile',r.perLoaded===null?'no loaded miles':money(r.perLoaded)],['Pay a mile, empty ones too',money(r.perAll)],['Fuel for '+num(r.miles)+' miles',round(-r.fuel)],['Other costs',round(-r.cost)]];
 if(x.tolls)rows.push(['Tolls and extras',round(-x.tolls)]);
 rows.push(['Only covers its costs at',round(r.even)],['Ask for at least',round(r.ask)]);
 if(r.leftDay!==null)rows.push(['Left a day',round(r.leftDay)]);
 rows.forEach(function(a){var tr=document.createElement('tr'),h=document.createElement('th'),d=document.createElement('td');h.scope='row';h.textContent=a[0];d.textContent=a[1];tr.append(h,d);$('lwrows').append(tr)});
}
/* numbers handed over by the cost per mile page, behind the # of the address, where no server sees them */
location.hash.slice(1).split('&').forEach(function(p){var a=p.split('='),f=F.filter(function(f){return f[0]===a[0]&&['fuel','mpg','cost','want'].indexOf(f[0])>=0})[0],v=Number(a[1]);if(f&&a[1]&&isFinite(v)&&v>=f[2]&&v<=f[3])$(f[0]).value=v});
if(location.hash.indexOf('=')>0)history.replaceState(null,'',location.pathname);
$('lw').addEventListener('input',show);$('lw').addEventListener('submit',function(e){e.preventDefault()});show();
})();
