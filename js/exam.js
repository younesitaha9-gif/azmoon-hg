document.head.insertAdjacentHTML('beforeend','<style>.tmr{font-size:30px;font-weight:700;text-align:center;direction:ltr;margin:6px 0}.tmr.low{color:#8a3b3b}.nv{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:6px;margin:8px 0}.nv button{padding:8px 0;border:1px solid #cfd5dc;border-radius:10px;background:#fff;font:inherit}.nv button.ans{background:#dfe8e2}.nv button.cur{border-color:#2f3b4a;border-width:2px}.qt{white-space:pre-wrap;margin-bottom:8px}.op{display:block;width:100%;text-align:right;padding:12px;margin:6px 0;border:1px solid #d3d8de;border-radius:12px;background:#fff;font:inherit;color:#222}.op.sel{background:#e8edf3;border-color:#2f3b4a}.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}</style>');
const fz=n=>(n<10?'۰':'')+nf(n);
function calcPct(c,w,n){return n?Math.round(((c-w/3)/n)*1000)/10:0}
function curState(run,ex){
 const now=Date.now(),L=ex.sections.length;
 for(let i=0;i<L;i++){
  if(run.starts[i]===undefined)run.starts[i]=run.ends[i-1];
  const natural=run.starts[i]+ex.sections[i].minutes*60000;
  if(run.ends[i]===undefined){
   if(now<natural)return {i,end:natural};
   run.ends[i]=natural}
 }
 return {done:true};
}
function finishRun(run,ex){
 const items=[];let n=0,c=0,w=0,b=0;
 ex.sections.forEach((s,si)=>s.qs.forEach(q=>{
  const sel=run.ans[q.id];
  const st=(sel===undefined)?'b':(sel===q.a?'c':'w');
  n++;if(st==='c')c++;else if(st==='w')w++;else b++;
  items.push({id:q.id,lesson:q.lesson,topic:q.topic,sel:sel===undefined?null:sel,a:q.a,d:q.d||0,sec:si,st});
 }));
 const res={id:Date.now(),examId:ex.id,title:ex.title,date:ex.date,ts:Date.now(),n,c,w,b,pct:calcPct(c,w,n),
  secs:ex.sections.map((s,i)=>({name:s.name,minutes:s.minutes,used:Math.round(((run.ends[i]||Date.now())-run.starts[i])/60000)})),items};
 const rs=LS.g('results',[]);rs.push(res);LS.s('results',rs);
 const exs=getExams();const e=exs.find(x=>x.id===ex.id);if(e){e.done=res.id;setExams(exs)}
 LS.del('run');return res;
}
function doneUI(r,res){
 r.innerHTML='<div class="card"><h2>آزمون به پایان رسید</h2><p>'+esc(res.title)+'</p><p>درست: '+nf(res.c)+' — نادرست: '+nf(res.w)+' — نزده: '+nf(res.b)+'</p><p><b>درصد: '+nf(res.pct)+'٪</b></p><p class="muted">کارنامهٔ کامل در بخش «نتایج آزمون» (مرحلهٔ بعد) نمایش داده می‌شود.</p></div><button class="btn pri" id="hm">صفحهٔ اصلی</button>';
 $('#hm',r).onclick=()=>go('home')}
function runUI(r,run,ex){
 const st=curState(run,ex);LS.s('run',run);
 if(st.done){return doneUI(r,finishRun(run,ex))}
 const sec=ex.sections[st.i],L=ex.sections.length;
 let off=0;for(let k=0;k<st.i;k++)off+=ex.sections[k].qs.length;
 run.qi=run.qi||{};let qi=Math.min(run.qi[st.i]||0,sec.qs.length-1);
 r.innerHTML='<div class="card"><b>'+esc(sec.name)+'</b><div id="tm" class="tmr"></div><div class="muted">دفترچهٔ '+nf(st.i+1)+' از '+nf(L)+' — بعد از پایان این دفترچه، بازگشت به آن ممکن نیست</div></div><div id="nv" class="nv"></div><div class="card" id="qb"></div><div class="row2"><button class="btn" id="pv">قبلی</button><button class="btn" id="nx">بعدی</button></div><button class="btn" id="en">'+(st.i===L-1?'پایان آزمون':'پایان این دفترچه و رفتن به بعدی')+'</button>';
 const draw=()=>{
  run.qi[st.i]=qi;LS.s('run',run);
  $('#nv',r).innerHTML=sec.qs.map((q,i)=>'<button data-i="'+i+'" class="'+(run.ans[q.id]!==undefined?'ans ':'')+(i===qi?'cur':'')+'">'+nf(off+i+1)+'</button>').join('');
  $$('#nv button',r).forEach(b=>b.onclick=()=>{qi=+b.dataset.i;draw()});
  const q=sec.qs[qi];
  $('#qb',r).innerHTML='<div class="muted">'+esc(q.lesson)+' — سؤال '+nf(off+qi+1)+'</div><div class="qt">'+esc(q.q)+'</div>'+q.o.map((o,i)=>'<button class="op'+(run.ans[q.id]===i?' sel':'')+'" data-o="'+i+'">'+nf(i+1)+') '+esc(o)+'</button>').join('')+'<div class="muted">برای برداشتن پاسخ، دوباره روی همان گزینه بزنید.</div>';
  $$('#qb .op',r).forEach(b=>b.onclick=()=>{const i=+b.dataset.o;if(run.ans[q.id]===i)delete run.ans[q.id];else run.ans[q.id]=i;LS.s('run',run);draw()});
  $('#pv',r).disabled=qi===0;$('#nx',r).disabled=qi===sec.qs.length-1};
 $('#pv',r).onclick=()=>{if(qi>0){qi--;draw()}};
 $('#nx',r).onclick=()=>{if(qi<sec.qs.length-1){qi++;draw()}};
 $('#en',r).onclick=()=>{
  if(!confirm(st.i===L-1?'آزمون پایان یابد؟':'این دفترچه بسته شود و به دفترچهٔ بعد بروید؟ بازگشت ممکن نیست.'))return;
  run.ends[st.i]=Date.now();LS.s('run',run);render()};
 draw();
 clearInterval(window.__tm);
 const tick=()=>{
  if(!location.hash.startsWith('#exam')){clearInterval(window.__tm);return}
  const left=Math.max(0,Math.round((st.end-Date.now())/1000));
  const el=$('#tm');if(!el)return;
  el.textContent=fz(Math.floor(left/60))+':'+fz(left%60);
  el.classList.toggle('low',left<300);
  if(left<=0){clearInterval(window.__tm);render()}};
 tick();window.__tm=setInterval(tick,1000);
}
Pages.exam=r=>{
 clearInterval(window.__tm);
 const exs=getExams(),run=LS.g('run',null);
 if(run){
  const ex=exs.find(e=>e.id===run.examId);
  if(!ex){LS.del('run');return Pages.exam(r)}
  return runUI(r,run,ex)}
 const t=today();
 const todays=exs.filter(e=>e.date===t&&!e.done);
 const up=exs.filter(e=>e.date>t&&!e.done).sort((a,b)=>a.date<b.date?-1:1);
 const missed=exs.filter(e=>e.date<t&&!e.done);
 const info=e=>nf(e.sections.reduce((a,s)=>a+s.qs.length,0))+' سؤال — '+nf(e.sections.reduce((a,s)=>a+s.minutes,0))+' دقیقه';
 r.innerHTML='<h2>آزمون امروز — '+fa(t)+'</h2>'+
  (todays.length?todays.map(e=>'<div class="card"><b>'+esc(e.title)+'</b><div class="muted">'+info(e)+'</div>'+e.sections.map(s=>'<div class="muted">• '+esc(s.name)+' ('+nf(s.minutes)+' دقیقه)</div>').join('')+'<button class="btn pri" data-st="'+e.id+'">شروع آزمون</button></div>').join(''):'<p class="muted">برای امروز آزمونی تعریف نشده است.</p>')+
  (up.length?'<h2>آزمون‌های آینده</h2>'+up.map(e=>'<div class="card"><b>'+esc(e.title)+'</b><div class="muted">'+fa(e.date)+' — '+info(e)+'</div></div>').join(''):'')+
  (missed.length?'<h2>برگزارنشده (تاریخ گذشته)</h2>'+missed.map(e=>'<div class="card"><b>'+esc(e.title)+'</b><div class="muted">'+fa(e.date)+'</div></div>').join(''):'');
 $$('[data-st]',r).forEach(b=>b.onclick=()=>{
  if(!confirm('با شروع، زمان از همین لحظه حساب می‌شود و دفترچه‌ها پشت‌سرهم پیش می‌روند. شروع کنیم؟'))return;
  LS.s('run',{examId:+b.dataset.st,starts:[Date.now()],ends:[],ans:{},qi:{}});render()});
};
