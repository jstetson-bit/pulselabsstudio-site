/* A dark copy of a PDF, made and shown in this page. The file never leaves the browser.
   How: under each page lies white paper, over each page a white sheet that turns every color around (blend mode Difference). So words stay words.
   Pictures are turned around once before, so they come out as they were. What is shown is the very file that is saved. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},HERE='/free-tools/dark-pdf/parts/',libs=null,job=0,src=null,made=null,shown=null,watch=null;

/* ---- the words of a page's drawing program: calls back for each operator with what stood before it ---- */
function program(s,op){
 var i=0,n=s.length,args=[],ws=/[\0\t\n\f\r ]/,end=/[\0\t\n\f\r ()<>\[\]{}\/%]/;
 while(i<n){
  var c=s[i];
  if(ws.test(c)){i++;continue}
  if(c==='%'){while(i<n&&s[i]!=='\n'&&s[i]!=='\r')i++;continue}
  if(c==='('){var d=1;i++;while(i<n&&d){if(s[i]==='\\')i++;else if(s[i]==='(')d++;else if(s[i]===')')d--;i++}args.push(null);continue}
  if(c==='<'&&s[i+1]!=='<'){while(i<n&&s[i]!=='>')i++;i++;args.push(null);continue}
  if(c==='<'||c==='>'){i+=2;continue}
  if(c==='['||c===']'||c==='{'||c==='}'||c===')'){i++;continue}
  var j=i+1;while(j<n&&!end.test(s[j]))j++;
  var w=s.slice(i,j);i=j;
  if(w[0]==='/'){args.push(w.slice(1).replace(/#([0-9a-f]{2})/gi,function(_,h){return String.fromCharCode(parseInt(h,16))}));continue}
  if(/^[+-]?[\d.]/.test(w)||w==='true'||w==='false'||w==='null'){args.push(parseFloat(w));continue}
  if(w==='ID'){var e=/[\0\t\n\f\r ]EI(?=[\0\t\n\f\r ]|$)/g;e.lastIndex=i;var m=e.exec(s);i=m?m.index+3:n;args=[];continue}
  op(w,args);args=[];
 }
}
var mul=function(a,b){return [a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5]]};

/* ---- the dark copy ---- bright(n): how bright page n is, 0 to 255, seen small. o: {tone, pics} */
async function darken(bytes,bright,o,step){
 var L=window.PDFLib,N=function(x){return L.PDFName.of(x)},doc=await L.PDFDocument.load(bytes,{updateMetadata:false}),cx=doc.context,pages=doc.getPages();
 var get=function(d,k){var v=d&&d.get(N(k));return v===undefined?undefined:cx.lookup(v)},dict=function(v){return v instanceof L.PDFDict?v:v&&v.dict||null};
 var nums=function(a,or){return a instanceof L.PDFArray&&a.size()===or.length?a.asArray().map(function(x){x=cx.lookup(x);return x&&x.asNumber?x.asNumber():0}):or};
 var text=function(st){try{var b=st instanceof L.PDFRawStream?L.decodePDFRawStream(st).decode():st.getContents(),s='';for(var i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return s}catch(e){return null}};
 var stream=function(s,d){return cx.register(cx.stream(s,d||{}))};
 var DIFF=cx.register(cx.obj({Type:'ExtGState',BM:'Difference',ca:1,CA:1,SMask:'None',AIS:false}));
 var LIFT=o.tone?cx.register(cx.obj({Type:'ExtGState',BM:'Lighten',ca:1,CA:1,SMask:'None',AIS:false})):null;
 var white=cx.register(cx.stream(new Uint8Array([255]),{Type:'XObject',Subtype:'Image',Width:1,Height:1,ColorSpace:'DeviceGray',BitsPerComponent:8}));
 var paper={},turned={},seen={};   // by reference: pictures that are the page itself; pictures already turned; forms already looked at
 var kind=function(x){var d=dict(x),s=get(d,'Subtype');return s?s.asString():''};

 /* where the pictures of a page lie; one that covers most of it is the page itself (a scan) */
 function covers(prog,res,m,area,deep,found){
  var st=[],xo=dict(get(res,'XObject'));if(!xo)return;
  program(prog,function(op,a){
   if(op==='q')st.push(m);else if(op==='Q')m=st.pop()||m;else if(op==='cm'&&a.length>=6)m=mul(a.slice(-6),m);
   else if(op==='Do'){
    var r=xo.get(N(a[a.length-1]||'')),x=r&&cx.lookup(r);if(!x)return;var k=kind(x);
    if(k==='/Image'){if(Math.abs(m[0]*m[3]-m[1]*m[2])>=.6*area)found.push(String(r))}
    else if(k==='/Form'&&deep<4){var t=text(x);if(t!==null)covers(t,dict(get(x.dict,'Resources'))||res,mul(nums(get(x.dict,'Matrix'),[1,0,0,1,0,0]),m),area,deep+1,found)}
   }
  });
 }
 /* the same picture with its colors turned around, as a small form drawn in its place */
 function turn(ref,x){
  var key=String(ref);if(turned[key])return turned[key];
  var d=x.dict,cs=get(d,'ColorSpace'),soft=get(d,'SMask'),mask=get(d,'Mask'),filter=get(d,'Filter'),n=0;
  if(mask instanceof L.PDFArray)return turned[key]=ref;   // see-through by color: left alone
  if(filter instanceof L.PDFArray)filter=filter.size()?cx.lookup(filter.get(filter.size()-1)):null;
  if(cs instanceof L.PDFName)n={'/DeviceGray':1,'/G':1,'/CalGray':1,'/DeviceRGB':3,'/RGB':3}[cs.asString()]||0;
  else if(cs instanceof L.PDFArray){var t=cx.lookup(cs.get(0));t=t&&t.asString&&t.asString();if(t==='/CalRGB')n=3;else if(t==='/CalGray')n=1;else if(t==='/ICCBased'){var p=cx.lookup(cs.get(1));n=p&&p.dict&&get(p.dict,'N');n=n?n.asNumber():0;if(n!==1&&n!==3)n=0}}
  if(soft&&n&&!(filter&&filter.asString()==='/JPXDecode')){   // soft edges: turn the numbers around, that keeps the edge exact
   var had=nums(get(d,'Decode'),n===1?[0,1]:[0,1,0,1,0,1]),c=d.clone(cx);c.set(N('Decode'),cx.obj(had.map(function(_,i){return had[i^1]})));
   return turned[key]=cx.register(L.PDFRawStream.of(c,x.contents));
  }
  var X={I:ref},cut=soft?d.get(N('SMask')):mask?d.get(N('Mask')):null,prog='q /I Do Q q /D gs ';
  if(cut){var w=cx.lookup(white),wd=w.dict.clone(cx);wd.set(N(soft?'SMask':'Mask'),cut);X.W=cx.register(L.PDFRawStream.of(wd,w.getContents()));prog+='/W Do Q'}else prog+='1 1 1 rg 0 0 1 1 re f Q';
  return turned[key]=stream(prog,{Type:'XObject',Subtype:'Form',BBox:[0,0,1,1],Resources:{XObject:X,ExtGState:{D:DIFF}}});
 }
 function pictures(res){   // swaps the pictures in a set of resources, and in the forms it names
  var xo=dict(get(res,'XObject'));if(!xo)return;
  xo.entries().forEach(function(e){
   var r=e[1],x=cx.lookup(r);if(!(x instanceof L.PDFStream))return;var k=kind(x);
   if(k==='/Image'){var im=get(x.dict,'ImageMask');if(!(im&&String(im)==='true')&&!paper[String(r)]&&x instanceof L.PDFRawStream)xo.set(e[0],turn(r,x))}
   else if(k==='/Form'&&!seen[String(r)]){seen[String(r)]=1;var rs=dict(get(x.dict,'Resources'));if(rs)pictures(rs)}
  });
 }
 var own=function(d,k){var v=dict(get(d,k)),c=v?v.clone(cx):cx.obj({});d.set(N(k),c);return c};

 /* fields without a picture of their own get one, then notes, stamps and fields become part of the page: a turned page can't turn what floats above it */
 try{var form=doc.catalog.getAcroForm&&doc.catalog.getAcroForm();if(form&&String(get(form.dict,'NeedAppearances'))==='true')doc.getForm().updateFieldAppearances()}catch(e){}
 function settle(node,xo){
  var an=node.Annots(),out='',keep=[];if(!an)return '';
  an.asArray().forEach(function(r,i){
   var a=dict(cx.lookup(r));if(!a){return}
   var sub=get(a,'Subtype'),f=get(a,'F'),flag=f&&f.asNumber?f.asNumber():0,ap=dict(get(a,'AP')),n=ap&&get(ap,'N'),ref=ap&&ap.get(N('N'));sub=sub?sub.asString():'';
   if(sub==='/Link'||sub==='/Popup'){if(sub==='/Link')keep.push(r);return}
   if(flag&2||flag&32)return;
   if(n&&!(n instanceof L.PDFStream)&&n instanceof L.PDFDict){var as=get(a,'AS');ref=as?n.get(as):null;n=ref&&cx.lookup(ref)}
   if(!(n instanceof L.PDFStream)){if(sub!=='/Widget')keep.push(r);return}
   var R=nums(get(a,'Rect'),[0,0,0,0]),B=nums(get(n.dict,'BBox'),[0,0,1,1]),M=nums(get(n.dict,'Matrix'),[1,0,0,1,0,0]),xs=[],ys=[];
   [[0,1],[2,1],[0,3],[2,3]].forEach(function(p){xs.push(B[p[0]]*M[0]+B[p[1]]*M[2]+M[4]);ys.push(B[p[0]]*M[1]+B[p[1]]*M[3]+M[5])});
   var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);if(!(x1>x0&&y1>y0))return;
   var sx=Math.abs(R[2]-R[0])/(x1-x0),sy=Math.abs(R[3]-R[1])/(y1-y0),name='PLSa'+i;
   n.dict.set(N('Type'),N('XObject'));n.dict.set(N('Subtype'),N('Form'));xo.set(N(name),ref);
   out+='q '+[sx,0,0,sy,Math.min(R[0],R[2])-x0*sx,Math.min(R[1],R[3])-y0*sy].map(function(v){return +v.toFixed(5)}).join(' ')+' cm /'+name+' Do Q\n';
  });
  if(keep.length)node.set(N('Annots'),cx.obj(keep));else node.delete(N('Annots'));return out;
 }

 var left=0,todo=[];
 for(var p=0;p<pages.length;p++){
  if(step)await step(p,pages.length);
  var node=pages[p].node,light=await bright(p+1);
  if(light<90){left++;continue}   // it is dark already: turning it around would make it bright
  var box=nums(node.MediaBox(),[0,0,612,792]),x=Math.min(box[0],box[2]),y=Math.min(box[1],box[3]),w=Math.abs(box[2]-box[0]),h=Math.abs(box[3]-box[1]);
  var res=node.Resources();res=res?res.clone(cx):cx.obj({});node.set(N('Resources'),res);
  var xo=own(res,'XObject'),gs=own(res,'ExtGState'),con=node.get(N('Contents')),c=con&&cx.lookup(con),list=c instanceof L.PDFArray?c.asArray():con?[con]:[];
  var parts=list.map(function(r){var s=cx.lookup(r);return s?text(s):''}),whole=parts.indexOf(null)<0?parts.join('\n'):null,deep=0,low=0;
  if(whole!==null)program(whole,function(op){if(op==='q')deep++;else if(op==='Q'){deep--;if(deep<low)low=deep}});
  var found=[];if(whole!==null&&o.pics!=='dark')covers(whole,res,[1,0,0,1,0,0],w*h,0,found);
  if(light>=150)found.forEach(function(r){paper[r]=1});
  var notes=settle(node,xo);
  gs.set(N('PLSd'),DIFF);if(LIFT)gs.set(N('PLSl'),LIFT);
  var rect=[x-1,y-1,w+2,h+2].join(' ')+' re f',again=function(s,k){return new Array(k+1).join(s)};
  var before='q 1 1 1 rg '+rect+' Q\nq\n'+again('q\n',-low),after='\n'+again('Q\n',deep-low+1)+notes+'q /PLSd gs 1 1 1 rg '+rect+' Q\n'+(LIFT?'q /PLSl gs '+[o.tone,o.tone,o.tone].join(' ')+' rg '+rect+' Q\n':'');
  node.set(N('Contents'),cx.obj([stream(before)].concat(list,[stream(after)])));
  node.set(N('Group'),cx.obj({Type:'Group',S:'Transparency',CS:'DeviceRGB'}));
  todo.push(res);
 }
 if(o.pics!=='dark')todo.forEach(pictures);
 if(todo.length){try{doc.catalog.delete(N('AcroForm'))}catch(e){}}
 return {bytes:await doc.save({updateFieldAppearances:false,addDefaultPage:false}),pages:pages.length,left:left};
}

/* ---- the page ---- */
function script(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){no(new Error('part'))};document.head.append(s)})}
function load(){return libs=libs||Promise.all([import(HERE+'pdf.js'),window.PDFLib||script(HERE+'pdf-lib.js')]).then(function(a){a[0].GlobalWorkerOptions.workerSrc=HERE+'pdf.worker.js';keep();return a[0]}).catch(function(e){libs=null;throw e})}
/* the parts for rarer kinds of pictures too, so that the next file opens without a signal */
function keep(){var w=navigator.serviceWorker&&navigator.serviceWorker.controller;if(w)w.postMessage({keep:['jbig2.wasm','openjpeg.wasm','qcms_bg.wasm'].map(function(f){return location.origin+HERE+'wasm/'+f})})}
function open(lib,bytes){return lib.getDocument({data:bytes.slice(),cMapUrl:HERE+'cmaps/',cMapPacked:true,standardFontDataUrl:HERE+'standard_fonts/',wasmUrl:HERE+'wasm/'})}
function say(t,bad){$('dpsay').textContent=t;$('dpsay').classList.toggle('bad',!!bad)}
async function brightness(doc,n){
 var pg=await doc.getPage(n),v=pg.getViewport({scale:1}),c=document.createElement('canvas'),s=64/Math.max(v.width,v.height);v=pg.getViewport({scale:s});
 c.width=Math.max(1,Math.round(v.width));c.height=Math.max(1,Math.round(v.height));var g=c.getContext('2d',{willReadFrequently:true});
 await pg.render({canvasContext:g,canvas:c,viewport:v}).promise;var d=g.getImageData(0,0,c.width,c.height).data,t=0;for(var i=0;i<d.length;i+=4)t+=.299*d[i]+.587*d[i+1]+.114*d[i+2];pg.cleanup();return t/(d.length/4);
}
async function show(lib,bytes,mine,turnView){
 var task=open(lib,bytes),doc=await task.promise;if(mine!==job){task.destroy();return}
 if(watch)watch.disconnect();if(shown)shown.destroy();shown=task;var box=$('pages');box.textContent='';box.classList.toggle('turn',!!turnView);
 var first=(await doc.getPage(1)).getViewport({scale:1});
 watch=new IntersectionObserver(function(es){es.forEach(function(e){e.target.near=e.isIntersecting;if(e.isIntersecting)paint(doc,e.target,mine);else if(e.target.done){e.target.querySelector('canvas').width=0;e.target.done=false}})},{rootMargin:'1200px 0px'});
 for(var i=1;i<=doc.numPages;i++){var f=document.createElement('figure');f.n=i;f.style.aspectRatio=first.width+'/'+first.height;f.setAttribute('aria-label','Page '+i+' of '+doc.numPages);f.append(document.createElement('canvas'));f.firstChild.setAttribute('aria-hidden','true');box.append(f);watch.observe(f)}
}
async function paint(doc,f,mine){
 if(f.done||f.busy)return;f.busy=true;
 try{
  var pg=await doc.getPage(f.n),v=pg.getViewport({scale:1}),s=Math.min(f.clientWidth*Math.min(devicePixelRatio||1,2)/v.width,Math.sqrt(16e6/(v.width*v.height))),c=f.querySelector('canvas');
  v=pg.getViewport({scale:s});f.style.aspectRatio=v.width+'/'+v.height;c.width=Math.round(v.width);c.height=Math.round(v.height);
  await pg.render({canvasContext:c.getContext('2d'),canvas:c,viewport:v}).promise;f.done=true;
  if(!f.words){var t=await pg.getTextContent();f.words=document.createElement('p');f.words.className='visually-hidden';f.words.textContent=t.items.map(function(x){return x.str+(x.hasEOL?'\n':'')}).join('');f.append(f.words)}
 }catch(e){if(mine===job)f.classList.add('failed')}
 f.busy=false;if(!f.near&&f.done){f.querySelector('canvas').width=0;f.done=false}
}
async function work(){
 if(!src)return;var mine=++job,o={tone:+document.querySelector('[name=tone]:checked').value,pics:document.querySelector('[name=pics]:checked').value},lib,task;made=null;$('save').disabled=true;
 say('Getting the reader ready.');
 try{lib=await load()}catch(e){if(mine===job)say('The reader could not be loaded. Check your connection and open the file again.',true);return}
 try{
  task=open(lib,src.bytes);var doc=await task.promise,light=src.light=src.light||{};if(mine!==job){task.destroy();return}$('dpbar').hidden=false;
  try{
   var r=await darken(src.bytes,async function(n){if(light[n]===undefined)light[n]=await brightness(doc,n);return light[n]},o,async function(p,n){if(mine!==job)throw new Error('stop');if(p%5===0){say('Turning page '+(p+1)+' of '+n+'.');await new Promise(function(k){setTimeout(k)})}});
   if(mine!==job)return;made=r.bytes;await show(lib,made,mine);if(mine!==job)return;$('save').disabled=false;
   say(src.name+', '+r.pages+(r.pages===1?' page.':' pages.')+(r.left?' '+r.left+(r.left===1?' was':' were')+' dark already and stayed as '+(r.left===1?'it was.':'they were.'):''));
  }catch(e){
   if(mine!==job)return;var locked=e&&/encrypted/i.test(e.message||'');
   await show(lib,src.bytes,mine,true);if(mine===job)say((locked?'This file is protected, so it can be read dark here but not saved dark.':'This file can be read dark here, but a dark copy could not be made.')+' Its pictures are turned too.',true);
  }
 }catch(e){
  if(mine!==job)return;$('pages').textContent='';$('dpbar').hidden=true;
  say(e&&e.name==='PasswordException'?'This file needs a password to open. Save a copy without it first, then open the copy here.':'This file could not be opened. Is it a PDF? If it is, it may be damaged.',true);
 }finally{if(task)task.destroy()}
}
async function take(f){if(!f)return;job++;$('save').disabled=true;try{src={name:f.name||'file.pdf',bytes:new Uint8Array(await f.arrayBuffer())}}catch(e){say('This file could not be read. Pick it again.',true);return}work()}
window.darkpdf={program:program};
$('file').addEventListener('change',function(){take(this.files[0]);this.value=''});
['dragover','dragleave','drop'].forEach(function(t){$('tool').addEventListener(t,function(e){e.preventDefault();$('drop').classList.toggle('over',t==='dragover');if(t==='drop')take(e.dataTransfer.files[0])})});
$('dpbar').addEventListener('change',work);
$('save').addEventListener('click',function(){
 if(!made)return;var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([made],{type:'application/pdf'}));a.download=src.name.replace(/\.pdf$/i,'')+'-dark.pdf';document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);
});
})();
