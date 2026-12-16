document.head.insertAdjacentHTML('beforeend','<style>.tb{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}.tb th,.tb td{border:1px solid #dde1e6;padding:6px;text-align:right}.tb th{background:#f0f2f5}.bg{height:10px;background:#6f8f78;border-radius:5px}.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.les{padding:14px 6px;border:1px solid #d5dae0;border-radius:12px;background:#f5f6f8;font:inherit;color:#222}.les small{display:block;color:#778}.tab{padding:10px 4px;border:1px solid #d5dae0;border-radius:10px;background:#f5f6f8;font:inherit;color:#222}.tab.on{background:#2f3b4a;color:#fff}#pr{display:none}@media print{body.printing>*:not(#pr){display:none!important}body.printing #pr{display:block!important;padding:8px;direction:rtl;color:#000}.q{page-break-inside:avoid;margin:0 0 12px}}</style>');
const LLOG=[...LESSONS,'روتین شبانه'];
const tbl=(h,rows)=>'<table class="tb"><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>';
const fmtMin=m=>{const h=Math.floor(m/60),mm=m%60;return (h?nf(h)+' ساعت':'')+(h&&mm?' و ':'')+((mm||!h)?nf(mm)+' دقیقه':'')};
function addDays(iso,n){const d=dOf(iso);d.setDate(d.getDate()+n);return isoOf(d)}
function jparts(iso){const p=new Intl.DateTimeFormat('en-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(dOf(iso));const g=t=>+p.find(x=>x.type===t).value;return {y:g('year'),m:g('month'),d:g('day')}}
function rangeOf(kind,iso){
 if(kind==='day')return [iso,iso];
 if(kind==='week'){const off=(dOf(iso).getDay()+1)%7;const s=addDays(iso,-off);return [s,addDays(s,6)]}
 const jp=jparts(iso),s=addDays(iso,-(jp.d-1));let e=s;
 for(let i=0;i<32;i++){const nx=addDays(e,1);if(jparts(nx).m!==jp.m)break;e=nx}
 return [s,e]}
function printDoc(html){
 let p=$('#pr');if(!p){p=document.createElement('div');p.id='pr';document.body.appendChild(p);window.addEventListener('afterprint',()=>document.body.classList.remove('printing'))}
 p.innerHTML=html;document.body.classList.add('printing');setTimeout(()=>window.print(),150)}
function sumEntries(es){
 const by={};LLOG.forEach(l=>by[l]={min:0,tests:0});
 es.forEach(x=>{const b=by[x.lesson]||(by[x.lesson]={min:0,tests:0});b.min+=x.min;b.tests+=x.tests});
 return by}
function statsHTML(kind,s,e,es){
 const by=sumEntries(es);
 let tm=0,tt=0;Object.values(by).forEach(b=>{tm+=b.min;tt+=b.tests});
 const title=kind==='day'?fa(s):kind==='week'?'هفته: '+fa(s,{month:'long',day:'numeric'})+' تا '+fa(e,{month:'long',day:'numeric'}):'ماه '+fa(s,{year:'numeric',month:'long'});
 let h='<h2>گزارش '+(kind==='day'?'روزانه':kind==='week'?'هفتگی':'ماهانه')+' — '+title+'</h2>';
 h+='<p><b>مجموع مطالعه: '+fmtMin(tm)+'</b> — <b>مجموع تست: '+nf(tt)+'</b></p>';
 h+=tbl(['درس','زمان مطالعه','تعداد تست'],Object.keys(by).filter(l=>by[l].min||by[l].tests).map(l=>[esc(l),fmtMin(by[l].min),nf(by[l].tests)]));
 if(kind!=='day'){
  const days=[];for(let x=s;x<=e;x=addDays(x,1))days.push(x);
  const dm=days.map(x=>({d:x,min:es.filter(y=>y.date===x).reduce((a,b)=>a+b.min,0),t:es.filter(y=>y.date===x).reduce((a,b)=>a+b.tests,0)}));
  const mx=Math.max(1,...dm.map(x=>x.min));
  h+='<h2>روزبه‌روز</h2>'+tbl(['روز','مطالعه','تست',''],dm.map(x=>[fa(x.d,{weekday:'short',month:'numeric',day:'numeric'}),fmtMin(x.min),nf(x.t),'<div class="bg" style="width:'+Math.round(x.min/mx*100)+'%"></div>']));
 }else{
  h+='<h2>جزئیات ثبت‌ها</h2>'+(es.length?tbl(['درس','از','تا','زمان','تست'],es.map(x=>[esc(x.lesson),esc(x.from||'—'),esc(x.to||'—'),fmtMin(x.min),nf(x.tests)])):'<p class="muted">ثبتی وجود ندارد.</p>');
 }
 return h}
let LOGD=null,LOGL=null,SDATE=null;
function statsUI(r,kind){
 const d=SDATE||today();SDATE=d;
 const [s,e]=rangeOf(kind,d);
 const es=LS.g('log',[]).filter(x=>x.date>=s&&x.date<=e);
 r.innerHTML='<div class="g3">'+[['day','روزانه'],['week','هفتگی'],['month','ماهانه']].map(([k,t])=>'<button class="tab'+(k===kind?' on':'')+'" data-k="'+k+'">'+t+'</button>').join('')+'</div>'+
  '<div class="card"><label class="muted">تاریخ مرجع</label><input type="date" id="sd" value="'+d+'"><div class="muted">'+fa(d)+'</div></div>'+
  '<div class="card" id="sb">'+statsHTML(kind,s,e,es)+'</div><button class="btn pri" id="spdf">خروجی PDF</button>';
 $$('.tab',r).forEach(b=>b.onclick=()=>go('log/stats/'+b.dataset.k));
 $('#sd',r).onchange=()=>{if($('#sd',r).value){SDATE=$('#sd',r).value;render()}};
 $('#spdf',r).onclick=()=>printDoc(statsHTML(kind,s,e,es)+'<p>تاریخ تهیهٔ گزارش: '+fa(today())+'</p>');
}
Pages.log=(r,args)=>{
 if(args[0]==='stats')return statsUI(r,args[1]||'day');
 const d=LOGD||today();LOGD=d;
 const es=LS.g('log',[]).filter(x=>x.date===d);
 const by=sumEntries(es);
 let tm=0,tt=0;es.forEach(x=>{tm+=x.min;tt+=x.tests});
 r.innerHTML='<div class="card"><label class="muted">تاریخ</label><input type="date" id="ld" value="'+d+'"><b>'+fa(d)+'</b>'+
  '<p>مجموع امروز: <b>'+fmtMin(tm)+'</b> مطالعه و <b>'+nf(tt)+'</b> تست</p></div>'+
  '<h2>درس را انتخاب کنید</h2><div class="g2">'+LLOG.map(l=>'<button class="les" data-l="'+esc(l)+'">'+esc(l)+'<small>'+(by[l]&&(by[l].min||by[l].tests)?fmtMin(by[l].min)+' | '+nf(by[l].tests)+' تست':'—')+'</small></button>').join('')+'</div>'+
  '<div id="lf" class="card" hidden></div>'+
  '<h2>ثبت‌های این روز</h2>'+(es.length?es.map(x=>'<div class="card"><b>'+esc(x.lesson)+'</b> — '+(x.min?esc(x.from)+' تا '+esc(x.to)+' ('+fmtMin(x.min)+')':'')+(x.tests?' — '+nf(x.tests)+' تست':'')+'<button class="btn" data-del="'+x.id+'">حذف</button></div>').join(''):'<p class="muted">هنوز چیزی ثبت نشده است.</p>')+
  '<h2>آمار</h2><div class="g3"><button class="tab" data-st="day">روزانه</button><button class="tab" data-st="week">هفتگی</button><button class="tab" data-st="month">ماهانه</button></div>';
 $('#ld',r).onchange=()=>{if($('#ld',r).value){LOGD=$('#ld',r).value;render()}};
 $$('[data-st]',r).forEach(b=>b.onclick=()=>{SDATE=d;go('log/stats/'+b.dataset.st)});
 $$('[data-del]',r).forEach(b=>b.onclick=()=>{if(confirm('حذف شود؟')){LS.s('log',LS.g('log',[]).filter(x=>String(x.id)!==b.dataset.del));render()}});
 $$('.les',r).forEach(b=>b.onclick=()=>{
  const l=b.dataset.l,f=$('#lf',r);f.hidden=false;
  f.innerHTML='<b>'+esc(l)+'</b><label class="muted" style="display:block">از ساعت</label><input type="time" id="lfrom"><label class="muted" style="display:block">تا ساعت</label><input type="time" id="lto">'+(l==='روتین شبانه'?'':'<label class="muted" style="display:block">تعداد تست (اختیاری)</label><input type="number" min="0" id="ltest" value="0">')+'<button class="btn pri" id="lsave">ثبت</button><button class="btn" id="lcan">انصراف</button>';
  f.scrollIntoView({behavior:'smooth'});
  $('#lcan',f).onclick=()=>{f.hidden=true};
  $('#lsave',f).onclick=()=>{
   const fr=$('#lfrom',f).value,to=$('#lto',f).value,te=$('#ltest',f)?(parseInt($('#ltest',f).value)||0):0;
   let min=0;
   if(fr&&to){const a=fr.split(':').map(Number),c=to.split(':').map(Number);min=((c[0]*60+c[1])-(a[0]*60+a[1])+1440)%1440}
   if(!min&&!te){toast('زمان یا تعداد تست را وارد کنید');return}
   const lg=LS.g('log',[]);lg.push({id:Date.now(),date:d,lesson:l,from:fr,to:to,min,tests:te});LS.s('log',lg);
   toast('ثبت شد ✅');render()};
 });
};
