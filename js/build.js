function getBank(){return LS.g('bank',[])}
function setBank(b){LS.s('bank',b)}
function normQ(x){
 if(!x||typeof x!=='object')return null;
 const o=(x.o||x.options||x.choices);
 const q=String(x.q||x.question||'').trim();
 const lesson=String(x.lesson||x.درس||'').trim();
 const topic=String(x.topic||x.مبحث||'').trim()||'بدون مبحث';
 let a=x.a!==undefined?x.a:x.answer;
 if(!q||!lesson||!Array.isArray(o)||o.length<2)return null;
 a=Number(a);
 if(!Number.isInteger(a)||a<0||a>=o.length)return null;
 const d=Number(x.d||x.difficulty||0);
 return {q,lesson,topic,o:o.map(v=>String(v).trim()),a,e:String(x.e||x.explanation||'').trim(),src:String(x.src||'').trim(),k:String(x.k||'').trim(),d:(d>=1&&d<=3)?d:0};
}
function importJSON(texts){
 const bank=getBank(),seen=new Set(bank.map(x=>x.lesson+'|'+x.q));
 let added=0,dup=0,bad=0;
 texts.forEach(t=>{
  let arr;try{arr=JSON.parse(t)}catch(e){bad++;return}
  if(!Array.isArray(arr))arr=arr.questions||arr.items||[];
  arr.forEach(x=>{
   const q=normQ(x);if(!q){bad++;return}
   const key=q.lesson+'|'+q.q;
   if(seen.has(key)){dup++;return}
   seen.add(key);q.id=Date.now()*1000+Math.floor(Math.random()*1000)+added;bank.push(q);added++});
 });
 setBank(bank);return {added,dup,bad};
}
Pages.build=r=>{
 const bank=getBank();
 const by={};bank.forEach(q=>{(by[q.lesson]=by[q.lesson]||{});by[q.lesson][q.topic]=(by[q.lesson][q.topic]||0)+1});
 const rows=Object.keys(by).sort().map(l=>{
  const tot=Object.values(by[l]).reduce((a,b)=>a+b,0);
  return '<details class="card"><summary><b>'+esc(l)+'</b> — '+nf(tot)+' سؤال</summary>'+
   Object.keys(by[l]).sort().map(t=>'<div class="muted">'+esc(t)+': '+nf(by[l][t])+'</div>').join('')+'</details>'}).join('');
 r.innerHTML='<div class="card"><h2>افزودن سؤال (فایل JSON)</h2>'+
  '<p class="muted">یک یا چند فایل JSON انتخاب کنید. هر سؤال باید این فیلدها را داشته باشد: lesson، topic، q، o (آرایهٔ گزینه‌ها)، a (شمارهٔ گزینهٔ درست، از ۰)، و اختیاری e (پاسخ تشریحی) و d (دشواری ۱ تا ۳).</p>'+
  '<input type="file" id="jf" accept=".json,application/json" multiple>'+
  '<button class="btn pri" id="jgo">افزودن به بانک سؤال</button><div id="jmsg" class="muted"></div></div>'+
  '<div class="card"><h2>موجودی بانک سؤال</h2><p class="muted">مجموع: '+nf(bank.length)+' سؤال (متن سؤال‌ها نمایش داده نمی‌شود)</p>'+(rows||'<p class="muted">هنوز سؤالی اضافه نشده است.</p>')+'</div>'+
  '<div class="card"><h2>حذف</h2><button class="btn" id="delall">حذف همهٔ سؤال‌ها</button></div>';
 $('#jgo',r).onclick=async()=>{
  const fs=[...$('#jf',r).files];
  if(!fs.length){toast('اول فایل انتخاب کنید');return}
  const texts=await Promise.all(fs.map(f=>f.text()));
  const res=importJSON(texts);
  $('#jmsg',r).textContent='افزوده شد: '+nf(res.added)+' | تکراری: '+nf(res.dup)+' | نامعتبر: '+nf(res.bad);
  toast('انجام شد');setTimeout(()=>render(),1500)};
 $('#delall',r).onclick=()=>{if(confirm('همهٔ سؤال‌ها حذف شود؟')){setBank([]);render()}};
};

function getExams(){return LS.g('exams',[])}
function setExams(e){LS.s('exams',e)}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mkExamUI(r){
 const bank=getBank();
 const tp={};bank.forEach(q=>{(tp[q.lesson]=tp[q.lesson]||{});tp[q.lesson][q.topic]=(tp[q.lesson][q.topic]||0)+1});
 const box=document.createElement('div');
 const tmr=new Date();tmr.setDate(tmr.getDate()+1);
 let h='<div class="card"><h2>ساخت آزمون جدید</h2><input id="xt" placeholder="عنوان آزمون (مثلاً آزمون ۱)"><label class="muted">تاریخ آزمون</label><input type="date" id="xd" value="'+isoOf(tmr)+'"><div id="xdl" class="muted"></div>';
 EXAM_SECTIONS.forEach((s,si)=>{
  h+='<div class="card"><b>'+esc(s.name)+'</b><label class="muted" style="display:block">زمان (دقیقه)</label><input type="number" id="xm'+si+'" min="1" value="'+(s.lessons.length>1?60:40)+'">';
  s.lessons.forEach((l,li)=>{
   const T=tp[l]||{},names=Object.keys(T).sort(),tot=Object.values(T).reduce((a,b)=>a+b,0);
   h+='<div style="margin-top:10px"><b>'+esc(l)+'</b>';
   if(!names.length)h+='<div class="muted">سؤالی برای این درس نیست</div>';
   else h+='<div class="muted">مباحث (اگر هیچ‌کدام را نزنید، همهٔ مباحث):</div>'+names.map(t=>'<label style="display:block"><input type="checkbox" style="width:auto" data-s="'+si+'" data-l="'+li+'" value="'+esc(t)+'"> '+esc(t)+' ('+nf(T[t])+')</label>').join('')+'<label class="muted" style="display:block">تعداد سؤال</label><input type="number" min="0" id="xc'+si+'_'+li+'" value="'+Math.min(10,tot)+'">';
   h+='</div>'});
  h+='</div>'});
 h+='<button class="btn pri" id="xgo">ساخت آزمون</button></div>';
 const ex=getExams();
 h+='<div class="card"><h2>آزمون‌های ساخته‌شده</h2>'+(ex.length?ex.slice().sort((a,b)=>a.date<b.date?1:-1).map(e=>'<div class="card"><b>'+esc(e.title)+'</b><div class="muted">'+fa(e.date)+' — '+nf(e.sections.reduce((a,s)=>a+s.qs.length,0))+' سؤال — '+(e.done?'برگزار شد':'منتظر برگزاری')+'</div><button class="btn" data-xd="'+e.id+'">حذف</button></div>').join(''):'<p class="muted">هنوز آزمونی نساخته‌اید.</p>')+'</div>';
 box.innerHTML=h;r.prepend(box);
 const lab=()=>{const v=$('#xd',box).value;$('#xdl',box).textContent=v?fa(v):''};
 $('#xd',box).oninput=lab;lab();
 $('#xgo',box).onclick=()=>{
  const date=$('#xd',box).value;
  if(!date){toast('تاریخ را انتخاب کنید');return}
  if(date<today()){toast('تاریخ نباید گذشته باشد');return}
  const secs=[];
  EXAM_SECTIONS.forEach((s,si)=>{
   const qs=[];
   s.lessons.forEach((l,li)=>{
    const el=$('#xc'+si+'_'+li,box);
    const c=el?Math.max(0,parseInt(el.value)||0):0;
    if(!c)return;
    const chosen=$$('input[data-s="'+si+'"][data-l="'+li+'"]:checked',box).map(x=>x.value);
    const pool=bank.filter(q=>q.lesson===l&&(!chosen.length||chosen.includes(q.topic)));
    shuf(pool).slice(0,c).forEach(q=>qs.push(q));
   });
   const mins=parseInt($('#xm'+si,box).value)||0;
   if(qs.length&&mins>0)secs.push({name:s.name,minutes:mins,qs});
  });
  if(!secs.length){toast('هیچ سؤالی انتخاب نشد');return}
  const exs=getExams();
  exs.push({id:Date.now(),title:$('#xt',box).value.trim()||('آزمون '+nf(exs.length+1)),date,sections:secs,done:null});
  setExams(exs);toast('آزمون ساخته شد ✅');render()};
 $$('[data-xd]',box).forEach(b=>b.onclick=()=>{if(confirm('این آزمون حذف شود؟')){setExams(getExams().filter(e=>String(e.id)!==b.dataset.xd));render()}});
}
(function(){const base=Pages.build;Pages.build=function(r,a){base(r,a);mkExamUI(r)}})();
