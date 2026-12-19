/* BRECHA · accesibilidad de diálogos (WCAG 2.2): al abrir, el foco entra en el diálogo y no se escapa con Tab;
   al cerrar, vuelve al control que lo abrió. Compartido por index.html y golpe.html. */
(function(){
const stack=[];const SEL='a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
const vis=el=>el.offsetParent!==null||el===document.activeElement;
window.A11Y={
 open(el,focusEl){if(!el)return;const prev=document.activeElement;const i=stack.findIndex(o=>o.el===el);if(i>=0)stack.splice(i,1);stack.push({el,prev});
  requestAnimationFrame(()=>{const f=focusEl||el.querySelector('[autofocus]')||el.querySelector(SEL);if(f&&!el.contains(document.activeElement))f.focus({preventScroll:true})})},
 close(el){const i=stack.findIndex(o=>o.el===el);if(i<0)return;const{prev}=stack.splice(i,1)[0];if(prev&&prev.focus&&document.contains(prev))prev.focus({preventScroll:true})},
 refocus(el){const f=el&&el.querySelector(SEL);if(f&&!el.contains(document.activeElement))f.focus({preventScroll:true})}};
addEventListener('keydown',e=>{if(e.key!=='Tab'||!stack.length)return;const{el}=stack[stack.length-1];if(!document.contains(el)||el.hidden){stack.pop();return}
 const items=[...el.querySelectorAll(SEL)].filter(vis);if(!items.length)return;const a=items[0],z=items[items.length-1];
 if(!el.contains(document.activeElement)){e.preventDefault();a.focus();return}
 if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}},true);
})();
/* BRECHA · cuentas, ranking y partidas guardadas (compartido por index.html y golpe.html).
   Con Supabase configurado en config.js usa la base de datos real; si no, un modo demostración
   que lo guarda todo en este navegador. */
(function(){
const C=window.BRECHA_CONFIG||{};
const live=!!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY);
const PTS=[10,20,35,60],NICK_RE=/^[A-Za-z0-9_-]{3,16}$/,MAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEMO=[['Gh0stLock',2140,61],['ZeroDay',1875,58],['N3onRat',1610,49],['Termita',1390,44],['xVarHack',1205,40],['Cobalto',980,33],['Pinza',760,29],['Sk1llBar',540,21],['LowKey',395,17],['Rookie77',210,11]];
/* modo demostración: todo en localStorage */
const LS='brecha.cuenta.demo';
let MEM=null; // copia en memoria por si el navegador no deja usar localStorage (vista previa, modo privado)
const ld=()=>{try{const v=localStorage.getItem(LS);if(v)return JSON.parse(v)}catch(e){}return MEM?JSON.parse(JSON.stringify(MEM)):{users:{}}};
const sv=d=>{MEM=JSON.parse(JSON.stringify(d));try{localStorage.setItem(LS,JSON.stringify(d))}catch(e){}};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)}; // solo demo, no es seguridad real
const listeners=new Set();

const A=window.CUENTA={live,NICK_RE,esc,sb:null,uid:null,me:null,email:null,anon:true,failed:false,
 onChange(f){listeners.add(f)},
 emit(){listeners.forEach(f=>{try{f(this)}catch(e){}})},
 /* invitado = sin cuenta con correo: puede jugar y usar un alias, pero no guarda partida */
 get guest(){return!this.me||this.anon},
 init(){if(this._p)return this._p;this._p=(async()=>{
  if(!live){const d=ld();if(d.cur&&d.users[d.cur]){const u=d.users[d.cur];this.me={nick:u.nick,points:u.points,wins:u.wins};this.email=d.cur;this.anon=false}
   else if(d.anon){this.me={...d.anon};this.anon=true}return}
  await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';sc.onload=res;sc.onerror=()=>rej(new Error('No se pudo cargar Supabase'));document.head.appendChild(sc)});
  this.sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
  const {data}=await this.sb.auth.getSession();
  if(data.session)await this._load(data.session.user)})().catch(e=>{this.failed=true;throw e});return this._p},
 async _load(user){this.uid=user.id;this.anon=!!user.is_anonymous;this.email=user.email||null;
  let r=await this.sb.from('profiles').select('nick,points,wins').eq('id',this.uid).maybeSingle();if(r.error)throw r.error;
  if(!r.data&&user.user_metadata&&user.user_metadata.nick){const nick=user.user_metadata.nick;const i=await this.sb.from('profiles').insert({id:this.uid,nick});if(!i.error)r={data:{nick,points:0,wins:0}}}
  this.me=r.data},
 /* alias rápido para el ranking, sin correo */
 async join(nick){
  if(!NICK_RE.test(nick))throw new Error('De 3 a 16 caracteres: letras, números, _ o -.');
  if(!live){const d=ld();if(Object.values(d.users).some(u=>u.nick.toLowerCase()===nick.toLowerCase()))throw new Error('Ese alias ya está cogido.');d.anon={nick,points:0,wins:0};sv(d);this.me={...d.anon};this.anon=true;this.emit();return}
  if(!this.uid){const {data,error}=await this.sb.auth.signInAnonymously();if(error)throw error;this.uid=data.user.id;this.anon=true}
  const {error}=await this.sb.from('profiles').insert({id:this.uid,nick});
  if(error){if(error.code==='23505')throw new Error('Ese alias ya está cogido.');throw error}
  this.me={nick,points:0,wins:0};this.emit()},
 async signUp(nick,email,pass){
  if(!NICK_RE.test(nick)&&!(this.me&&this.anon))throw new Error('Alias: de 3 a 16 caracteres, letras, números, _ o -.');
  if(!MAIL_RE.test(email))throw new Error('Escribe un correo válido.');
  if(pass.length<8)throw new Error('La contraseña necesita al menos 8 caracteres.');
  if(!live){const d=ld();if(d.users[email])throw new Error('Ya hay una cuenta con ese correo.');
   const keep=this.me&&this.anon?this.me:null;const n=keep?keep.nick:nick;
   if(!keep&&Object.values(d.users).some(u=>u.nick.toLowerCase()===n.toLowerCase()))throw new Error('Ese alias ya está cogido.');
   d.users[email]={nick:n,pw:hash(pass),points:keep?keep.points:0,wins:keep?keep.wins:0,save:null};d.cur=email;delete d.anon;sv(d);
   this.me={nick:n,points:d.users[email].points,wins:d.users[email].wins};this.email=email;this.anon=false;this.emit();return 'ok'}
  if(this.uid&&this.anon&&this.me){const {error}=await this.sb.auth.updateUser({email,password:pass});if(error)throw error;return 'confirm'}
  const {data,error}=await this.sb.auth.signUp({email,password:pass,options:{data:{nick}}});
  if(error)throw error;if(!data.session)return 'confirm';
  await this._load(data.session.user);this.emit();return 'ok'},
 async signIn(email,pass){
  if(!live){const d=ld(),u=d.users[email];if(!u||u.pw!==hash(pass))throw new Error('Correo o contraseña incorrectos.');d.cur=email;sv(d);this.me={nick:u.nick,points:u.points,wins:u.wins};this.email=email;this.anon=false;this.emit();return}
  const {data,error}=await this.sb.auth.signInWithPassword({email,password:pass});if(error)throw new Error('Correo o contraseña incorrectos.');
  await this._load(data.user);this.emit()},
 async signOut(){
  if(!live){const d=ld();d.cur=null;sv(d)}else{await this.sb.auth.signOut()}
  this.me=null;this.uid=null;this.email=null;this.anon=true;this.emit()},
 /* ranking */
 async submit(game,d,ms){
  if(!this.me)return 0;
  if(!live){const s=ld();const u=this.anon?s.anon:s.users[this.email];u.points+=PTS[d];u.wins++;sv(s);this.me.points=u.points;this.me.wins=u.wins;return PTS[d]}
  const {data,error}=await this.sb.rpc('submit_result',{p_game:game,p_diff:d,p_ms:Math.round(ms)});if(error)throw error;
  this.me.points+=Number(data);this.me.wins++;return Number(data)},
 async top(){
  if(!live){const s=ld(),l=DEMO.map(([nick,points,wins])=>({nick,points,wins}));Object.entries(s.users).forEach(([m,u])=>l.push({nick:u.nick,points:u.points,wins:u.wins,me:m===this.email&&!this.anon}));if(s.anon)l.push({...s.anon,me:this.anon&&!!this.me});return l.sort((a,b)=>b.points-a.points).slice(0,10)}
  const {data,error}=await this.sb.from('profiles').select('id,nick,points,wins').order('points',{ascending:false}).order('created_at',{ascending:true}).limit(10);if(error)throw error;
  return data.map(r=>({...r,me:r.id===this.uid}))},
 async pos(){
  if(!this.me)return null;
  if(!live)return DEMO.filter(r=>r[1]>this.me.points).length+1;
  const {count,error}=await this.sb.from('profiles').select('id',{count:'exact',head:true}).gt('points',this.me.points);if(error)throw error;return count+1},
 /* partidas del Modo Golpe: solo con cuenta */
 async loadSave(){
  if(this.guest)return null;
  if(!live){const u=ld().users[this.email];return u&&u.save||null}
  const {data,error}=await this.sb.from('saves').select('data').eq('user_id',this.uid).maybeSingle();if(error)throw error;return data?data.data:null},
 async saveGame(obj){
  if(this.guest)return false;
  if(!live){const d=ld();if(!d.users[this.email])return false;d.users[this.email].save=obj;sv(d);return true}
  const {error}=await this.sb.from('saves').upsert({user_id:this.uid,data:obj,updated_at:new Date().toISOString()});if(error)throw error;return true},

 /* ventana de inicio de sesión / registro */
 openLogin(mode='login'){
  if(!document.getElementById('acc-css')){const st=document.createElement('style');st.id='acc-css';st.textContent=`
.acc{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:rgba(10,11,12,.8);padding:16px}
.acc-box{background:var(--p);border:1px solid var(--line);border-radius:8px;width:min(420px,100%);padding:22px;position:relative}
.acc-box h2{font:400 28px "Saira Stencil One",Impact,sans-serif;margin:0 0 6px}
.acc-box p{color:var(--dim);margin:0 0 14px;font-size:15px}
.acc-tabs{display:flex;background:var(--k);border-radius:5px;padding:3px;gap:2px;margin-bottom:14px}
.acc-tabs button{flex:1;background:none;border:0;border-radius:3px;min-height:40px;font-weight:700;color:var(--dim)}
.acc-tabs button[aria-pressed=true]{background:var(--y);color:var(--k)}
.acc-box label{display:block;font-size:14px;color:var(--dim);margin:0 0 10px}
.acc-box input{display:block;width:100%;margin-top:4px;min-height:46px;font:16px Barlow,sans-serif;background:var(--k);border:1px solid var(--line);border-radius:5px;color:var(--ink);padding:0 12px}
.acc-box input:focus{border-color:var(--y);outline:none}
.acc-box .btn{width:100%;margin-top:6px}
.acc-err{color:var(--r)!important;margin-top:10px!important}.acc-ok{color:var(--y)!important;margin-top:10px!important}
.acc-x{position:absolute;top:8px;right:8px;width:44px;height:44px;background:none;border:0;color:var(--dim);font-size:22px}
.acc-demo{font-size:13px!important;margin-top:12px!important}`;document.head.appendChild(st)}
  const w=document.createElement('div');w.className='acc';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  const keepAlias=this.me&&this.anon;
  const draw=()=>{w.innerHTML=`<div class="acc-box"><button class="acc-x" aria-label="Cerrar">×</button>
   <h2>${mode==='login'?'Iniciar sesión':'Crear cuenta'}</h2>
   <p>${mode==='login'?'Entra para recuperar tu partida del Modo Golpe y tus trocitos de queso.':'Con una cuenta tu partida del Modo Golpe se guarda y puedes seguir desde cualquier dispositivo.'}</p>
   <div class="acc-tabs"><button data-m="login" aria-pressed="${mode==='login'}">Iniciar sesión</button><button data-m="signup" aria-pressed="${mode==='signup'}">Crear cuenta</button></div>
   <form novalidate>${mode==='signup'?(keepAlias?`<p>Tu alias <b>${esc(this.me.nick)}</b> y sus trocitos de queso pasan a la cuenta.</p>`:'<label>Alias<input name="nick" maxlength="16" autocomplete="nickname" required></label>'):''}
   <label>Correo<input name="email" type="email" autocomplete="email" required></label>
   <label>Contraseña<input name="pass" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" minlength="8" required></label>
   <button class="btn">${mode==='login'?'Entrar':'Crear cuenta'}</button><p class="acc-msg" hidden></p></form>
   ${live?'':'<p class="acc-demo">Modo demostración: la cuenta se guarda solo en este navegador.</p>'}</div>`;
   w.querySelector('.acc-x').onclick=close;
   w.querySelectorAll('.acc-tabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
   const f=w.querySelector('form'),msg=w.querySelector('.acc-msg');
   f.onsubmit=async e=>{e.preventDefault();msg.hidden=true;const v=n=>(f.elements[n]?f.elements[n].value.trim():'');
    const btn=f.querySelector('.btn');btn.disabled=true;
    try{if(mode==='login'){await A.signIn(v('email'),f.elements.pass.value);close()}
     else{const r=await A.signUp(v('nick'),v('email'),f.elements.pass.value);if(r==='confirm'){msg.className='acc-ok';msg.textContent='Te hemos enviado un correo. Confírmalo y vuelve a iniciar sesión.';msg.hidden=false}else close()}}
    catch(x){msg.className='acc-err';msg.textContent=x.message||'No se pudo completar.';msg.hidden=false}
    btn.disabled=false};
   const first=w.querySelector('input');if(first)first.focus()};
  const close=()=>{window.A11Y.close(w);w.remove();removeEventListener('keydown',kd,true)};
  const kd=e=>{if(e.key==='Escape')close();e.stopPropagation()};
  addEventListener('keydown',kd,true);
  w.addEventListener('click',e=>{if(e.target===w)close()});
  document.body.appendChild(w);draw();window.A11Y.open(w)}
};
})();
