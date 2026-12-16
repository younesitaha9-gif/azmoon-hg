const r1=x=>Math.round(x*10)/10;
const pctOf=(c,w,n)=>n?(c-w/3)/n*100:0;
function topicAcc(hist,lesson,topic){let c=0,n=0;hist.forEach(h=>h.items.forEach(it=>{if(it.lesson===lesson&&it.topic===topic){n++;if(it.st==='c')c++}}));return (c+1)/(n+2)}
function dwOf(it,hist){if(it.d>=1&&it.d<=3)return [1,1.6,2.2][it.d-1];return 1+(1-topicAcc(hist,it.lesson,it.topic))*1.5}
function wpOf(res,hist){let s=0,t=0;res.items.forEach(it=>{const w=dwOf(it,hist);t+=w;s+=it.st==='c'?w:(it.st==='w'?-w/3:0)});return t?s/t*100:0}
function analyzeAll(){
 const rs=LS.g('results',[]).slice().sort((a,b)=>a.ts-b.ts),out=[];
 rs.forEach((r,k)=>{
  const wp=wpOf(r,rs.slice(0,k)),prev=out.slice(-8).map(o=>o.wp);
  let taraz=null;
  if(prev.length){const mu=prev.reduce((a,b)=>a+b,0)/prev.length;const sd=Math.sqrt(prev.reduce((a,b)=>a+(b-mu)*(b-mu),0)/prev.length);const z=(wp-mu)/Math.max(sd,8);taraz=Math.max(0,Math.min(10000,Math.round(5000+1500*z)))}
  out.push({res:r,wp,taraz});
 });
 return out}
function lessonStats(r){
 const m={};
 r.items.forEach(it=>{const o=m[it.lesson]=m[it.lesson]||{n:0,c:0,w:0,b:0};o.n++;o[it.st]++});
 Object.values(m).forEach(o=>o.pct=r1(pctOf(o.c,o.w,o.n)));
 return m}
function topicStats(r){
 const m={};
 r.items.forEach(it=>{const k=it.lesson+' – '+it.topic;const o=m[k]=m[k]||{n:0,c:0,w:0,b:0};o.n++;o[it.st]++});
 Object.values(m).forEach(o=>o.pct=r1(pctOf(o.c,o.w,o.n)));
 return m}
function feedback(a,all){
 const r=a.res,k=all.indexOf(a),p=k>0?all[k-1]:null,f=[],L=lessonStats(r),T=topicStats(r);
 if(p){
  const dr=r1(r.pct-p.res.pct),dw=r1(a.wp-p.wp);
  if(dr<0&&dw>=0)f.push('درصد خام نسبت به آزمون قبل '+nf(Math.abs(dr))+' واحد کمتر شد، اما با احتساب دشواری سؤال‌ها و مباحث ضعیف‌تر شما، عملکرد واقعی افت نکرده و ترازتان این را نشان می‌دهد.');
  else if(dr>=0&&dw<0)f.push('درصد خام بیشتر شد، اما سؤال‌ها آسان‌تر یا از مباحث قوی‌تر شما بودند؛ پیشرفت واقعی کمتر از درصد خام است.');
  else if(dr>=0)f.push('نسبت به آزمون قبل '+nf(dr)+' واحد پیشرفت داشتید.');
  else f.push('نسبت به آزمون قبل '+nf(Math.abs(dr))+' واحد افت داشتید.');
 }else f.push('این اولین آزمون ثبت‌شده است؛ از آزمون بعد، تراز نسبت به عملکرد خودتان محاسبه می‌شود.');
 const ls=Object.keys(L).sort((x,y)=>L[y].pct-L[x].pct);
 if(ls.length>1){f.push('قوی‌ترین درس: '+ls[0]+' ('+nf(L[ls[0]].pct)+'٪). ضعیف‌ترین درس: '+ls[ls.length-1]+' ('+nf(L[ls[ls.length-1]].pct)+'٪).')}
 const ts=Object.keys(T).filter(x=>T[x].n>=2).sort((x,y)=>T[x].pct-T[y].pct).slice(0,3).filter(x=>T[x].pct<60);
 if(ts.length)f.push('مباحثی که بیشتر نیاز به مرور دارند: '+ts.join('، ')+'.');
 const nz=r.b/r.n,wr=(r.c+r.w)?r.w/(r.c+r.w):0;
 if(nz>0.25)f.push('حدود '+nf(Math.round(nz*100))+'٪ سؤال‌ها را نزده‌اید؛ احتمالاً مدیریت زمان یا تسلط روی مباحث مشکل دارد.');
 if(wr>0.4&&r.w>=3)f.push('نسبت پاسخ‌های نادرست بالاست و نمرهٔ منفی روی درصد اثر گذاشته؛ پیش از حدس‌زدن، گزینه‌ها را حذف کنید و فقط وقتی دست‌کم دو گزینه را رد کرده‌اید حدس بزنید.');
 (r.secs||[]).forEach(s=>{if(s.used<s.minutes*0.6)f.push('دفترچهٔ «'+s.name+'» را خیلی زودتر از زمان بستید ('+nf(s.used)+' از '+nf(s.minutes)+' دقیقه)؛ برای بازبینی از زمان بیشتر استفاده کنید.')});
 const st=addDays(r.date,-7),en=addDays(r.date,-1),lg=LS.g('log',[]).filter(x=>x.date>=st&&x.date<=en),sm=sumEntries(lg);
 const low=ls.filter(l=>L[l].pct<40&&(sm[l]?sm[l].min:0)<120);
 if(low.length)f.push('در هفتهٔ پیش از آزمون برای '+low.join('، ')+' کمتر از ۲ ساعت مطالعه ثبت کرده‌اید، در حالی که درصدتان پایین است؛ زمان بیشتری به آن‌ها بدهید.');
 return f}
function karnameHTML(a,all){
 const r=a.res,L=lessonStats(r),fb=feedback(a,all);
 let h='<h2>کارنامه — '+esc(r.title)+'</h2><p>'+fa(r.date)+'</p>';
 h+=tbl(['','درست','نادرست','نزده','درصد'],[['کل',nf(r.c),nf(r.w),nf(r.b),nf(r.pct)+'٪']].concat(Object.keys(L).map(l=>[esc(l),nf(L[l].c),nf(L[l].w),nf(L[l].b),nf(L[l].pct)+'٪'])));
 h+='<p><b>تراز: '+(a.taraz===null?'— (مبنا)':nf(a.taraz))+'</b> <span class="muted">(نسبت به عملکرد خودتان و دشواری سؤال‌ها؛ نه رتبهٔ کشوری)</span></p>';
 h+='<p>درصد با احتساب دشواری: '+nf(r1(a.wp))+'٪</p>';
 h+='<h2>زمان دفترچه‌ها</h2>'+tbl(['دفترچه','زمان مجاز','زمان مصرف'],(r.secs||[]).map(s=>[esc(s.name),nf(s.minutes)+' دقیقه',nf(s.used)+' دقیقه']));
 h+='<h2>بازخورد</h2>'+fb.map(x=>'<p>• '+esc(x)+'</p>').join('');
 return h}
function questionsHTML(ex,r){
 let h='<h2>سؤالات و پاسخ تشریحی — '+esc(ex.title)+'</h2><p>'+fa(ex.date)+'</p>',n=0;
 const sel={};r.items.forEach(it=>sel[it.id]=it.sel);
 ex.sections.forEach(s=>{
  h+='<h2>'+esc(s.name)+'</h2>';
  s.qs.forEach(q=>{
   n++;
   h+='<div class="q"><b>'+nf(n)+'. ['+esc(q.lesson)+' – '+esc(q.topic)+']</b><div style="white-space:pre-wrap">'+esc(q.q)+'</div>'+
    q.o.map((o,i)=>'<div>'+nf(i+1)+') '+esc(o)+(i===q.a?' ✔ (پاسخ صحیح)':'')+(sel[q.id]===i?' ← پاسخ شما':'')+'</div>').join('')+
    '<div><b>پاسخ تشریحی:</b> '+(q.e?esc(q.e):'—')+'</div></div>'});
 });
 return h}
Pages.results=(r,args)=>{
 const all=analyzeAll();
 if(args[0]){
  const a=all.find(x=>String(x.res.id)===args[0]);
  if(!a){r.innerHTML='<p class="muted">نتیجه پیدا نشد.</p>';return}
  r.innerHTML='<div class="card" id="kn">'+karnameHTML(a,all)+'</div><button class="btn pri" id="kp">خروجی PDF کارنامه</button><button class="btn" id="qp">خروجی PDF سؤالات با پاسخ تشریحی</button><button class="btn" id="kd">حذف این نتیجه</button>';
  $('#kp',r).onclick=()=>printDoc(karnameHTML(a,all));
  $('#qp',r).onclick=()=>{const ex=getExams().find(e=>e.id===a.res.examId);if(!ex){toast('این آزمون حذف شده است');return}printDoc(questionsHTML(ex,a.res))};
  $('#kd',r).onclick=()=>{if(confirm('این نتیجه حذف شود؟')){LS.s('results',LS.g('results',[]).filter(x=>x.id!==a.res.id));go('results')}};
  return}
 r.innerHTML=all.length?all.slice().reverse().map(a=>'<div class="card" data-id="'+a.res.id+'"><b>'+esc(a.res.title)+'</b><div class="muted">'+fa(a.res.date)+'</div><div>درصد: <b>'+nf(a.res.pct)+'٪</b> — تراز: <b>'+(a.taraz===null?'—':nf(a.taraz))+'</b></div></div>').join(''):'<p class="muted">هنوز آزمونی برگزار نکرده‌اید.</p>';
 $$('[data-id]',r).forEach(c=>c.onclick=()=>go('results/'+c.dataset.id));
};
