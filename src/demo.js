/* BRECHA · tutoriales animados: el propio hackeo se juega solo, con subtítulos.
   Cada hackeo tiene dos guiones: "ok" (así se supera) y "fail" (así se falla). */
(function(){
const H=window.HACKS;
const ABORT={abort:1};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function makeCtx(scr,cap,state){
 const c={
  q:s=>scr.querySelector(s),qa:s=>[...scr.querySelectorAll(s)],
  alive:()=>state.alive&&!state.done,
  async wait(ms){await sleep(ms);if(!c.alive())throw ABORT},
  async until(fn,max=12000){const t=performance.now();while(!fn()){await sleep(16);if(!c.alive())throw ABORT;if(performance.now()-t>max)throw ABORT}},
  bad:false,
  wrong(){c.bad=true},                       // la siguiente acción se marca en rojo: es el error
  showKey(label){const k=document.createElement('div');k.className='dm-key'+(c.bad?' bad':'');k.textContent=label;scr.appendChild(k);setTimeout(()=>k.remove(),650)},
  key(code,key){c.showKey(code==='Space'?'ESPACIO':code.replace('Key',''));c.bad=false;dispatchEvent(new KeyboardEvent('keydown',{code,key,bubbles:true}))},
  space(){c.key('Space',' ')},
  click(el){if(!el)return;const cls=c.bad?'dm-bad':'dm-mark';c.bad=false;el.classList.add(cls);   // se marca lo que se va a pulsar
   setTimeout(()=>{if(!state.alive)return;el.click();setTimeout(()=>el.classList.remove(cls),380)},240)},
  say(t){if(!state.done)cap.textContent=t},   // tras ganar o perder no se pisa el mensaje final
  num:v=>parseFloat(v)||0,
  end(win,msg){finish(win,msg)}
 };return c}

/* ---------- utilidades por juego ---------- */
const lpInfo=c=>{const nd=c.q('.lp-needle'),z=c.q('.lp-zone');if(!nd||!z||!z.getAttribute('d'))return null;
 const a=+(/rotate\(([-\d.]+)/.exec(nd.getAttribute('transform')||'rotate(0)')||[0,0])[1];
 const n=z.getAttribute('d').match(/-?[\d.]+/g).map(Number);const A=(x,y)=>((Math.atan2(x,-y)*180/Math.PI)+360)%360;
 const a0=A(n[0],n[1]),a1=A(n[7],n[8]),size=((a1-a0)+360)%360;return{df:((a-a0)%360+360)%360,size}};
const sbInfo=c=>{const cu=c.q('.sb-cur'),z=c.q('.sb-zone');if(!cu||!z)return null;const zl=c.num(z.style.left),w=c.num(z.style.width);return{p:c.num(cu.style.left),zl,w}};
const ringSolve=c=>{const g=c.q('.rg-r.on');if(!g)return null;const dots=[...g.querySelectorAll('.rg-d circle')],N=dots.length,cols=dots.map(d=>d.getAttribute('fill'));
 const m=(g.querySelector('.rg-d').style.transform||'rotate(0deg)').match(/-?[\d.]+/);const v=Math.round(+m[0]/(360/N));
 const ang=(x,y)=>((Math.atan2(y,x)*180/Math.PI+90)+720)%360;
 const arcs=[...g.querySelectorAll('.rg-a')].map(p=>{const d=p.getAttribute('d').match(/-?[\d.]+/g).map(Number);const a0=ang(d[0],d[1]),a1=ang(d[7],d[8]);const mid=a0+(((a1-a0)+360)%360)/2;return{c:p.getAttribute('stroke'),s:Math.round(mid/(360/N))%N}});
 for(let t=0;t<N;t++)if(arcs.every(a=>cols[((a.s-(v+t))%N+N)%N]===a.c))return t;return 0};
const mzState=c=>{const cs=c.qa('.mz-c');return cs.map(b=>{const lab=b.getAttribute('aria-label')||'';return{L:b.classList.contains('g')?2:b.classList.contains('b')?1:0,k:lab.startsWith('Ratón')?1:lab.startsWith('Rana')?2:lab.startsWith('Pájaro')?3:0,can:b.classList.contains('can'),el:b}})};
const mzOpts=(st,i)=>{const S=6,k=st[i].k,x=i%S,y=(i/S)|0,L=st.map(s=>s.L);L[i]--;let n=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx*k,ny=y+dy*k;if(nx>=0&&ny>=0&&nx<S&&ny<S&&L[ny*S+nx]>0)n++}return n};
const bsFind=c=>+c.q('.bs-g').dataset.t;   // posición de la serie (el tutorial la conoce para enseñar el camino)
const bsSel=c=>+c.q('.bs-g').dataset.sel;
const bsPick=async(c,i,wrong)=>{   // se llega con W A S D, como haría una persona, y se confirma con ESPACIO
 for(let n=0;n<60;n++){const s=bsSel(c),t=typeof i==='function'?i():i;if(s===t)break;let df=((t-s)%80+80)%80;if(df>40)df-=80;
  if(Math.abs(df)>=6){c.key(df>0?'KeyS':'KeyW',df>0?'s':'w')}else c.key(df>0?'KeyD':'KeyA',df>0?'d':'a');await c.wait(200)}
 await c.wait(150);if(wrong)c.wrong();c.space()};
const pgD=c=>{const p=c.q('.pg-dot');if(!p)return[];return[...c.qa?c.qa('.pg-n'):document.querySelectorAll('.pg-n')].map(n=>({ok:n.classList.contains('ok'),d:Math.hypot(p.getAttribute('cx')-n.getAttribute('cx'),p.getAttribute('cy')-n.getAttribute('cy')),r:+n.getAttribute('r')}))};
const pgIn=c=>pgD(c).some(n=>!n.ok&&n.d<n.r*.35),pgOut=c=>{const a=pgD(c);return a.length&&a.every(n=>n.d>n.r+14)};
const tfDist=c=>{const i=c.q('.tf-ind');if(!i)return 1e9;return Math.min(1e9,...c.qa('.tf-h.t').map(h=>Math.hypot(i.getAttribute('cx')-h.getAttribute('cx'),i.getAttribute('cy')-h.getAttribute('cy'))))};

/* ---------- guiones ---------- */
const BOTS={
 lockpick:{
  async ok(c){c.say('La aguja gira sin parar. Mira la zona amarilla del anillo…');await c.wait(900);
   for(let i=0;i<8;i++){await c.until(()=>{const s=lpInfo(c);return s&&s.df>s.size*.3&&s.df<s.size*.7});c.space();c.say('¡Pin! Pulsa ESPACIO justo cuando la aguja está dentro. La zona cambia de sitio y el giro se invierte.');await c.wait(250)}},
  async fail(c){c.say('Primer pin bien: la aguja estaba dentro de la zona.');await c.until(()=>{const s=lpInfo(c);return s&&s.df>s.size*.3&&s.df<s.size*.7});c.space();await c.wait(700);
   c.say('Ahora pulsamos con la aguja lejos de la zona amarilla…');await c.until(()=>{const s=lpInfo(c);return s&&s.df>s.size+50&&s.df<300});await c.wait(200);c.wrong();c.space()}},
 skillbar:{
  async ok(c){c.say('El cursor recorre la barra. Espera a que pase por la franja amarilla…');await c.wait(800);
   for(let i=0;i<8;i++){await c.until(()=>{const s=sbInfo(c);return s&&s.p>s.zl+s.w*.3&&s.p<s.zl+s.w*.7});c.space();c.say('¡Acierto! La franja se mueve a otro sitio: repite hasta completar todas las marcas.');await c.wait(250)}},
  async fail(c){c.say('Un acierto: el cursor estaba sobre la franja.');await c.until(()=>{const s=sbInfo(c);return s&&s.p>s.zl+s.w*.3&&s.p<s.zl+s.w*.7});c.space();await c.wait(700);
   c.say('Si pulsas con el cursor fuera de la franja, el hackeo falla.');await c.until(()=>{const s=sbInfo(c);return s&&Math.abs(s.p-(s.zl+s.w/2))>25});c.wrong();c.space()}},
 thermite:{
  async ok(c){c.say('Memoriza las casillas que se iluminan: solo se ven unos segundos.');await c.until(()=>c.qa('.cell.on').length>0);
   const T=c.qa('.cell').map((e,i)=>e.classList.contains('on')?i:-1).filter(i=>i>=0);await c.until(()=>!c.qa('.cell.on').length);
   c.say('Se apagan. Ahora márcalas una a una, sin prisa pero sin pausa.');await c.wait(400);
   for(const i of T){c.click(c.qa('.cell')[i]);await c.wait(320)}},
  async fail(c){c.say('Las casillas se iluminan… pero esta vez no las memorizamos bien.');await c.until(()=>c.qa('.cell.on').length>0);
   const T=new Set(c.qa('.cell').map((e,i)=>e.classList.contains('on')?i:-1).filter(i=>i>=0));await c.until(()=>!c.qa('.cell.on').length);
   const W=c.qa('.cell').map((e,i)=>i).filter(i=>!T.has(i));c.say('Marcamos una casilla que no estaba iluminada: con un solo error, la termita se quema.');await c.wait(600);
   c.wrong();c.click(c.qa('.cell')[W[3]])}},
 varhack:{
  async ok(c){c.say('Fíjate en dónde está cada número antes de que se oculten.');await c.until(()=>c.qa('.cell.num').length>0);
   const pos={};c.qa('.cell').forEach((e,i)=>{if(e.classList.contains('num'))pos[+e.textContent]=i});await c.until(()=>c.qa('.cell.hide').length>0);
   c.say('Se han ocultado: pulsa las casillas de menor a mayor.');await c.wait(400);
   for(let n=1;pos[n]!==undefined;n++){c.click(c.qa('.cell')[pos[n]]);await c.wait(380)}},
  async fail(c){c.say('Los números se ven un momento…');await c.until(()=>c.qa('.cell.num').length>0);
   const pos={};c.qa('.cell').forEach((e,i)=>{if(e.classList.contains('num'))pos[+e.textContent]=i});await c.until(()=>c.qa('.cell.hide').length>0);
   c.say('Pulsamos el 1… y luego nos saltamos el 2.');c.click(c.qa('.cell')[pos[1]]);await c.wait(700);c.wrong();c.click(c.qa('.cell')[pos[3]])}},
 keys:{
  async ok(c){const seq=c.qa('.ks span').map(s=>s.textContent);c.say('Lee la secuencia en bloques de tres y teclea cada letra en orden.');await c.wait(700);
   for(const l of seq){c.key('Key'+l,l.toLowerCase());await c.wait(260)}},
  async fail(c){const seq=c.qa('.ks span').map(s=>s.textContent);c.say('Empezamos bien…');await c.wait(600);
   for(let i=0;i<2;i++){c.key('Key'+seq[i],seq[i].toLowerCase());await c.wait(300)}
   const w='WASD'.split('').find(x=>x!==seq[2]);c.say('…pero una tecla equivocada corta la secuencia al instante.');await c.wait(500);c.wrong();c.key('Key'+w,w.toLowerCase())}},
 anillos:{
  async ok(c){c.say('Empieza por el anillo de dentro. Gíralo con A y D hasta que cada punto coincida con el color del tramo de arco que tiene al lado.');await c.wait(1400);
   for(let r=0;r<6;r++){const n=ringSolve(c);for(let i=0;i<n;i++){c.key('KeyD','d');await c.wait(220)}
    c.say(`Anillo ${r+1}: colores alineados, desbloquear (ESPACIO).`);await c.wait(400);c.space();await c.wait(500)}},
  async fail(c){c.say('Alineamos bien el primer anillo…');await c.wait(900);const n=ringSolve(c);for(let i=0;i<n;i++){c.key('KeyD','d');await c.wait(220)}c.space();await c.wait(800);
   c.say('…pero desbloqueamos el segundo sin comprobar los colores.');await c.wait(900);c.wrong();c.space()}},
 laberinto:{
  async ok(c){c.say('Empieza por cualquier casilla. El animal que pulsas marca el salto: ratón 1, rana 2, pájaro 3, en 8 direcciones.');await c.wait(1500);
   c.click(c.qa('.mz-c')[14]);await c.wait(900);
   for(let s=0;s<14;s++){const st=mzState(c);const opts=st.map((x,i)=>x.can?i:-1).filter(i=>i>=0);if(!opts.length)break;
    opts.sort((a,b)=>(mzOpts(st,b)+(st[b].L===1?2:0))-(mzOpts(st,a)+(st[a].L===1?2:0)));
    c.say(s<3?'Las casillas válidas parpadean. Mejor elegir las que dejan más salidas y acabar las rojas.':'Al pulsar una tarjeta roja (ya sin escudo), desaparece y suma al contador.');
    c.click(st[opts[0]].el);await c.wait(650)}
   c.say('…y así, salto a salto, hasta vaciar las casillas que pide el contador.');await c.wait(2500)},
  async fail(c){c.say('Esta vez elegimos saltos sin pensar en las salidas…');await c.wait(1200);c.click(c.qa('.mz-c')[0]);await c.wait(800);
   for(let s=0;s<90;s++){const st=mzState(c);const opts=st.map((x,i)=>x.can?i:-1).filter(i=>i>=0);if(!opts.length)break;
    const sc=i=>mzOpts(st,i)===0?-1:mzOpts(st,i)+(st[i].L===1?4:0);opts.sort((a,b)=>sc(a)-sc(b));const dead=mzOpts(st,opts[0])===0;
    if(dead){c.say(`Pulsamos un ${st[opts[0]].k===1?'ratón':st[opts[0]].k===2?'rana':'pájaro'} que ya no tiene casillas a su distancia…`);c.wrong();await c.wait(500)}else c.say('Cada vez quedan menos casillas alrededor…');
    c.click(st[opts[0]].el);await c.wait(dead?900:420)}}},
 boosting:{
  async ok(c){c.say('Mira la serie de arriba. Cada 2 segundos los caracteres avanzan a la izquierda: hay que perseguirla con W A S D.');await c.wait(1400);
   for(let r=0;r<12;r++){await c.until(()=>c.q('.bs-c')&&!c.q('.bs-c.bad'));
    c.say('Llevamos la selección hasta la serie (que se va moviendo) y confirmamos con ESPACIO.');await bsPick(c,()=>bsFind(c));await c.wait(700)}},
  async fail(c){c.say('Primer hackeo bien: queda uno pendiente menos.');await c.wait(1000);await bsPick(c,()=>bsFind(c));await c.wait(900);
   c.say('Ahora confirmamos sobre una serie que no es…');await c.wait(900);await bsPick(c,()=>(bsFind(c)+20)%80,true);await c.wait(1300);
   c.say('Cada fallo suma 2 pendientes (sin pasar del total inicial). Y si no la encuentras en 15 segundos, también cuenta como fallo…');await c.wait(2200);
   await c.until(()=>c.q('.bs-c.bad'),20000);await c.wait(900);
   c.end(false,'cada fallo suma 2 hackeos pendientes; el proceso no termina hasta completarlos todos.')}},
 antenas:{
  async ok(c){for(let r=0;r<6;r++){const t=c.q('.an-t').textContent;c.say(`Busca «${t}»: fíjate en las dos primeras letras y la última.`);await c.wait(900);
   c.click(c.qa('.an-b').find(b=>b.textContent===t));await c.wait(650)}},
  async fail(c){const t=c.q('.an-t').textContent;c.say(`Hay que encontrar «${t}», pero hay códigos parecidos…`);await c.wait(1300);
   const w=c.qa('.an-b').filter(b=>b.textContent!==t).sort((a,b)=>{const sim=x=>[...x.textContent].filter((ch,i)=>t[i]===ch).length;return sim(b)-sim(a)})[0];
   c.say('Pulsar uno equivocado corta la señal.');c.wrong();c.click(w)}},
 cables:{
  async ok(c){const ord=c.qa('.st b').map(b=>b.textContent);c.say('Lee el orden completo antes de cortar: '+ord.join(', ')+'.');await c.wait(1500);
   for(const col of ord){c.say(`Corta el cable ${col}.`);c.click(c.q(`.wire[aria-label="Cable ${col}"]`));await c.wait(600)}},
  async fail(c){const ord=c.qa('.st b').map(b=>b.textContent);c.say('Cortamos el primero bien…');await c.wait(900);c.click(c.q(`.wire[aria-label="Cable ${ord[0]}"]`));await c.wait(800);
   const w=c.qa('.wire').map(b=>b.getAttribute('aria-label').slice(6)).find(x=>!ord.includes(x)||x===ord[2]);c.say('…y luego uno que no tocaba: salta la alarma.');await c.wait(600);c.wrong();c.click(c.q(`.wire[aria-label="Cable ${w}"]`))}},
 pentagono:{
  async ok(c){for(let i=0;i<5;i++){c.say('Espera a que el círculo pequeño entre en un nodo blanco y pulsa E.');await c.until(()=>pgIn(c));c.key('KeyE','e');await c.wait(300)}},
  async fail(c){c.say('Primer nodo activado: el círculo estaba dentro.');await c.until(()=>pgIn(c));c.key('KeyE','e');await c.wait(600);
   c.say('Si pulsas E con el círculo entre dos nodos, el hackeo falla.');await c.until(()=>pgOut(c));c.wrong();c.key('KeyE','e')}},
 flechas:{
  async ok(c){const K={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};for(let i=0;i<14;i++){c.say('La barra naranja crece hasta la casilla roja: pulsa su flecha cuando está a punto de tocarla.');
   await c.until(()=>{const x=c.q('.fl');return!x||(+x.dataset.t>820&&+x.dataset.t<880)});const x=c.q('.fl');if(!x)return;c.key(K[x.dataset.dir],K[x.dataset.dir]);await c.wait(120)}},
  async fail(c){const K={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};c.say('Primera flecha a tiempo.');await c.until(()=>(+c.q('.fl').dataset.t>820&&+c.q('.fl').dataset.t<880));c.key(K[c.q('.fl').dataset.dir],K[c.q('.fl').dataset.dir]);await c.wait(300);
   c.say('Si pulsas antes de que el trazo llegue, el hackeo falla.');await c.until(()=>+c.q('.fl').dataset.t>300);c.wrong();c.key(K[c.q('.fl').dataset.dir],K[c.q('.fl').dataset.dir])}},
 reaccion:{
  async ok(c){const K=[['KeyQ','q'],['KeyW','w'],['KeyE','e'],['KeyR','r']];for(let i=0;i<8;i++){c.say('Espera a que el panel se ilumine y pulsa la tecla de ese color.');await c.until(()=>{const b=c.q('.rx-box');return b&&b.dataset.c});await c.wait(260);const k=K[+c.q('.rx-box').dataset.c];c.key(k[0],k[1]);await c.wait(200)}},
  async fail(c){const K=[['KeyQ','q'],['KeyW','w'],['KeyE','e'],['KeyR','r']];c.say('Esperamos al color…');await c.until(()=>{const b=c.q('.rx-box');return b&&b.dataset.c});await c.wait(250);
   c.say('Si pulsas la tecla de otro color, el hackeo falla.');c.wrong();const k=K[(+c.q('.rx-box').dataset.c+1)%4];c.key(k[0],k[1])}},
 telefono:{
  async ok(c){for(let i=0;i<8;i++){c.say('Espera a que el círculo negro tape el número blanco y pulsa ESPACIO.');await c.until(()=>tfDist(c)<5);c.space();await c.wait(250)}},
  async fail(c){c.say('Primer número bien marcado.');await c.until(()=>tfDist(c)<5);c.space();await c.wait(700);
   c.say('Si pulsas antes de tiempo, con el círculo lejos del número, la llamada se corta.');await c.until(()=>tfDist(c)>60);await c.wait(150);c.wrong();c.space()}}
};

/* ---------- ventana del tutorial ---------- */
let state={alive:false},run=null,raf=0;
const $=s=>document.querySelector(s);
function stop(){state.alive=false;if(run){try{run()}catch(e){}run=null}cancelAnimationFrame(raf);const b=$('#dBar');if(b){b.style.width='100%';b.classList.remove('low')}}
function timer(ms){const s=performance.now();cancelAnimationFrame(raf);const b=$('#dBar');const tick=n=>{const p=1-(n-s)/ms;b.style.width=Math.max(0,p*100)+'%';b.classList.toggle('low',p<.25);if(p<=0){finish(false,'Se ha acabado el tiempo.');return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
let curId=null,curMode='ok',endT=null;
function finish(win,why){if(state.done)return;state.done=true;cancelAnimationFrame(raf);
 setTimeout(()=>{if(run){try{run()}catch(e){}run=null}},0);   // el hackeo se detiene: deja de girar o moverse
 const cap=$('#dCap');cap.className='demo-cap '+(win?'ok':'bad');cap.textContent=win?'¡Hackeo superado! Así es como se completa.':'Hackeo fallido · '+why;
 const r=document.createElement('div');r.className='dm-res '+(win?'ok':'bad');r.innerHTML=`<b>${win?'HACKEO SUPERADO':'HACKEO FALLIDO'}</b><span>${win?'Acceso concedido':'Acceso denegado'}</span>`;
 setTimeout(()=>{if(state.done&&$('#dScreen'))$('#dScreen').appendChild(r)},350)}
function play(){stop();clearTimeout(endT);const scr=$('#dScreen'),cap=$('#dCap');scr.innerHTML='';cap.className='demo-cap';
 state={alive:true,done:false};const st=state;
 document.querySelectorAll('#demo .demo-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===curMode));
 const dif=(BOTS[curId].diff||{})[curMode]||0;run=H.games[curId](scr,dif,{win:()=>finish(true),lose:r=>finish(false,r),timer});
 const c=makeCtx(scr,cap,st);
 (async()=>{try{await c.wait(300);await BOTS[curId][curMode](c)}catch(e){if(e!==ABORT&&st.alive)console.warn(e)}
  if(st.alive&&!st.done&&curId==='laberinto'&&curMode==='ok'){st.done=true;cancelAnimationFrame(raf);cap.className='demo-cap ok';cap.textContent='Así se supera: elige saltos con salida y acaba las casillas marrones.';const r=document.createElement('div');r.className='dm-res ok';r.innerHTML='<b>ASÍ SE HACE</b><span>Sigue así hasta completar el contador</span>';scr.appendChild(r)}})()}
window.DEMO={
 open(id,onClose){curId=id;curMode='ok';const d=$('#demo');$('#dTitle').textContent='Cómo se hace: '+H.meta[id].n;$('#dTitle').dataset.id=id;d.hidden=false;d._onClose=onClose;
  document.body.style.overflow='hidden';window.A11Y&&A11Y.open(d,$('#dClose'));play()},
 close(){stop();const d=$('#demo');d.hidden=true;document.body.style.overflow='';$('#dScreen').innerHTML='';window.A11Y&&A11Y.close(d)},
 get open_(){return!$('#demo').hidden},
 init(){
  $('#dClose').onclick=()=>DEMO.close();
  $('#demo').addEventListener('click',e=>{if(e.target.id==='demo')DEMO.close()});
  document.querySelectorAll('#demo .demo-tabs button').forEach(b=>b.onclick=()=>{curMode=b.dataset.m;play()});
  $('#dAgain').onclick=()=>play();
  // con el tutorial abierto, las teclas de la persona no interfieren con la demostración
  addEventListener('keydown',e=>{if($('#demo').hidden||!e.isTrusted)return;if(e.key==='Escape'){e.preventDefault();DEMO.close();return}if(e.key!=='Tab'&&e.key!=='Enter'){e.stopImmediatePropagation();if(e.key===' ')e.preventDefault()}},true);
 }
};
})();
