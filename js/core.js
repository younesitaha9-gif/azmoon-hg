'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS={g(k,d){try{const v=localStorage.getItem('aj_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},s(k,v){localStorage.setItem('aj_'+k,JSON.stringify(v))},del(k){localStorage.removeItem('aj_'+k)}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LESSONS=['زیست','ریاضی','شیمی','فیزیک','سلامت و هویت','فارسی','عربی','زبان','زمین','دینی'];
const EXAM_SECTIONS=[{name:'دفترچهٔ ۱ – زیست',lessons:['زیست']},{name:'دفترچهٔ ۲ – فیزیک و شیمی',lessons:['فیزیک','شیمی']},{name:'دفترچهٔ ۳ – زمین و ریاضی',lessons:['زمین','ریاضی']}];
const pad=n=>String(n).padStart(2,'0');
const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>isoOf(new Date());
const dOf=iso=>new Date(iso+'T12:00:00');
const fa=(iso,o)=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',o||{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(dOf(iso));
const nf=n=>new Intl.NumberFormat('fa-IR').format(n);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)}

const Pages={};
const TITLES={home:'آزمون جیبی',exam:'شرکت در آزمون',log:'گزارش کار',build:'ساخت آزمون',results:'نتایج آزمون'};
function go(n){location.hash=n}

const unlocked=()=>sessionStorage.getItem('aj_ok')==='1';
async function sha(s){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ajibi:'+s));return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}
let pinBuf='',pinStage=0,pinFirst='';
function drawPin(){
 const has=!!LS.g('pin',null);
 $('#pt').textContent=has?'رمز را وارد کنید':(pinStage===0?'یک رمز ۴ رقمی بسازید':'رمز را دوباره وارد کنید');
 $('#dots').innerHTML=[0,1,2,3].map(i=>'<i class="'+(i<pinBuf.length?'on':'')+'"></i>').join('');
 $('#forgot').hidden=!has}
function showPin(){$('#pin').hidden=false;$('#bar').hidden=true;$('#app').hidden=true;pinBuf='';pinStage=0;$('#pmsg').textContent='';drawPin()}
async function pinKey(k){
 if(k==='⌫'){pinBuf=pinBuf.slice(0,-1);drawPin();return}
 if(k===''||pinBuf.length>=4)return;
 pinBuf+=k;drawPin();
 if(pinBuf.length<4)return;
 const has=LS.g('pin',null);
 if(has){
  if(await sha(pinBuf)===has){sessionStorage.setItem('aj_ok','1');render()}
  else{$('#pmsg').textContent='رمز اشتباه است';pinBuf='';setTimeout(drawPin,250)}
 }else if(pinStage===0){pinFirst=pinBuf;pinStage=1;pinBuf='';$('#pmsg').textContent='';drawPin()}
 else if(pinBuf===pinFirst){LS.s('pin',await sha(pinBuf));sessionStorage.setItem('aj_ok','1');render()}
 else{$('#pmsg').textContent='دو رمز یکی نبود؛ از اول';pinStage=0;pinBuf='';drawPin()}}
function initPin(){
 $('#pad').innerHTML=['1','2','3','4','5','6','7','8','9','','0','⌫'].map(k=>k===''?'<span></span>':'<button data-k="'+k+'">'+k+'</button>').join('');
 $$('#pad button').forEach(b=>b.onclick=()=>pinKey(b.dataset.k));
 addEventListener('keydown',e=>{if($('#pin').hidden)return;if(/^[0-9]$/.test(e.key))pinKey(e.key);else if(e.key==='Backspace')pinKey('⌫')});
 $('#forgot').onclick=()=>{
  if(confirm('با ادامه، رمز و همهٔ اطلاعات برنامه (آزمون‌ها، سؤال‌ها، گزارش‌ها) پاک می‌شود. ادامه می‌دهید؟')){
   Object.keys(localStorage).filter(k=>k.startsWith('aj_')).forEach(k=>localStorage.removeItem(k));
   sessionStorage.clear();location.hash='home';showPin()}}}

function render(){
 if(!unlocked()){showPin();return}
 $('#pin').hidden=true;$('#bar').hidden=false;$('#app').hidden=false;
 const h=(location.hash||'#home').slice(1).split('/');
 const name=Pages[h[0]]?h[0]:'home';
 const root=$('#app');root.innerHTML='';
 $('#title').textContent=TITLES[name]||'آزمون جیبی';
 $('#back').hidden=name==='home';
 Pages[name](root,h.slice(1));
 scrollTo(0,0)}

Pages.home=r=>{
 r.innerHTML='<div class="hero"><img src="icon-192.png" alt=""><h1>آزمون جیبی</h1><p class="muted">'+fa(today())+'</p></div><div class="grid">'+
 [['exam','شرکت در آزمون'],['log','گزارش کار'],['build','ساخت آزمون'],['results','نتایج آزمون']].map(([k,t])=>'<button class="tile" data-go="'+k+'">'+t+'</button>').join('')+'</div>';
 $$('[data-go]',r).forEach(b=>b.onclick=()=>go(b.dataset.go))};

addEventListener('hashchange',render);
addEventListener('DOMContentLoaded',()=>{
 initPin();
 $('#back').onclick=()=>{history.length>1?history.back():go('home')};
 render();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})});
