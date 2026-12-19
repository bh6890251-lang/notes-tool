(() => {
 'use strict';
 const source=Object.freeze({url:"https://tcvlffipaxrxvlmaliaq.supabase.co",key:"sb_publishable_Nno92kn3tJq0GTcfLqYQjg_7_3YJG4b"});
 const ownKey='halaqa_registered_session_v1';const id=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;const encoded=new TextEncoder();
 const routes=Object.freeze({entry:new URL('./teacher-access.html',location.href).href,workspace:new URL('./teacher-workspace.html',location.href).href});
 const state=s=>!!s&&id.test(s.scope)&&typeof s.name==='string'&&s.name.length>=2&&/^hsu1_[0-9a-f]{64}$/.test(s.session);
 function remember(s){if(!state(s))throw Error('state');sessionStorage.setItem(ownKey,JSON.stringify({scope:s.scope,name:s.name,session:s.session}));}
 function current(){try{const s=JSON.parse(sessionStorage.getItem(ownKey)||'null');return state(s)?s:null}catch(_){return null}}
 function clear(){try{sessionStorage.removeItem(ownKey)}catch(_){}}
 async function request(op,data){
  if(navigator.onLine===false)throw Error('offline');
  let r;try{r=await fetch(source.url+'/functions/v1/halaqa-teacher-auth-v1',{method:'POST',headers:{apikey:source.key,'Content-Type':'application/json'},body:JSON.stringify({op,data}),signal:AbortSignal.timeout(12000),cache:'no-store',credentials:'omit',redirect:'error'})}catch(_){throw Error('offline')}
  const o=await r.json().catch(()=>null);if(!r.ok||o?.ok!==true)throw Error(r.status===429?'wait':r.status===503?'unavailable':'access');return o;
 }
 const keyFor=scope=>{if(!id.test(scope))throw Error('scope');return 'halaqa:registered:'+scope+':'};
 // Unverified URL parameters never select a storage namespace. Access follows a live session response.
 const scopeStorage=scope=>{const p=keyFor(scope),native=window.localStorage, visible=()=>Object.keys(native).filter(k=>k.startsWith(p));return Object.freeze({getItem:k=>native.getItem(p+k),setItem:(k,v)=>native.setItem(p+k,v),removeItem:k=>native.removeItem(p+k),key:i=>visible()[i]?.slice(p.length)??null,get length(){return visible().length},clear:()=>visible().forEach(k=>native.removeItem(k))})};
 const go=()=>location.replace(routes.workspace), entry=()=>location.replace(routes.entry);
 if(location.pathname.endsWith('/teacher-workspace.html')){
  const q=selector=>document.querySelector(selector),view=q('#halreg-workspace-gate');let suspended=false,checked=0;
  async function guard(s){const check=await request('session',{session:s.session});if(check.scope!==s.scope||current()?.session!==s.session||!/^[0-9a-f]{64}$/.test(check.local_key))throw Error('access');return {...s,name:check.name,localKey:check.local_key}}
  function cover(v){document.documentElement.toggleAttribute('data-halreg-locked',v);view.hidden=!v}
  const load=async()=>{
   const stored=current();if(!stored){entry();return}
   try{
    const s=await guard(stored);const scope=s.scope,p=keyFor(scope),storage=scopeStorage(scope);checked=Date.now();
    let usable=true;
    Object.defineProperty(window,'__HALREG_SCOPE',{value:Object.freeze({scope,secret:s.session,localKey:s.localKey,name:s.name,storage,db:n=>p+n,key:k=>typeof k==='string'&&k.startsWith(p)?k.slice(p.length):undefined,valid:()=>usable&&current()?.session===s.session,logout:async()=>{usable=false;cover(true);clear();try{await request('logout',{session:s.session})}catch(_){}entry()},rotate:()=>location.replace(routes.entry+'?recovery=1')}),writable:false,configurable:false});
    const blocks=[...document.querySelectorAll('script[data-halreg-start]')];if(blocks.length!==3)throw Error('layout');
    for(const b of blocks){const el=document.createElement('script');el.textContent=b.textContent;b.after(el);b.remove()}
    if(!window.__booted&&!document.querySelector('#lk'))throw Error('layout');
    cover(false);view.hidden=true;
    async function resume(force=false){
     if(suspended||!force&&Date.now()-checked<60000)return;
     suspended=true;cover(true);
     try{await guard(s);checked=Date.now();cover(false)}catch(e){usable=false;if(e.message==='access')clear();entry()}
     finally{suspended=false}
    }
    window.addEventListener('pageshow',e=>{if(e.persisted)void resume(true)});
    window.addEventListener('pagehide',()=>cover(true));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)void resume()});
    setInterval(()=>{if(!document.hidden)void resume(true)},900000);
   }catch(e){if(e.message==='access'){clear();entry();return}const status=q('#halreg-gate-status');if(status)status.textContent='ما قدرنا نتحقّق من الحساب. اتصل بالإنترنت وحاول من جديد.';const retry=q('#halreg-gate-retry');if(retry)retry.hidden=false;}
  };
  q('#halreg-gate-retry')?.addEventListener('click',()=>location.reload());void load();return;
 }
 const by=id=>document.getElementById(id);
 const form=by('auth-form'),msg=by('auth-status'),save=by('recovery-saved'),enter=by('enter-scope');
 let kind='login',pending=null,featureOpen=false,busy=false;
 function status(text){msg.textContent=text;}
 function selectMode(mode){
  if(busy||!['login','register','recover','rotate'].includes(mode))return;
  kind=mode;const pass=by('auth-password');form.hidden=false;by('recovery-view').hidden=true;
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===kind));
  by('auth-namebox').hidden=kind==='rotate';by('auth-name').required=kind!=='rotate';
  by('auth-recbox').hidden=kind!=='recover';by('auth-code').required=kind==='recover';
  by('auth-pw-label').textContent=kind==='recover'?'كلمة السر الجديدة':'كلمة السر';
  pass.autocomplete=['register','recover'].includes(kind)?'new-password':'current-password';pass.value='';
  by('auth-submit').textContent=({login:'دخول',register:'إنشاء حلقة جديدة',recover:'استرداد الحساب',rotate:'إنشاء رمز استرداد جديد'})[kind];
  by('auth-context').textContent=({login:'للحسابات الجديدة المسجّلة بالاسم فقط. حسابك القديم يظل من زر الدخول في البرنامج.',register:'تبدأ بحلقة فاضية تخصك. ما بدك بريد إلكتروني أو رمز دعوة.',recover:'أدخل رمز الاسترداد اللي حفظته، واختر كلمة سر جديدة.',rotate:'أكد كلمة السر. الرمز الجديد بيلغي الرمز والجلسات القديمة.'})[kind];status('');
 }
 for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>selectMode(b.dataset.mode));
 save.addEventListener('change',()=>{enter.disabled=!save.checked});
 enter.addEventListener('click',()=>{if(!save.checked||!pending)return;try{remember(pending);pending=null;by('one-time-code').textContent='';go()}catch(_){status('هذا المتصفح ما حفظ الجلسة. تأكّد من حفظ الرمز ثم جرّب تسجيل الدخول.')}});
 by('copy-code').addEventListener('click',async()=>{if(!pending)return;try{await navigator.clipboard.writeText(pending.recovery);by('copy-status').textContent='نُسخ الرمز.'}catch(_){by('copy-status').textContent='انسخ الرمز أو اكتبه وخبّيه بمكان آمن.'}});
 by('password-show').addEventListener('click',()=>{const pass=by('auth-password');pass.type=pass.type==='password'?'text':'password';by('password-show').setAttribute('aria-pressed',String(pass.type==='text'));by('password-show').textContent=pass.type==='text'?'إخفاء كلمة السر':'إظهار كلمة السر'});
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(busy)return;
  if(kind==='register'&&!featureOpen){status('التسجيل الجديد غير متاح حاليًا.');return}
  const pass=by('auth-password'),password=pass.value,name=by('auth-name').value.trim();
  if([...password].length<15||encoded.encode(password).length>72||/^\s*$/u.test(password)){status('اختَر كلمة سر من ١٥ حرفًا على الأقل. إذا كانت طويلة جدًا، اختصرها شوي.');return}
  const data=kind==='rotate'?{session:current()?.session,password}:{name,password};
  if(kind==='recover')data.code=by('auth-code').value.replace(/\s+/g,'').toLowerCase();
  if(kind==='rotate'&&!data.session){status('سجّل دخولك أولاً.');return}
  busy=true;by('auth-submit').disabled=true;status('جارٍ المعالجة…');
  try{
   const r=await request(kind,data);if(!state(r))throw Error('unavailable');pass.value='';by('auth-code').value='';status('');
   if(kind==='login'){remember(r);go();return}
   if(!/^[0-9a-f]{64}$/.test(r.recovery))throw Error('unavailable');
   pending=r;by('one-time-code').textContent=r.recovery;form.hidden=true;save.checked=false;enter.disabled=true;by('recovery-view').hidden=false;by('recovery-title').focus();
  }catch(e){pass.value='';status(({offline:'تعذّر الاتصال. جرّب مرة تانية لما يرجع الإنترنت.',wait:'محاولات كثيرة الآن. انتظر شوي قبل ما تجرّب مرة ثانية.',unavailable:kind==='register'?'ما تأكّدنا من إنشاء الحساب. جرّب تسجيل الدخول أولًا؛ ما كرّرنا الطلب.':'الخدمة غير متاحة حاليًا. ما كرّرنا الطلب.',access:'تعذّر إكمال الطلب. راجع الاسم وكلمة السر أو رمز الاسترداد.'})[e.message]||'تعذّر إكمال الطلب.')}
  finally{busy=false;by('auth-submit').disabled=false}
 });
 window.addEventListener('pagehide',()=>{if(pending){pending=null;by('one-time-code').textContent=''}});
 if(new URL(location.href).searchParams.get('recovery')==='1'&&current()){selectMode('rotate');by('rotate-mode').hidden=false;}else selectMode('login');
 void request('info',{}).then(x=>{featureOpen=x.open===true;by('register-mode').hidden=!featureOpen;by('enroll-status').textContent=featureOpen?'التسجيل متاح للمحفّظين الجدد.':'التسجيل الجديد غير متاح حاليًا.'}).catch(()=>{by('enroll-status').textContent='تعذّر التحقّق من توفر التسجيل الآن.'});
})();
