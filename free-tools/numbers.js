/* What the calculators with many boxes share: reading and checking the boxes, tables, and remembering the last numbers in this browser. Nothing is sent. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function el(t,s,c){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e}
/* list: [id, what it is, least, most, has to be there]; an empty box is 0 */
function read(list){
 var x={bad:''};
 list.forEach(function(f){var e=$(f[0]),t=e.value.trim(),v=t===''?(f[4]?NaN:0):Number(t),wrong=e.validity.badInput||!isFinite(v)||v<f[2]||v>f[3];x[f[0]]=v;e.setAttribute('aria-invalid',wrong);if(wrong&&!x.bad)x.bad='Check '+f[1]+'.'});
 return x;
}
/* rows: the first cell names the line; marked: which rows stand out */
function rows(body,list,marked){body.textContent='';list.forEach(function(r,i){var tr=el('tr');r.forEach(function(s,c){var e=el(c?'td':'th',s);if(!c)e.scope='row';tr.append(e)});if(marked&&marked(i))tr.className='pick';body.append(tr)})}
function say(id,s){if($(id).textContent!==s)$(id).textContent=s}
function money(n,d){d=d===undefined?2:d;var s=Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});return (n<0&&/[1-9]/.test(s)?'−':'')+'$'+s}
/* the form comes back as it was left; the button #over empties the memory */
function start(name,form,show){
 var key='free-tools:'+name,all=function(){return [].filter.call(form.elements,function(e){return e.id||e.type==='radio'})},id=function(e){return e.type==='radio'?e.name+'='+e.value:e.id};
 try{var had=JSON.parse(localStorage.getItem(key));if(had)all().forEach(function(e){var v=had[id(e)];if(e.type==='radio'){if(v===true)e.checked=true}else if(typeof v==='string')e.value=v})}catch(_){}
 function changed(){var o={};all().forEach(function(e){o[id(e)]=e.type==='radio'?e.checked:e.value});try{localStorage.setItem(key,JSON.stringify(o))}catch(_){}show()}
 form.addEventListener('input',changed);form.addEventListener('submit',function(e){e.preventDefault()});
 $('over').addEventListener('click',function(){try{localStorage.removeItem(key)}catch(_){}form.reset();show()});
 $('print').addEventListener('click',function(){window.print()});
 show();
}
window.numbers={el:el,read:read,rows:rows,say:say,money:money,start:start};
})();
