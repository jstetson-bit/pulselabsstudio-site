/* Pulse Labs Studio: the three looks, on every page. No libraries.
   Loaded in the head so the right look is there before the first paint. */
(function(){
'use strict';
var root=document.documentElement,looks=['red','blue','bw'],l='red';
try{l=localStorage.getItem('pls.look')||(localStorage.getItem('pls.invert')==='1'?'blue':'red')}catch(e){}
root.dataset.look=looks.indexOf(l)<0?'red':l;root.classList.remove('asus-light');
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-theme]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
 var n=looks[(looks.indexOf(root.dataset.look)+1)%3];root.dataset.look=n;try{localStorage.setItem('pls.look',n);localStorage.setItem('pls.invert',n==='blue'?'1':'0')}catch(x){}},true);
document.addEventListener('DOMContentLoaded',function(){
 [].forEach.call(document.querySelectorAll('.desktop-theme[data-theme]'),function(b){b.title='Change the look';b.setAttribute('aria-label','Change the look');b.removeAttribute('aria-pressed')});
 [].forEach.call(document.querySelectorAll('.mobile-nav [data-theme],.foot [data-theme]'),function(b){b.textContent='Change the look'});
});
})();
