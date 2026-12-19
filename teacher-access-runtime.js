(() => {
 'use strict';
 const source=Object.freeze({url:"https://tcvlffipaxrxvlmaliaq.supabase.co",key:"sb_publishable_Nno92kn3tJq0GTcfLqYQjg_7_3YJG4b"});
 const ownKey='halaqa_registered_session_v1',deviceKey='halaqa_registered_device_v1';const id=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;const encoded=new TextEncoder();
 const routes=Object.freeze({entry:new URL('./teacher-access.html',location.href).href,workspace:new URL('./teacher-workspace.html',location.href).href});
 const state=s=>!!s&&id.test(s.scope)&&typeof s.name==='string'&&s.name.length>=2&&/^hsu1_[0-9a-f]{64}$/.test(s.session);
 function tab(){try{const s=JSON.parse(sessionStorage.getItem(ownKey)||'null');return state(s)?s:null}catch(_){return null}}
 function marker(){try{const d=JSON.parse(window.localStorage.getItem(deviceKey)||'null');return d&&id.test(d.device)&&typeof d.pending==='boolean'?d:null}catch(_){return null}}
 function current(){const s=tab(),m=marker();return s&&(!s.device||m?.device===s.device&&!m.pending)?s:null;}
 function remember(s,device){if(!state(s))throw Error('state');sessionStorage.setItem(ownKey,JSON.stringify({scope:s.scope,name:s.name,session:s.session,...(device?{device}:{})}));}
 function clear(token){try{if(!token||tab()?.session===token)sessionStorage.removeItem(ownKey)}catch(_){} }
 function setMark(device,pending=false){try{window.localStorage.setItem(deviceKey,JSON.stringify({device,pending}));return marker()?.device===device&&marker()?.pending===pending}catch(_){return false}}
 function forgetMark(device){try{if(marker()?.device===device)window.localStorage.removeItem(deviceKey)}catch(_){} }
 function cookiePossible(){try{window.localStorage.getItem(deviceKey);return !!navigator.locks&&!!window.isSecureContext}catch(_){return false}}
 const lock=fn=>cookiePossible()?navigator.locks.request('halaqa-new-teacher-remember-v1',fn):Promise.reject(Error('unavailable'));
 async function deviceRequest(op,data){return request(op,data,true)}
 async function flushLogout(session=null){
  const x=marker();if(!x?.pending)return;
  await lock(async()=>{const m=marker();if(!m?.pending||m.device!==x.device)return;await deviceRequest('end',{device:m.device,session});forgetMark(m.device)});
 }
 async function restore(expected=null){
  const x=marker();if(!x||x.pending)return null;
  return lock(async()=>{
   const snap=marker();if(!snap||snap.pending||snap.device!==x.device||expected?.device&&expected.device!==x.device)throw Error('changed');
   try{
    const r=await deviceRequest('refresh',{device:x.device}),now=marker();
    if(now?.device!==x.device||now.pending)throw Error('changed');
    if(!state(r)||r.device!==x.device||expected&&r.scope!==expected.scope)throw Error('access');
    remember(r,x.device);return {...r,device:x.device};
   }catch(e){if(e.message==='access'){forgetMark(x.device);clear(expected?.session||null);}throw e}
  });
 }
 async function request(op,data,device=false){
  if(navigator.onLine===false)throw Error('offline');
  let r;try{r=await fetch(source.url+(device?'/functions/v1/halaqa-teacher-remember-v1':'/functions/v1/halaqa-teacher-auth-v1'),{method:'POST',headers:{apikey:source.key,'Content-Type':'application/json'},body:JSON.stringify({op,data}),signal:AbortSignal.timeout(12000),cache:'no-store',credentials:device?'include':'omit',redirect:'error'})}catch(_){throw Error('offline')}
  const o=await r.json().catch(()=>null);if(!r.ok||o?.ok!==true)throw Error(r.status===429?'wait':r.status>=500?'unavailable':'access');return o;
 }
 const keyFor=scope=>{if(!id.test(scope))throw Error('scope');return 'halaqa:registered:'+scope+':'};
 // Unverified URL parameters never select a storage namespace. Access follows a live session response.
 const scopeStorage=scope=>{const p=keyFor(scope),native=window.localStorage, visible=()=>Object.keys(native).filter(k=>k.startsWith(p));return Object.freeze({getItem:k=>native.getItem(p+k),setItem:(k,v)=>native.setItem(p+k,v),removeItem:k=>native.removeItem(p+k),key:i=>visible()[i]?.slice(p.length)??null,get length(){return visible().length},clear:()=>visible().forEach(k=>native.removeItem(k))})};
 const go=()=>location.replace(routes.workspace), entry=()=>location.replace(routes.entry);
 if(location.pathname.endsWith('/teacher-workspace.html')){
  const q=selector=>document.querySelector(selector),view=q('#halreg-workspace-gate');let suspended=false,checked=0;
  const signIn=()=>location.replace(routes.entry+'?sign-in=1');
  function retry(){const status=q('#halreg-gate-status');if(status)status.textContent='ما قدرنا نتحقّق من الحساب. اتصل بالإنترنت وحاول من جديد.';const b=q('#halreg-gate-retry');if(b)b.hidden=false;const l=q('#halreg-gate-logout');if(l)l.hidden=!(tab()||marker()&&!marker().pending);}
  async function logout(s){
   cover(true);const m=marker();clear(s?.session);
   if(m&&!m.pending&&(!s||s.device===m.device)){
    if(setMark(m.device,true)){try{await flushLogout(s?.device===m.device?s.session:null)}catch(_){} }
    else {try{await lock(async()=>{await deviceRequest('end',{device:m.device,session:s?.device===m.device?s.session:null});forgetMark(m.device)})}catch(_){retry();return}}
   }
   if(s?.session){try{await request('logout',{session:s.session})}catch(_){} }
   entry();
  }
  async function guarded(s){
   if(!s){try{s=await restore()}catch(e){if(e.message==='access'||e.message==='changed'){entry();return null}throw e}}
   if(!s){entry();return null}
   try{return await guard(s)}catch(e){if(e.message!=='access')throw e;if(s.device){try{const r=await restore(s);if(r)return await guard(r)}catch(x){if(x.message!=='access'&&x.message!=='changed')throw x}}
    clear(s.session);entry();return null}
  }
  async function guard(s){const check=await request('session',{session:s.session});if(check.scope!==s.scope||current()?.session!==s.session||!/^[0-9a-f]{64}$/.test(check.local_key))throw Error('access');return {...s,name:check.name,localKey:check.local_key}}
  function cover(v){document.documentElement.toggleAttribute('data-halreg-locked',v);view.hidden=!v}
  const load=async()=>{
   try{
    if(marker()?.pending){try{await flushLogout()}catch(_){} }
    if(tab()?.device&&!current()){clear(tab().session);signIn();return}
    const prior=current(),s=await guarded(prior);if(!s)return;
    if(prior?.device===s.device&&s.device){try{await lock(async()=>{if(marker()?.device===s.device&&!marker()?.pending)await deviceRequest('check',{device:s.device})})}catch(e){if(e.message==='access'&&marker()?.device===s.device){forgetMark(s.device);clear(s.session);signIn();return}}}
    const scope=s.scope,p=keyFor(scope),storage=scopeStorage(scope);checked=Date.now();
    let usable=true;
    Object.defineProperty(window,'__HALREG_SCOPE',{value:Object.freeze({scope,secret:s.session,localKey:s.localKey,name:s.name,storage,db:n=>p+n,key:k=>typeof k==='string'&&k.startsWith(p)?k.slice(p.length):undefined,valid:()=>usable&&current()?.session===s.session,logout:async()=>{usable=false;await logout(s)},rotate:()=>location.replace(routes.entry+'?recovery=1')}),writable:false,configurable:false});
    const blocks=[...document.querySelectorAll('script[data-halreg-start]')];if(blocks.length!==3)throw Error('layout');
    for(const b of blocks){const el=document.createElement('script');el.textContent=b.textContent;b.after(el);b.remove()}
    if(!window.__booted&&!document.querySelector('#lk'))throw Error('layout');
    cover(false);view.hidden=true;
    async function resume(force=false){
     if(suspended||!force&&!document.documentElement.hasAttribute('data-halreg-locked')&&Date.now()-checked<60000)return;
     suspended=true;cover(true);
     try{const refreshed=await guarded(current());if(!refreshed)return;if(refreshed.session!==s.session){location.reload();return}usable=true;checked=Date.now();cover(false)}catch(e){usable=false;retry()}
     finally{suspended=false}
    }
    window.addEventListener('storage',e=>{if((e.key===deviceKey||e.key===null)&&s.device&&current()?.session!==s.session){usable=false;cover(true);clear(s.session);signIn()}});
    window.addEventListener('pageshow',e=>{if(e.persisted)void resume(true)});
    window.addEventListener('pagehide',()=>cover(true));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)void resume()});
    setInterval(()=>{if(!document.hidden)void resume(true)},900000);
   }catch(_){retry();}
  };
  q('#halreg-gate-retry')?.addEventListener('click',()=>location.reload());q('#halreg-gate-logout')?.addEventListener('click',()=>void logout(tab()));void load();return;
 }
 const by=id=>document.getElementById(id);
 const form=by('auth-form'),msg=by('auth-status'),save=by('recovery-saved'),enter=by('enter-scope');
 let kind='login',pending=null,featureOpen=false,busy=false,canRemember=false;
 const keep=by('remember-device'),wrap=by('remember-wrap');
 const rotation=new URL(location.href).searchParams.get('recovery')==='1';
 if(!rotation&&!new URL(location.href).searchParams.has('sign-in')&&(current()||marker()&&!marker().pending)){go();return;}
 const readyOptions=async()=>{
  try{if(marker()?.pending)await flushLogout();if(keep&&cookiePossible()){const r=await deviceRequest('info',{});canRemember=r.available===true;wrap.hidden=!canRemember||kind==='rotate'}}catch(_){}
 };
 async function sign(op,data,retain){
  if(!retain)return request(op,data);
  return lock(async()=>{
   await deviceRequest('probe',{write:true});const probe=await deviceRequest('probe',{write:false});
   if(!probe.supported)throw Error('no-cookie');
   const copy=await deviceRequest(op,data);
   try{await deviceRequest('check',{device:copy.device})}catch(_){copy.device=null;copy.notRemembered=true;}
   return copy;
  });
 }
 function finish(s){
  if(s.device&&id.test(s.device)&&setMark(s.device)){remember(s,s.device);return true;}
  remember(s,null);return !s.device&&!s.notRemembered;
 }

 function status(text){msg.textContent=text;}
 function selectMode(mode){
  if(busy||!['login','register','recover','rotate'].includes(mode))return;
  kind=mode;if(keep){keep.checked=false;wrap.hidden=!canRemember||mode==='rotate';}const pass=by('auth-password');form.hidden=false;by('recovery-view').hidden=true;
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
 enter.addEventListener('click',()=>{if(!save.checked||!pending)return;try{if(!finish(pending)){pending.device=null;pending.notRemembered=false;status('المتصفح ما قدر يحفظ الدخول بعد الإغلاق. اضغط فتح حلقتي مرة ثانية للدخول لهالمرة فقط.');return}pending=null;by('one-time-code').textContent='';go()}catch(_){status('هذا المتصفح ما حفظ الجلسة. تأكّد من حفظ الرمز ثم جرّب تسجيل الدخول.')}});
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
  const retain=canRemember&&kind!=='rotate'&&keep?.checked===true;
  busy=true;if(by('enter-this-tab'))by('enter-this-tab').hidden=true;by('auth-submit').disabled=true;status('جارٍ المعالجة…');
  try{
   const r=await sign(kind,data,retain);if(!state(r))throw Error('unavailable');pass.value='';by('auth-code').value='';status('');
   if(kind==='login'){if(!finish(r)){if(by('enter-this-tab'))by('enter-this-tab').hidden=false;status('المتصفح ما قدر يحفظ الدخول بعد الإغلاق. فيك تفتح حلقتك لهالمرة فقط.');return}go();return}
   if(!/^[0-9a-f]{64}$/.test(r.recovery))throw Error('unavailable');
   if(kind==='rotate'&&current()?.device){const d=current().device;setMark(d,true);void flushLogout().catch(()=>{});}
   pending=r;by('one-time-code').textContent=r.recovery;form.hidden=true;save.checked=false;enter.disabled=true;by('recovery-view').hidden=false;by('recovery-title').focus();
  }catch(e){pass.value='';status(({'no-cookie':'المتصفح ما بدعم حفظ الدخول. شيل علامة الحفظ وسجّل دخول لهالمرة فقط.',offline:'تعذّر الاتصال. جرّب مرة تانية لما يرجع الإنترنت.',wait:'محاولات كثيرة الآن. انتظر شوي قبل ما تجرّب مرة ثانية.',unavailable:kind==='register'?'ما تأكّدنا من إنشاء الحساب. جرّب تسجيل الدخول أولًا؛ ما كرّرنا الطلب.':'الخدمة غير متاحة حاليًا. ما كرّرنا الطلب.',access:'تعذّر إكمال الطلب. راجع الاسم وكلمة السر أو رمز الاسترداد.'})[e.message]||'تعذّر إكمال الطلب.')}
  finally{busy=false;by('auth-submit').disabled=false}
 });
 window.addEventListener('pagehide',()=>{if(pending){pending=null;by('one-time-code').textContent=''}});
 by('enter-this-tab')?.addEventListener('click',go);void readyOptions();
 if(rotation&&current()){selectMode('rotate');by('rotate-mode').hidden=false;}else selectMode('login');
 void request('info',{}).then(x=>{featureOpen=x.open===true;by('register-mode').hidden=!featureOpen;by('enroll-status').textContent=featureOpen?'التسجيل متاح للمحفّظين الجدد.':'التسجيل الجديد غير متاح حاليًا.'}).catch(()=>{by('enroll-status').textContent='تعذّر التحقّق من توفر التسجيل الآن.'});
})();
