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
