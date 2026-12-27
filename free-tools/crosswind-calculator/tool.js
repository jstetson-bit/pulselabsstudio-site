/* Crosswind: how much of the wind hits the side of a truck. Everything stays in this page. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var DIRS=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
var NAMES=['north','north-northeast','northeast','east-northeast','east','east-southeast','southeast','south-southeast','south','south-southwest','southwest','west-southwest','west','west-northwest','northwest','north-northwest'];

/* from, head: degrees on the compass. rel: where the wind stands, seen from the driver's seat, -180 to 180; 0 is ahead, 90 is right. */
function calc(wind,gust,from,head){
 var rel=((from-head)%360+540)%360-180,a=rel*Math.PI/180,s=Math.abs(Math.sin(a)),c=Math.cos(a);
 if(s<1e-9)s=0;if(Math.abs(c)<1e-9)c=0;
 return {rel:rel,share:s,cross:wind*s,crossGust:gust*s,along:wind*c,side:s===0?'':rel>0?'right':'left'};
}

/* The published numbers. Each: who, link, and what it says for this wind: [reached?, words]. */
var BIG={box:1,doubles:1,tank:1,flat:1};
var RULES=[
 {who:'Mackinac Bridge, Michigan',link:'https://www.mackinacbridge.org/fares-traffic/frequently-asked-questions/',say:function(w){
  return w>=65?[1,'Closed to everybody from 65 mph of steady wind.']:w>=50?[1,'Closed to high-profile vehicles, tractor-trailers among them, from 50 mph of steady wind.']:w>=35?[1,'High-profile vehicles, tractor-trailers among them, wait for an escort from 35 mph of steady wind.']:w>=20?[1,'High-profile vehicles, tractor-trailers among them, cross at 20 mph at most, from 20 mph of steady wind.']:[0,'First step at 20 mph of steady wind.']}},
 {who:'Chesapeake Bay Bridge-Tunnel, Virginia',link:'https://cbbt.com/weather/',say:function(w,g,kind,empty){
  var v=Math.max(w,g),big=BIG[kind];
  if(v>=60)return [1,'Closed to everybody at 60 mph.'];
  if(v>=50)return [1,'At 50 mph only cars, minivans, SUVs, low vans and empty pickups may cross. You may not.'];
  if(v>=40){
   if(!big)return [1,'At 40 mph box trucks, moving vans and anything being towed may not cross.'];
   if(kind==='flat')return empty?[0,'At 40 mph empty flatbeds, low boys and car carriers may still cross, at 45 mph and without passing.']:[0,'At 40 mph a rig with 15,000 lb of cargo may still cross, at 45 mph and without passing. Cargo the wind could work loose may not.'];
   return empty?[1,'At 40 mph tractor-trailers with less than 15,000 lb of cargo may not cross.']:[0,'At 40 mph a rig with 15,000 lb of cargo may still cross, at 45 mph and without passing.'];
  }
  return v>=35?[1,'Wind advisory from 35 mph: 45 mph at most, no passing.']:[0,'First step at 35 mph.']}},
 {who:'I-580 at Washoe Valley, Nevada',link:'https://nnbw.com/news/2016/dec/16/upgrades-made-to-washoe-valley-wind-warning-system',say:function(w,g){
  var v=Math.max(w,g);
  return v>50?[1,'Gusts above 50 mph: vehicles 9 feet or taller are prohibited.']:v>40?[1,'Gusts above 40 mph: vehicles 9 feet or taller are prohibited between Mt. Rose Highway and north Washoe Valley. In the valley itself, above 50.']:[0,'Vehicles 9 feet or taller are prohibited when gusts pass 40 mph on one stretch, 50 on the other.']}},
 {who:'Wyoming',link:'https://ttnews.com/articles/wyoming-road-closure-signs',say:function(w,g,kind,empty){
  var v=Math.max(w,g);
  return v>50?[1,'Gusts above 50 mph: signs show “blow-over risk”, and light, high-profile vehicles are advised not to travel.'+(empty?'':' In a closure the sign can name the least weight that may go on.')]:[0,'Signs show “blow-over risk” when gusts pass 50 mph.']}},
 {who:'National Weather Service',link:'https://forecast.weather.gov/glossary.php?letter=h',say:function(w,g){
  return w>=40||g>=58?[1,'This is the strength of a High Wind Warning: about 40 mph of steady wind for an hour, or 58 mph at any time.']:w>=30?[1,'This is the strength of a Wind Advisory: about 30 to 39 mph of steady wind for an hour.']:[0,'A Wind Advisory starts at about 30 mph of steady wind.']}}
];
function published(wind,gust,kind,empty){return RULES.map(function(r){var a=r.say(wind,gust,kind,empty);return {who:r.who,link:r.link,hit:!!a[0],words:a[1]}})}
window.crosswind={calc:calc,published:published};

DIRS.forEach(function(d,i){
 $('from').add(new Option(d+' · '+NAMES[i],i*22.5,i===12,i===12));
 $('head').add(new Option(d+' · '+NAMES[i],i*22.5,i===0,i===0));
});
var n=function(x){return Math.round(x)};
function where(r){
 var a=Math.abs(r.rel);
 if(a<1)return 'straight from ahead';if(a>179)return 'straight from behind';
 return 'from the '+r.side+(a<80?', a bit ahead':a>100?', a bit behind':'');
}
/* The truck from above, nose up. All corners cut, like the rest of the site. */
function cut(x,y,w,h,c,fill){return '<path fill="'+fill+'" stroke="currentColor" stroke-width="2" d="M'+(x+c)+' '+y+'h'+(w-2*c)+'l'+c+' '+c+'v'+(h-2*c)+'l'+-c+' '+c+'h'+-(w-2*c)+'l'+-c+' '+-c+'v'+-(h-2*c)+'z"/>'}
function truck(kind){
 var p='var(--iron-b)',q='var(--edge-b)';
 var cab=cut(162,70,36,34,7,q)+'<path d="M168 78h24" stroke="currentColor" stroke-width="3"/>';
 if(kind==='box')return cab+cut(160,108,40,126,3,p);
 if(kind==='doubles')return cab+cut(160,108,40,60,3,p)+cut(160,174,40,60,3,p);
 if(kind==='tank')return cab+cut(161,108,38,126,14,p)+'<circle cx="180" cy="140" r="6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="180" cy="200" r="6" fill="none" stroke="currentColor" stroke-width="2"/>';
 if(kind==='flat')return cab+cut(160,108,40,126,3,'none')+'<path d="M160 134h40M160 160h40M160 186h40M160 212h40" stroke="currentColor" stroke-width="1.5"/>';
 if(kind==='truck')return cut(163,90,34,26,7,q)+cut(160,118,40,80,3,p);
 return cut(164,72,32,60,8,q)+'<path d="M180 132v14" stroke="currentColor" stroke-width="3"/>'+cut(161,146,38,84,5,p);
}
function draw(r,kind){
 $('cwtruck').innerHTML='<path d="M110 0V300M250 0V300" stroke="var(--line)" stroke-width="3" stroke-dasharray="18 14"/>'+truck(kind);
 var side='';
 if(r.side){var x=r.side==='left'?148:204;side='<rect x="'+x+'" y="'+(kind==='truck'?118:kind==='towed'?146:108)+'" width="8" height="'+(kind==='truck'?80:kind==='towed'?84:126)+'" fill="var(--accent)" opacity="'+(0.15+0.85*r.share).toFixed(2)+'"/>'}
 $('cwwind').innerHTML=side+'<g transform="rotate('+r.rel+' 180 150)"><path d="M170 6h20v34h14l-24 26-24-26h14z" fill="var(--accent)" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"/></g>';
}
function show(){
 var w=$('wind').valueAsNumber,g=$('gust').valueAsNumber,bad='';
 if(!(w>=0&&w<=200))bad='Type the wind as a number from 0 to 200.';
 else if($('gust').value===''&&!$('gust').validity.badInput)g=w;
 else if(!(g>=0&&g<=200))bad='Type the gusts as a number from 0 to 200, or leave the box empty.';
 $('wind').setAttribute('aria-invalid',/wind/.test(bad));$('gust').setAttribute('aria-invalid',/gusts/.test(bad));
 if($('cwbad').textContent!==bad)$('cwbad').textContent=bad;
 if(bad){$('cwbig').textContent='No result yet';$('cwmore').textContent='';$('cwrows').textContent='';$('cwnone').textContent='';return}
 var low=g<w;if(low)g=w;
 var kind=$('kind').value,empty=document.querySelector('[name=load]:checked').value==='empty',r=calc(w,g,+$('from').value,+$('head').value);
 $('cwbig').textContent=r.side?n(r.cross)+' mph on your '+r.side+' side':'Nothing on your side';
 var al=n(Math.abs(r.along));
 $('cwmore').textContent=(r.side&&g>w?'In gusts '+n(r.crossGust)+' mph. ':'')+n(r.share*100)+'% of the wind hits the side. It comes '+where(r)+'. '+(al?al+' mph '+(r.along>0?'against you.':'from behind.'):'')+(low?' The gusts were lower than the wind, so the wind counts for both.':'');
 $('cwpict').textContent='Your truck from above, nose up. The wind comes '+where(r)+'.';
 draw(r,kind);
 var rows=published(w,g,kind,empty),ul=$('cwrows'),any=0;ul.textContent='';
 rows.forEach(function(x){
  var li=document.createElement('li'),s=document.createElement('strong'),a=document.createElement('a');any+=x.hit;
  li.className=x.hit?'hit':'';s.textContent=x.who+(x.hit?': reached':'');a.href=x.link;a.rel='noopener';a.textContent='Read it there';a.setAttribute('aria-label','Read it there: '+x.who);
  li.append(s,x.words+' ',a);ul.append(li);
 });
 $('cwnone').textContent=(any?'':'None of these numbers is reached. That isn’t a go-ahead. ')+'This is arithmetic, not a permission. You decide, and a road can close earlier than its numbers say.';
}
$('cw').addEventListener('input',show);$('cw').addEventListener('change',show);
$('cw').addEventListener('submit',function(e){e.preventDefault()});
show();
})();
