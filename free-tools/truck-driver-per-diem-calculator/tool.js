/* Per diem for truck drivers: days away times the IRS rate for the transportation industry. Everything stays in this page.
   The rates: IRS Notices 2024-68, 2025-54 and 2026-60, section 3, the same in all three. Partial days: Rev. Proc. 2019-48, section 6.04(1). */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},N=window.numbers,money=N.money,US=80,OUT=86,PART=.75,LAST=new Date(2027,9,1);
/* percent: 80 under the hours of service, else 50 */
function perdiem(x){var all=US*(x.full+PART*x.part)+OUT*(x.ofull+PART*x.opart),left=Math.max(0,all-x.paid);return {all:all,left:left,deduct:left*x.percent/100,over:Math.max(0,x.paid-all)}}
window.perdiem={perdiem:perdiem};
var F=[['full','the full days',0,366],['part','the partial days',0,366],['ofull','the full days outside',0,366],['opart','the partial days outside',0,366],['paid','what the company paid',0,1e6]];
function show(){
 var x=N.read(F),bad=x.bad,w2=$('w2').checked;if(!bad&&x.full+x.part+x.ofull+x.opart>366)bad='That is more days than a year has.';
 x.percent=$('hos').checked?80:50;$('pdlimit').disabled=w2;N.say('pdbad',bad);$('print').disabled=!!bad;
 $('pdold').hidden=new Date()<LAST;
 if(bad){N.say('pdbig','No result yet');N.say('pdmore','');$('pdrows').textContent=$('pdsheet').textContent='';return}
 var r=perdiem(x),list=[],add=function(n,name,rate){if(n)list.push([n.toLocaleString('en-US')+' '+name+' at '+money(rate,rate%1?2:0),money(n*rate)])};
 add(x.full,x.full===1?'full day':'full days',US);add(x.part,x.part===1?'partial day':'partial days',US*PART);add(x.ofull,x.ofull===1?'full day outside':'full days outside',OUT);add(x.opart,x.opart===1?'partial day outside':'partial days outside',OUT*PART);
 list.push(['Days away, all together',money(r.all)]);if(x.paid)list.push(['The company paid',money(w2?x.paid:-x.paid)]);
 if(w2){N.say('pdbig','No deduction on a W-2');N.say('pdmore','Company drivers can’t deduct their meals on the federal return. But what the company pays you for these days can stay free of tax, up to '+money(r.all)+', when you show it your days away.'+(r.over?' The '+money(r.over)+' above that count as pay.':''))}
 else{
  N.say('pdbig',r.deduct?money(r.deduct,0)+' to deduct':'Nothing to deduct');
  N.say('pdmore',r.deduct?'That is '+x.percent+'% of '+money(r.left)+'. It lowers the income you pay tax on; it is not money back.':r.all?'The company has paid as much as the daily rate comes to, or more.':'Type your days away from home.');
  list.push([x.percent+'% of '+(x.paid?'what is left':'it')+' counts',money(r.deduct)]);
 }
 N.rows($('pdrows'),list,function(i){return !w2&&i===list.length-1});
 var s=$('pdsheet'),t=N.el('table'),b=N.el('tbody'),sum=N.el('p',null,'sheet-sum');s.textContent='';N.rows(b,list);t.append(b);
 sum.append(N.el('span',w2?'Free of tax from the company, at most':'To deduct'),N.el('strong',money(w2?r.all:r.deduct)));
 s.append(N.el('h3','Per diem for a truck driver'),t,sum,N.el('p','Rates: IRS Notice 2026-60 (and 2025-54 and 2024-68 before it), $80 a day in the continental United States and $86 outside it, for days from October 1, 2024 to September 30, 2027. Partial days count three quarters. Keep it with the dates and places of your trips.','sheet-note'));
}
N.start('per-diem',$('pd'),show);
})();
