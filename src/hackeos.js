/* BRECHA · minijuegos compartidos por la web (index.html) y el Modo Golpe (golpe.html).
   Para añadir un hackeo: su entrada en G (nombre, categoría, textos), su icono en ICON,
   su función en GAMES y su fila en la tabla "games" de supabase.sql. */
(function(){
const H=window.HACKS={muted:false};
let AC=null;
function beep(f=600,d=.06,t='square',v=.035){if(H.muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d+.02)}catch(e){}}
const ok=()=>beep(880,.07),bad=()=>beep(140,.25,'sawtooth',.05);

const rnd=n=>Math.floor(Math.random()*n);
const pick=(n,k)=>{const a=[...Array(n).keys()];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,k)};
const pinsHTML=(n,i)=>Array.from({length:n},(_,k)=>`<i class="${k<i?'ok':''}"></i>`).join('');
const pt=(a,r)=>{const t=a*Math.PI/180;return[(r*Math.sin(t)).toFixed(2),(-r*Math.cos(t)).toFixed(2)]};
const arc=(a0,a1,r)=>{const[x0,y0]=pt(a0,r),[x1,y1]=pt(a1,r);return`M${x0} ${y0}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}`};
const isSpace=e=>e.code==='Space'||e.key===' ';

/* fondo aleatorio para el hackeo de flechas: una escena de oficina, almacén o sala de servidores */
function scene(){const W=640,H=410,kind=rnd(3),pal=[['#1a1c1e','#25282b','#30343a'],['#1d1a17','#2a2520','#3a3128'],['#14181d','#1c232b','#26303a']][kind];
 let s=`<rect width="${W}" height="${H}" fill="${pal[0]}"/>`;
 for(let i=-8;i<20;i++)s+=`<path d="M${i*70} 0L${i*70+420} ${H}" stroke="${pal[1]}" stroke-width="3"/><path d="M${i*70+420} 0L${i*70} ${H}" stroke="${pal[1]}" stroke-width="3"/>`;
 const box=(x,y,w,h,c,top)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#000" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${h*.28}" fill="${top}"/>`;
 if(kind===0){s+=box(20,40,260,150,'#8a6e4a','#c8a878');s+=`<rect x="60" y="20" width="110" height="80" fill="#0c0e10" stroke="#000" stroke-width="3"/><rect x="66" y="26" width="98" height="62" fill="#d8dde0"/>`;
  for(let i=0;i<4;i++)s+=`<rect x="${72}" y="${32+i*13}" width="${70+rnd(16)}" height="7" fill="${i%2?'#e8c24a':'#b8bec2'}"/>`;
  s+=`<rect x="185" y="30" width="80" height="95" fill="#141619" stroke="#000" stroke-width="3"/><rect x="210" y="40" width="40" height="34" fill="#f2d24a" transform="rotate(8 230 57)"/>`}
 if(kind===1)for(let i=0;i<6;i++){const x=20+rnd(300),y=20+rnd(320),w=60+rnd(60),h=40+rnd(50);s+=box(x,y,w,h,['#9a8a62','#7a6a4a','#a89870'][i%3],['#c8b888','#a89870','#d8c898'][i%3])}
 if(kind===2)for(let i=0;i<4;i++){const x=20+i*80;s+=`<rect x="${x}" y="30" width="64" height="300" fill="#0f1215" stroke="#000" stroke-width="2"/>`;for(let j=0;j<12;j++)s+=`<rect x="${x+6}" y="${40+j*24}" width="52" height="16" fill="#1c232b"/><circle cx="${x+50}" cy="${48+j*24}" r="2.4" fill="${rnd(3)?'#3ddc84':'#f28c28'}"/>`}
 for(let i=0;i<8;i++){const x=rnd(W),y=rnd(H);s+=`<rect x="${x}" y="${y}" width="${26+rnd(14)}" height="${18+rnd(10)}" fill="#d8d4c8" opacity=".75" transform="rotate(${rnd(60)-30} ${x} ${y})"/>`}
 return`<g class="fl-bg">${s}<rect width="${W}" height="${H}" fill="url(#flv)"/></g><defs><radialGradient id="flv" cx="50%" cy="50%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient></defs>`}
/* ---------- minijuegos ---------- */
const GAMES={
 lockpick(el,d,a){
  const pins=[3,4,5,6][d],size=[60,44,32,24][d],spd=[160,220,290,370][d];
  el.innerHTML=`<div class="lp"><svg viewBox="-120 -120 240 240" aria-hidden="true"><circle r="92" class="lp-ring"/><path class="lp-zone"/><line class="lp-needle" x1="0" y1="0" x2="0" y2="-106"/><circle r="9" class="lp-hub"/></svg><div class="pins"></div></div>`;
  const zone=el.querySelector('.lp-zone'),nd=el.querySelector('.lp-needle'),pe=el.querySelector('.pins');
  let i=0,ang=0,dir=1,z0=0,last=performance.now(),raf,turned=0,over=false;
  const nz=()=>{z0=(ang+(dir>0?100:80)+Math.random()*170)%360;zone.setAttribute('d',arc(z0,z0+size,92));turned=0};
  pe.innerHTML=pinsHTML(pins,0);nz();
  const loop=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;ang=(ang+dir*spd*dt+360)%360;turned+=spd*dt;nd.setAttribute('transform',`rotate(${ang.toFixed(1)})`);
   if(turned>=1080&&!over){over=true;bad();a.lose('La aguja ha dado tres vueltas sin acertar.');return}raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  const hit=()=>{if(over)return;const df=((ang-z0)%360+360)%360;if(df<=size){i++;ok();pe.innerHTML=pinsHTML(pins,i);if(i>=pins)a.win();else{dir*=-1;nz()}}else{bad();a.lose('La ganzúa se ha roto.')}};
  const k=e=>{if(isSpace(e)){e.preventDefault();if(!e.repeat)hit()}};
  addEventListener('keydown',k);el.addEventListener('pointerdown',hit);
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',k);el.removeEventListener('pointerdown',hit)};
 },
 skillbar(el,d,a){
  const need=[3,4,5,6][d],w=[16,12,9,6][d],spd=[70,95,125,160][d];
  el.innerHTML=`<div class="sb"><div class="sb-track"><div class="sb-zone"></div><div class="sb-cur"></div></div><div class="pins"></div><p class="big-k"><kbd>ESPACIO</kbd> o toca la pantalla</p></div>`;
  const zn=el.querySelector('.sb-zone'),cu=el.querySelector('.sb-cur'),pe=el.querySelector('.pins');
  let i=0,pos=0,dir=1,zl=0,last=performance.now(),raf;
  const nz=()=>{zl=10+Math.random()*(80-w);zn.style.left=zl+'%';zn.style.width=w+'%'};
  pe.innerHTML=pinsHTML(need,0);nz();
  const loop=n=>{const dt=(n-last)/1000;last=n;pos+=dir*spd*dt;if(pos>=100){pos=100;dir=-1}if(pos<=0){pos=0;dir=1}cu.style.left=pos+'%';raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  const hit=()=>{if(pos>=zl&&pos<=zl+w){i++;ok();pe.innerHTML=pinsHTML(need,i);if(i>=need)a.win();else nz()}else{bad();a.lose('Has fallado el punto.')}};
  const k=e=>{if(isSpace(e)){e.preventDefault();if(!e.repeat)hit()}};
  addEventListener('keydown',k);el.addEventListener('pointerdown',hit);
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',k);el.removeEventListener('pointerdown',hit)};
 },
 thermite(el,d,a){
  const n=6,k=14,show=[4200,3400,2800,2200][d],tl=[25000,20000,16000,13000][d];
  el.innerHTML=`<div><p class="st">Memoriza las casillas…</p><div class="grid" style="--n:${n}">${Array.from({length:n*n},(_,i)=>`<button class="cell" data-i="${i}" aria-label="Casilla ${i+1}"></button>`).join('')}</div></div>`;
  const st=el.querySelector('.st'),cells=[...el.querySelectorAll('.cell')],T=new Set(pick(n*n,k));
  let play=false,found=0,miss=0;
  T.forEach(i=>cells[i].classList.add('on'));
  const to=setTimeout(()=>{T.forEach(i=>cells[i].classList.remove('on'));play=true;upd();a.timer(tl)},show);
  const upd=()=>st.innerHTML=`Encontradas <b>${found}/${k}</b> · Un error y se quema`;
  el.querySelector('.grid').addEventListener('click',e=>{const c=e.target.closest('.cell');if(!play||!c||c.classList.contains('ok')||c.classList.contains('bad'))return;
   const i=+c.dataset.i;if(T.has(i)){c.classList.add('ok');found++;ok();upd();if(found>=k)a.win()}else{c.classList.add('bad');miss++;bad();upd();if(miss>=1)a.lose('Casilla equivocada: la termita se ha quemado.')}});
  return()=>clearTimeout(to);
 },
 varhack(el,d,a){
  const n=[4,5,6,7][d],show=[3600,2800,2200,1700][d],tl=[12000,10000,8000,7000][d];
  el.innerHTML=`<div><p class="st">Memoriza las posiciones…</p><div class="grid" style="--n:5">${Array.from({length:20},(_,i)=>`<button class="cell" data-i="${i}" aria-label="Casilla ${i+1}"></button>`).join('')}</div></div>`;
  const st=el.querySelector('.st'),cells=[...el.querySelectorAll('.cell')],P=pick(20,n);
  P.forEach((c,i)=>{cells[c].textContent=i+1;cells[c].classList.add('num')});
  let play=false,nx=0;
  const to=setTimeout(()=>{P.forEach(c=>cells[c].classList.add('hide'));play=true;st.innerHTML=`Pulsa en orden: siguiente <b>1</b>`;a.timer(tl)},show);
  el.querySelector('.grid').addEventListener('click',e=>{const c=e.target.closest('.cell');if(!play||!c||c.classList.contains('ok'))return;
   if(+c.dataset.i===P[nx]){c.classList.remove('hide','num');c.classList.add('ok');nx++;ok();if(nx>=n)a.win();else st.innerHTML=`Pulsa en orden: siguiente <b>${nx+1}</b>`}
   else{c.classList.add('bad');P.forEach(p=>cells[p].classList.remove('hide'));bad();a.lose('Orden incorrecto.')}});
  return()=>clearTimeout(to);
 },
 keys(el,d,a){
  const L=[6,8,10,12][d],tl=[9000,8000,7000,6000][d],set=d<2?'WASD':'WASDQE',seq=Array.from({length:L},()=>set[rnd(set.length)]);
  el.innerHTML=`<div><p class="st">Teclea la secuencia</p><div class="ks">${seq.map(c=>`<span>${c}</span>`).join('')}</div><div class="pad">${[...set].map(c=>`<button data-k="${c}">${c}</button>`).join('')}</div></div>`;
  const sp=[...el.querySelectorAll('.ks span')];let i=0;sp[0].classList.add('now');a.timer(tl);
  const press=c=>{if(c===seq[i]){sp[i].className='ok';i++;ok();if(i>=L)a.win();else sp[i].classList.add('now')}else{sp[i].parentElement.classList.add('shake');bad();a.lose(`Tecla incorrecta: tocaba ${seq[i]}.`)}};
  const k=e=>{const c=(e.key||'').toUpperCase();if(c.length===1&&/[A-Z]/.test(c)&&!e.ctrlKey&&!e.metaKey&&c!=='R'){e.preventDefault();if(!e.repeat)press(c)}};
  const pb=e=>{const b=e.target.closest('[data-k]');if(b)press(b.dataset.k)};
  addEventListener('keydown',k);el.querySelector('.pad').addEventListener('click',pb);
  return()=>removeEventListener('keydown',k);
 },
 anillos(el,d,a){
  /* 6 anillos de 12 puntos. Junto a cada anillo hay arcos que cambian de color
     tramo a tramo: cada tramo indica el color que debe tener el punto de al lado. Se desbloquea de dentro hacia fuera. */
  const tl=[45000,35000,26000,19000][d],RAD=[184,154,124,95,67,40],NS=[12,12,12,12,12,12],DR=[7,7,6.8,6.5,6,5],COL=['#ee8fa6','#72d3dc','#f0c47a'];
  const gen=N=>{for(;;){const sol=Array.from({length:N},()=>rnd(3)),cov=new Array(N).fill(false),maxL=N>=12?5:3;let i=rnd(N),used=0,arcs=0,tries=0;
   while(used<N*.6&&arcs<4&&tries++<40){const len=2+rnd(maxL-1);let ok=true;for(let k=-1;k<=len;k++)if(cov[(i+k+N)%N])ok=false;
    if(ok){for(let k=0;k<len;k++)cov[(i+k)%N]=true;used+=len;arcs++}i=(i+len+1+rnd(3))%N}
   const slots=cov.map((c,i)=>c?i:-1).filter(i=>i>=0);if(slots.length<N*.3)continue;
   const fits=rot=>slots.every(s=>sol[((s-rot)%N+N)%N]===sol[s]);
   const wrong=[];for(let r=1;r<N;r++)if(!fits(r))wrong.push(r);
   if(wrong.length===N-1)return{N,sol,cov,rot:wrong[rnd(wrong.length)],fits}}};
  const R=NS.map(gen);
  const P=(ang,r)=>{const t=(ang-90)*Math.PI/180;return[(r*Math.cos(t)).toFixed(1),(r*Math.sin(t)).toFixed(1)]};
  const arcP=(a0,a1,r)=>{const[x0,y0]=P(a0,r),[x1,y1]=P(a1,r);return`M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`};
  const spokes=Array.from({length:12},(_,i)=>{const[x,y]=P(i*30,RAD[0]);return`<line x1="0" y1="0" x2="${x}" y2="${y}"/>`}).join('');
  const ring=(r,k)=>{const st=360/r.N,ar=RAD[k]+15;
   const arcs=r.cov.map((c,i)=>c?`<path d="${arcP(i*st-st/2,i*st+st/2,ar)}" stroke="${COL[r.sol[i]]}" class="rg-a"/>`:'').join('');
   const dots=r.sol.map((c,i)=>{const[x,y]=P(i*st,RAD[k]);return`<circle cx="${x}" cy="${y}" r="${DR[k]}" fill="${COL[c]}"/>`}).join('');
   return`<g class="rg-r" data-k="${k}"><circle r="${RAD[k]}" class="rg-c"/>${arcs}<g class="rg-d" style="transform:rotate(${r.rot*st}deg)">${dots}</g></g>`};
  el.innerHTML=`<div class="rg"><svg viewBox="-208 -208 416 416" aria-label="Cerradura de anillos"><g class="rg-sp">${spokes}</g>${R.map(ring).join('')}</svg>
   <p class="st rg-st"></p><div class="rg-b"><button data-a="l">Rotar a izquierda <kbd>A</kbd></button><button data-a="r">Rotar a derecha <kbd>D</kbd></button><button data-a="u" class="rg-u">Desbloquear <kbd>Espacio</kbd></button></div></div>`;
  const NR=RAD.length,G=[...el.querySelectorAll('.rg-r')],stt=el.querySelector('.rg-st'),ORD=[...Array(NR).keys()].reverse();let n=0,k=ORD[0]; // se empieza por el anillo interior
  const paint=()=>{G.forEach((g,i)=>{g.classList.toggle('on',i===k&&n<NR);g.classList.toggle('done',ORD.indexOf(i)<n)});stt.innerHTML=`Anillo <b>${Math.min(n+1,NR)}/${NR}</b> · de dentro hacia fuera`};
  const turn=dir=>{const r=R[k];r.rot+=dir;G[k].querySelector('.rg-d').style.transform=`rotate(${r.rot*360/r.N}deg)`;beep(dir>0?620:560,.03)};
  const unlock=()=>{const r=R[k];if(r.fits(r.rot)){n++;ok();if(n>=NR){paint();a.win()}else{k=ORD[n];paint()}}else{G[k].classList.add('bad');bad();a.lose('Anillo mal alineado: la cerradura ha saltado.')}};
  const act=x=>x==='l'?turn(-1):x==='r'?turn(1):unlock();
  const kh=e=>{const c=e.code;if(c==='KeyA'||c==='ArrowLeft'){e.preventDefault();act('l')}else if(c==='KeyD'||c==='ArrowRight'){e.preventDefault();act('r')}else if(isSpace(e)||c==='KeyW'){e.preventDefault();if(!e.repeat)act('u')}};
  addEventListener('keydown',kh);el.querySelector('.rg-b').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a)});
  paint();a.timer(tl);
  return()=>removeEventListener('keydown',kh);
 },
 laberinto(el,d,a){
  /* 6×6 casillas con dos capas (verde encima, marrón debajo), cada una con un animal. El animal de la capa que pulsas
     marca el siguiente salto: ratón 1, rana 2, pájaro 3, en horizontal, vertical o diagonal. Al pulsar la verde se ve la
     marrón; al pulsar la marrón la casilla desaparece. Se pierde si pulsas un animal sin saltos posibles. */
  const S=6,goal=20,tl=25000;
  const AN=[{n:'Ratón',art:'el ratón',k:1,svg:'<path d="M6 22c0-6 5-10 12-10 4 0 7 2 9 5l3 1-2 2c-1 2-4 3-7 3H11"/><circle cx="22" cy="12" r="2.6"/><path d="M6 22c-3 0-4 2-2 4 3 2 9 1 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'},
   {n:'Rana',art:'la rana',k:2,svg:'<ellipse cx="16" cy="19" rx="10" ry="7"/><circle cx="10.5" cy="11" r="3.6"/><circle cx="21.5" cy="11" r="3.6"/><path d="M5 25l-2 3h5M27 25l2 3h-5M10 25l-1 4M22 25l1 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'},
   {n:'Pájaro',art:'el pájaro',k:3,svg:'<ellipse cx="14" cy="18" rx="9" ry="7"/><circle cx="22" cy="11" r="5"/><path d="M26.5 10.5l4.5 1.5-4.5 1.5z"/><path d="M6 15L2 12l3 7z"/><path d="M13 25v4M17 25v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}];
  const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const dest=(Lv,i,k)=>{const x=i%S,y=(i/S)|0,o=[];for(const[dx,dy]of D8){const nx=x+dx*k,ny=y+dy*k;if(nx>=0&&ny>=0&&nx<S&&ny<S&&Lv[ny*S+nx]>0)o.push(ny*S+nx)}return o};
  // tablero con solución comprobada mediante partidas simuladas
  const make=()=>{for(let t=0;t<60;t++){const top=Array.from({length:S*S},()=>rnd(3)),bot=top;
   for(let k=0;k<400;k++){const Lv=new Array(S*S).fill(2);let cur=rnd(S*S),cl=0,okk=false;
    for(let st=0;st<72;st++){const an=Lv[cur]===2?top[cur]:bot[cur];Lv[cur]--;if(!Lv[cur])cl++;if(cl>=goal){okk=true;break}
     const tg=dest(Lv,cur,an+1);if(!tg.length)break;tg.sort((x,y)=>(Lv[x]-Lv[y])+(Math.random()-.5)*1.5);cur=tg[Math.random()<.7?0:rnd(tg.length)]}
    if(okk)return{top,bot}}}const t0=Array.from({length:S*S},(_,i)=>i%3);return{top:t0,bot:t0}};
  const {top,bot}=make(),L=new Array(S*S).fill(2);
  const svg=t=>`<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">${AN[t].svg}</svg>`;
  el.innerHTML=`<div class="mz"><p class="st mz-st"></p><div class="mz-g">${top.map((t,i)=>`<button class="mz-c" data-i="${i}"></button>`).join('')}</div>
   <p class="mz-l">${AN.map(x=>`<span>${svg(AN.indexOf(x))}${x.n} salta ${x.k}</span>`).join('')}<span>· en las 8 direcciones</span></p></div>`;
  const cells=[...el.querySelectorAll('.mz-c')],st=el.querySelector('.mz-st');let cur=-1,next=null,cleared=0,lastAn=0;
  const paint=()=>{st.innerHTML=`Eliminadas <b>${cleared}/${goal}</b>`+(cur<0?' · empieza por cualquier casilla':` · has pulsado <b>${AN[lastAn].art}</b>: salta <b>${AN[lastAn].k}</b>`);
   cells.forEach((c,i)=>{const lv=L[i];c.className='mz-c'+(lv===2?' g':lv===1?' b':' x')+(i===cur?' cur':'')+(next&&next.includes(i)?' can':'');
    c.innerHTML=lv?svg(lv===2?top[i]:bot[i]):'';c.disabled=!lv;c.setAttribute('aria-label',lv?`${AN[top[i]].n}, ${lv===2?'con escudo':'sin escudo'}`:'Vacía')})};
  el.querySelector('.mz-g').addEventListener('click',e=>{const b=e.target.closest('.mz-c');if(!b)return;const i=+b.dataset.i;
   if(!L[i])return;
   if(next&&!next.includes(i)){b.classList.add('shake');beep(200,.06);setTimeout(()=>b.classList.remove('shake'),300);return}
   const an=L[i]===2?top[i]:bot[i];L[i]--;if(!L[i])cleared++;cur=i;lastAn=an;ok();
   if(cleared>=goal){next=[];paint();a.win();return}
   next=dest(L,i,AN[an].k);paint();
   if(!next.length){bad();a.lose(`Sin salida: desde ${AN[an].art} no queda ninguna casilla a ${AN[an].k} de distancia.`)}});
  paint();a.timer(tl);
  return()=>{};
 },
 boosting(el,d,a){
  /* Boosting: localizar con W A S D la serie de 4 elementos de arriba. 15 s por hackeo. Cada 2 s todos los caracteres
     avanzan una casilla a la izquierda; el del borde izquierdo pasa al final de la fila de arriba (orden de lectura).
     Cada fallo añade 2 hackeos pendientes, sin pasar del total inicial. Termina cuando no queda ninguno pendiente. */
  const ALL=[{n:'B',min:3,max:4,types:['num','let','alf'],must:null},
   {n:'A',min:5,max:6,types:['num','let','alf','gr'],must:'gr'},
   {n:'A+',min:7,max:8,types:['num','let','alf','gr','run'],must:'run'},
   {n:'S',min:9,max:10,types:['num','let','alf','gr','run','ar'],must:'ar'},
   {n:'S+',min:11,max:12,types:['num','let','alf','gr','run','ar','pt'],must:'pt'}];
  const CLS=ALL[[0,1,2+rnd(2),4][d]];   // Fácil B · Normal A · Difícil A+ o S · Pesadilla S+
  const PER=15000,SHIFT=2000;
  const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ',GR='ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',RUN='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ',AR='ابتثجحخدذرزسشصضطظعغفقكلمنهوي',PT='⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵';
  const pk=str=>str[rnd(str.length)];
  const TY={num:{n:'números',g:()=>String(rnd(100)).padStart(2,'0')},let:{n:'letras',g:()=>pk(AZ)+pk(AZ)},alf:{n:'alfanumérica',g:()=>rnd(2)?pk(AZ)+rnd(10):rnd(10)+pk(AZ)},
   gr:{n:'letras griegas',g:()=>pk(GR)+pk(GR)},run:{n:'runas vikingas',g:()=>pk(RUN)+pk(RUN),cls:'bs-run'},ar:{n:'caracteres árabes',g:()=>pk(AR),cls:'bs-ar'},pt:{n:'puntos',g:()=>pk(PT)+pk(PT),cls:'bs-pt'}};
  const total=CLS.min+rnd(CLS.max-CLS.min+1);
  const queue=Array.from({length:total},()=>CLS.types[rnd(CLS.types.length)]);if(CLS.must&&!queue.includes(CLS.must))queue[rnd(total)]=CLS.must;
  for(let i=queue.length-1;i>0;i--){const j=rnd(i+1);[queue[i],queue[j]]=[queue[j],queue[i]]}
  const W=10,R=8,N=W*R,at=i=>((i%N)+N)%N;let pending=total,round=0,fails=0,grid=[],target=[],tpos=0,sel=4*W+3,hackEnds=0,nextShift=0,raf,busy=false;
  el.innerHTML=`<div class="bs"><div class="bs-top"><span class="bs-cls">Clase ${CLS.n}</span><b class="bs-clock"></b><span class="bs-pend"></span></div>
   <p class="bs-type"></p><div class="bs-tgt"></div><div class="bs-g" style="--w:${W}">${Array.from({length:N},(_,i)=>`<button class="bs-c" data-i="${i}" tabindex="-1"></button>`).join('')}</div><p class="bs-help"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> mueven la selección · <kbd>ESPACIO</kbd> confirma · cada 2 s los caracteres avanzan a la izquierda</p></div>`;
  const g=el.querySelector('.bs-g'),cells=[...g.children],tg=el.querySelector('.bs-tgt'),clock=el.querySelector('.bs-clock'),pend=el.querySelector('.bs-pend'),tyl=el.querySelector('.bs-type'),box=el.querySelector('.bs');
  const win4=i=>[0,1,2,3].map(k=>grid[at(i+k)]);
  const make=()=>{const type=queue[round%queue.length];round++;const T=TY[type];
   for(;;){grid=Array.from({length:N},T.g);tpos=rnd(N);target=win4(tpos);
    if(d>=2)for(let k=0;k<3;k++){const i=at(tpos+6+rnd(N-12));grid[i]=target[0];grid[at(i+1)]=target[1]} // señuelos que empiezan igual
    let dup=false;for(let i=0;i<N;i++)if(i!==tpos&&win4(i).every((t,k)=>t===target[k])){dup=true;break}
    if(!dup&&new Set(target).size>1)break}
   tyl.textContent='Serie de '+T.n;tg.className='bs-tgt '+(T.cls||'');tg.innerHTML=target.map(t=>`<span>${t}</span>`).join('');
   g.className='bs-g '+(T.cls||'');cells.forEach(c=>c.classList.remove('bad'));
   const now=performance.now();hackEnds=now+PER;nextShift=now+SHIFT;a.timer(PER+400);paint()};
  const paint=()=>{const on=new Set(win4(sel).map((_,k)=>at(sel+k)));cells.forEach((c,i)=>{c.textContent=grid[i];c.classList.toggle('on',on.has(i))});
   g.dataset.sel=sel;g.dataset.t=tpos;pend.innerHTML=`Pendientes <b>${pending}</b>`};
  const shift=()=>{grid.push(grid.shift());tpos=at(tpos-1);paint()};
  const fail=why=>{bad();fails++;pending=Math.min(total,pending+2);win4(sel).forEach((_,k)=>cells[at(sel+k)].classList.add('bad'));tg.classList.add('shake');busy=true;
   pend.innerHTML=`Pendientes <b>${pending}</b> · <span class="bs-f">${why} +2</span>`;
   setTimeout(()=>{tg.classList.remove('shake');busy=false;make()},800)};
  const confirm=()=>{if(busy)return;
   if(sel===tpos){pending--;ok();if(pending<=0){paint();a.win();return}box.classList.add('bs-ok');busy=true;paint();setTimeout(()=>{box.classList.remove('bs-ok');busy=false;make()},350)}
   else fail('Serie equivocada.')};
  g.addEventListener('click',e=>{const c=e.target.closest('.bs-c');if(!c||busy)return;sel=+c.dataset.i;paint();confirm()});
  const kh=e=>{if(busy)return;const k=(e.key||'').toLowerCase();
   if(k==='a'||e.key==='ArrowLeft')sel=at(sel-1);else if(k==='d'||e.key==='ArrowRight')sel=at(sel+1);else if(k==='w'||e.key==='ArrowUp')sel=at(sel-W);else if(k==='s'||e.key==='ArrowDown')sel=at(sel+W);
   else if(isSpace(e)||e.key==='Enter'){e.preventDefault();if(!e.repeat)confirm();return}else return;e.preventDefault();paint()};
  addEventListener('keydown',kh);
  const tick=n=>{if(!busy){if(n>=nextShift){nextShift+=SHIFT;shift()}if(n>=hackEnds)fail('Se acabaron los 15 segundos.')}
   const left=busy?0:Math.max(0,hackEnds-n);const sec=Math.ceil(left/1000);clock.textContent=`00:${String(sec).padStart(2,'0')}`;clock.classList.toggle('low',left<5000);raf=requestAnimationFrame(tick)};
  make();raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',kh)};
 },
 antenas(el,d,a){
  const R=[3,4,4,5][d],tl=[12000,10000,9000,8000][d],AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ',near=[0,0,5,8][d];
  const word=L=>Array.from({length:L},()=>AZ[rnd(26)]).join('');
  const mutate=w=>{const c=[...w],n=1+rnd(2);for(let i=0;i<n;i++){const p=rnd(c.length);let x;do x=AZ[rnd(26)];while(x===c[p]);c[p]=x}return c.join('')};
  el.innerHTML=`<div class="an"><p class="st">Busca el código<b class="an-t"></b></p><div class="an-g"></div><p class="st an-c"></p></div>`;
  const g=el.querySelector('.an-g'),tt=el.querySelector('.an-t'),cc=el.querySelector('.an-c');let r=0,pos=0;
  const round=()=>{const L=[[5],[5,6,7],[6,7],[7,8]][d][rnd([1,3,2,2][d])],t=word(L),set=new Set([t]);
   for(let i=0;i<near;i++)set.add(mutate(t));while(set.size<16)set.add(word(L));
   const list=[...set].slice(1);for(let i=list.length-1;i>0;i--){const j=rnd(i+1);[list[i],list[j]]=[list[j],list[i]]}pos=rnd(16);list.splice(pos,0,t);
   tt.textContent=t;g.innerHTML=list.map((w,i)=>`<button class="an-b" data-i="${i}">${w}</button>`).join('');cc.innerHTML=`Completado <b>${r}/${R}</b>`};
  g.addEventListener('click',e=>{const b=e.target.closest('.an-b');if(!b)return;
   if(+b.dataset.i===pos){r++;ok();if(r>=R){cc.innerHTML=`Completado <b>${r}/${R}</b>`;a.win()}else round()}
   else{b.classList.add('bad');bad();a.lose(`Código equivocado: era ${tt.textContent}.`)}});
  round();a.timer(tl);
  return()=>{};
 },
 cables(el,d,a){
  const n=[4,5,6,7][d],k=[3,4,5,6][d],tl=[10000,9000,8000,7000][d];
  const COL=[['rojo','#e8442e'],['azul','#3a7bd5'],['amarillo','#ffc21a'],['verde','#45a84a'],['blanco','#efebe2'],['naranja','#f28c28'],['morado','#9b59b6']];
  const W=pick(COL.length,n).map(i=>COL[i]),O=pick(n,k);
  el.innerHTML=`<div class="cw"><p class="st">Orden: ${O.map((w,i)=>`<b data-o="${i}">${W[w][0]}</b>`).join(' → ')}</p><div class="wires">${W.map((w,i)=>`<button class="wire" data-i="${i}" style="--wc:${w[1]}" aria-label="Cable ${w[0]}"><em>${w[0]}</em><span></span></button>`).join('')}</div></div>`;
  let s=0;a.timer(tl);
  el.querySelector('.wires').addEventListener('click',e=>{const b=e.target.closest('.wire');if(!b||b.classList.contains('cut'))return;const i=+b.dataset.i;
   if(i===O[s]){b.classList.add('cut');el.querySelector(`[data-o="${s}"]`).classList.add('done');s++;ok();if(s>=k)a.win()}
   else{b.classList.add('cut');bad();a.lose(`Has cortado el cable ${W[i][0]}: alarma activada.`)}});
  return()=>{};
 },
 telefono(el,d,a){
  /* Disco de teléfono sin números: un círculo pequeño recorre los agujeros y hay que pulsar cuando quede
     dentro del agujero marcado. Tras cada acierto el disco acelera y elige sentido al azar. */
  const L=[3,4,5,6][d],NH=10,HR=72,RH=16,IR=[10,9.5,9,8.5][d];let spd=[150,200,255,320][d];
  const ang=i=>40+i*29;
  const P=(g,r)=>{const t=(g-90)*Math.PI/180;return[+(r*Math.cos(t)).toFixed(1),+(r*Math.sin(t)).toFixed(1)]};
  el.innerHTML=`<div class="tf"><p class="st tf-seq"></p><svg viewBox="-120 -120 240 240" aria-label="Teléfono de disco">
   <circle r="112" class="tf-base"/><circle r="104" class="tf-d"/>${Array.from({length:NH},(_,i)=>{const[x,y]=P(ang(i),HR);return`<circle cx="${x}" cy="${y}" r="${RH}" class="tf-h"/>`}).join('')}
   ${[45,135,225,315].map(g=>{const[x,y]=P(g,96);return`<circle cx="${x}" cy="${y}" r="3.2" class="tf-bolt"/>`}).join('')}<circle r="40" class="tf-cr"/><circle r="30" class="tf-c"/><circle r="6" class="tf-cr"/>
   <path class="tf-stop" d="M${P(352,HR+4).join(' ')} L${P(352,HR+30).join(' ')}"/><circle r="${IR}" class="tf-ind"/></svg><p class="big-k">Pulsa <kbd>E</kbd> o <kbd>ESPACIO</kbd> (o toca) cuando el círculo esté dentro de un agujero blanco</p></div>`;
  const ind=el.querySelector('.tf-ind'),sq=el.querySelector('.tf-seq'),holes=[...el.querySelectorAll('.tf-h')];
  // todos los agujeros que hay que marcar se ven desde el principio; cada acierto puede cambiar el sentido de giro
  const want=new Set(pick(NH,L));
  let i=0,th=rnd(360),last=performance.now(),raf,dir=Math.random()<.5?1:-1,over=false;
  const paint=()=>{sq.innerHTML=`Agujeros <b>${i}/${L}</b>`;holes.forEach((h,j)=>h.classList.toggle('t',want.has(j)))};
  const loop=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;th=(th+dir*spd*dt+360)%360;const[x,y]=P(th,HR);ind.setAttribute('cx',x);ind.setAttribute('cy',y);raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  const hit=()=>{if(over||i>=L)return;const[x,y]=P(th,HR);let j=-1;want.forEach(w=>{const[hx,hy]=P(ang(w),HR);if(Math.hypot(x-hx,y-hy)<=RH-IR*.55)j=w});
   if(j>=0){want.delete(j);i++;ok();spd*=1.08;dir=Math.random()<.5?1:-1;paint();if(i>=L){over=true;a.win()}}else{over=true;bad();a.lose('El círculo no estaba dentro de un agujero marcado.')}};
  const k=e=>{if(isSpace(e)||e.code==='KeyE'){e.preventDefault();if(!e.repeat)hit()}};
  addEventListener('keydown',k);el.querySelector('svg').addEventListener('pointerdown',hit);
  paint();
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',k)};
 },
 flechas(el,d,a){
  /* Sobre un fondo aleatorio, un círculo de casillas con flechas a la derecha. Un trazo naranja viaja de la
     casilla actual a la marcada en rojo y tarda 0,9 s: hay que pulsar su flecha justo cuando la toca. */
  const NT=8,need=8,TRAV=900,PRE=[190,150,115,90][d],POST=0,CX=470,CY=205;
  const AR={up:{s:'M0 9V-9M-7 -2L0 -9L7 -2',c:['ArrowUp','KeyW']},down:{s:'M0 -9V9M-7 2L0 9L7 2',c:['ArrowDown','KeyS']},left:{s:'M9 0H-9M-2 -7L-9 0L-2 7',c:['ArrowLeft','KeyA']},right:{s:'M-9 0H9M2 -7L9 0L2 7',c:['ArrowRight','KeyD']}},DIRS=Object.keys(AR);
  // casillas en orden: la primera arriba y las siguientes hacia la izquierda (sentido contrario a las agujas del reloj)
  const T=Array.from({length:NT},(_,i)=>{const g=(-90-i*360/NT+rnd(12)-6)*Math.PI/180,r=122+rnd(18);return{x:CX+Math.cos(g)*r*1.05,y:CY+Math.sin(g)*r*.9,d:DIRS[rnd(4)]}});
  el.innerHTML=`<div class="fl"><svg viewBox="0 0 640 410" aria-label="Casillas con flechas">${scene()}
   <g class="fl-lines">${T.map((t,i)=>{const u=T[(i+1)%NT];return`<path d="M${t.x} ${t.y}L${u.x} ${u.y}"/>`}).join('')}</g>
   <path class="fl-trail"/>${T.map((t,i)=>`<g class="fl-t" data-i="${i}" transform="translate(${t.x} ${t.y})"><rect x="-21" y="-21" width="42" height="42" rx="4"/><path class="fl-a" d="${AR[t.d].s}"/></g>`).join('')}</svg>
   <p class="st fl-st"></p><p class="big-k">Pulsa la flecha de la casilla roja (<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> o <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>) cuando la barra naranja esté a punto de tocarla</p></div>`;
  const root=el.querySelector('.fl'),tr=el.querySelector('.fl-trail'),G=[...el.querySelectorAll('.fl-t')],st=el.querySelector('.fl-st');
  let cur=0,tgt=1,t0=0,n=0,over=false,raf;
  const nextT=()=>{tgt=(cur+1)%NT;t0=performance.now()};
  const paint=()=>{st.innerHTML=`Aciertos <b>${n}/${need}</b>`;G.forEach((g,i)=>{g.classList.toggle('t',i===tgt&&!over);g.classList.toggle('c',i===cur);g.querySelector('.fl-a').setAttribute('d',AR[T[i].d].s)});root.dataset.dir=T[tgt].d};
  nextT();paint();
  /* la barra sale del borde de la casilla actual y crece hasta tocar el borde de la siguiente a los 0,9 s:
     al tocarla mide lo mismo que el hueco entre las dos. Vale pulsar en los últimos ms antes del toque. */
  const edge=(P,Q)=>{const dx=Q.x-P.x,dy=Q.y-P.y,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,k=22/Math.max(Math.abs(ux),Math.abs(uy));return[P.x+ux*k,P.y+uy*k]};
  const loop=now=>{const t=now-t0,f=Math.min(1,t/TRAV),A=T[cur],B=T[tgt],[ax,ay]=edge(A,B),[bx,by]=edge(B,A);
   tr.setAttribute('d',`M${ax} ${ay}L${ax+(bx-ax)*f} ${ay+(by-ay)*f}`);root.dataset.t=Math.round(t);
   if(t>TRAV+POST&&!over){over=true;bad();G[tgt].classList.add('bad');a.lose('Demasiado tarde: la barra ya había tocado la casilla.');return}raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  const press=dir=>{if(over)return;const t=performance.now()-t0;
   if(t<TRAV-PRE){over=true;bad();G[tgt].classList.add('bad');a.lose('Demasiado pronto: la barra aún estaba lejos de la casilla.');return}
   if(dir!==T[tgt].d){over=true;bad();G[tgt].classList.add('bad');a.lose('Flecha equivocada.');return}
   n++;ok();cur=tgt;if(n>=need){over=true;paint();a.win();return}nextT();paint()};
  const k=e=>{for(const[dn,v]of Object.entries(AR))if(v.c.includes(e.code)){e.preventDefault();if(!e.repeat)press(dn);return}};
  addEventListener('keydown',k);el.querySelector('svg').addEventListener('pointerdown',e=>{const g=e.target.closest('.fl-t');if(g&&+g.dataset.i===tgt)press(T[tgt].d)});
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',k)};
 },
 reaccion(el,d,a){
  /* Tiempo de reacción: cuando el panel se ilumina de un color, pulsa su tecla (Q rojo, W azul, E verde, R amarillo)
     en menos de 800 ms en Normal. 8 aciertos en 15 s. */
  const need=8,LIM=[1000,800,650,520][d],TL=15000;
  const C=[{k:'KeyQ',l:'Q',n:'ROJO',c:'#e5484d'},{k:'KeyW',l:'W',n:'AZUL',c:'#3b82f6'},{k:'KeyE',l:'E',n:'VERDE',c:'#22c55e'},{k:'KeyR',l:'R',n:'AMARILLO',c:'#f2b822'}];
  el.innerHTML=`<div class="rx"><p class="rx-msg">¡Prepárate! El juego comienza en 3…</p><div class="rx-row"><span class="rx-tag">Puntuación: <b class="rx-sc">0 / ${need}</b></span><span class="rx-tag">Tiempo: <b class="rx-tm">${TL/1000}s</b></span></div>
   <div class="rx-box" aria-live="polite">Listo…</div><div class="rx-keys">${C.map((c,i)=>`<button type="button" data-i="${i}"><i style="background:${c.c}"></i><kbd>${c.l}</kbd></button>`).join('')}</div>
   <div class="rx-row rx-ms"><span>Promedio: <b class="rx-av">0ms</b></span><span>Última reacción: <b class="rx-last">0ms</b></span></div><p class="rx-lim">Reacciona en menos de ${LIM} ms</p></div>`;
  const $q=s=>el.querySelector(s),box=$q('.rx-box'),msg=$q('.rx-msg'),sc=$q('.rx-sc'),tm=$q('.rx-tm'),av=$q('.rx-av'),la=$q('.rx-last');
  let phase='count',col=-1,shown=0,n=0,times=[],tos=[],end=0,raf,over=false;
  const later=(f,ms)=>tos.push(setTimeout(f,ms));
  const fail=why=>{if(over)return;over=true;bad();box.classList.add('bad');a.lose(why)};
  const ready=()=>{phase='wait';col=-1;box.style.background='';box.style.color='';box.classList.remove('on');box.textContent='Listo…';box.dataset.c='';
   later(()=>{if(over)return;col=rnd(4);phase='go';shown=performance.now();box.classList.add('on');box.style.background=C[col].c;box.style.color='#fff';box.textContent=C[col].n;box.dataset.c=col;
    later(()=>{if(phase==='go'&&!over)fail(`Demasiado lento: más de ${LIM} ms.`)},LIM)},500+rnd(1100))};
  [3,2,1].forEach((s,i)=>later(()=>{msg.textContent=`¡Prepárate! El juego comienza en ${s}…`;beep(500,.05)},i*700));
  later(()=>{msg.textContent='¡Pulsa la tecla del color en cuanto aparezca!';phase='wait';a.timer(TL);end=performance.now()+TL;
   const tick=()=>{tm.textContent=Math.max(0,Math.ceil((end-performance.now())/1000))+'s';raf=requestAnimationFrame(tick)};tick();ready()},2100);
  const press=i=>{if(over||phase==='count')return;
   if(phase==='wait'){fail('Te has adelantado: aún no había color.');return}
   const rt=Math.round(performance.now()-shown);la.textContent=rt+'ms';
   if(i!==col){fail(`Color equivocado: era ${C[col].n.toLowerCase()}.`);return}
   if(rt>LIM){fail(`Demasiado lento: ${rt} ms.`);return}
   n++;times.push(rt);ok();sc.textContent=`${n} / ${need}`;av.textContent=Math.round(times.reduce((x,y)=>x+y,0)/times.length)+'ms';
   if(n>=need){over=true;a.win();return}phase='wait';ready()};
  const k=e=>{const i=C.findIndex(c=>c.k===e.code);if(i>=0){e.preventDefault();if(!e.repeat)press(i)}};
  addEventListener('keydown',k);el.querySelector('.rx-keys').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)press(+b.dataset.i)});
  return()=>{tos.forEach(clearTimeout);cancelAnimationFrame(raf);removeEventListener('keydown',k)};
 },
 pentagono(el,d,a){
  const NR=[20,17,14.5,12.5][d],SR=9,RR=80,tol=NR-SR*.35;let spd=[105,135,170,205][d];
  const ang=i=>i*72;  // nodos en los vértices de un pentágono, desde arriba en el sentido de las agujas del reloj
  const P=(g,r)=>{const t=(g-90)*Math.PI/180;return[+(r*Math.cos(t)).toFixed(1),+(r*Math.sin(t)).toFixed(1)]};
  const V=[0,1,2,3,4].map(i=>P(ang(i),RR));
  el.innerHTML=`<div class="pg"><p class="st pg-st"></p><svg viewBox="-120 -120 240 240" aria-label="Pentágono de nodos">
   <circle r="${RR}" class="pg-ring"/><path class="pg-poly" d="M${V.map(v=>v.join(' ')).join('L')}Z"/>${V.map(v=>`<path class="pg-spoke" d="M0 0L${v.join(' ')}"/>`).join('')}
   <circle r="22" class="pg-core"/><text y="7" class="pg-k">E</text>
   ${V.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${NR}" class="pg-n" data-i="${i}"/>`).join('')}
   <circle r="${SR}" class="pg-dot"/></svg><p class="big-k">Pulsa <kbd>E</kbd> o toca cuando el círculo pequeño esté dentro de un nodo</p></div>`;
  const dot=el.querySelector('.pg-dot'),st=el.querySelector('.pg-st'),nodes=[...el.querySelectorAll('.pg-n')],done=new Set();
  let th=0,run=0,last=performance.now(),raf,over=false;
  const lap=()=>Math.min(3,1+Math.floor(run/360));
  const paint=()=>{st.innerHTML=`Nodos <b>${done.size}/5</b> · Vuelta <b class="${lap()>=2?'now':''}">${Math.min(lap(),2)}/2</b>`;nodes.forEach((n,i)=>n.classList.toggle('ok',done.has(i)))};
  const loop=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;th=(th+spd*dt)%360;run+=spd*dt;const[x,y]=P(th,RR);dot.setAttribute('cx',x);dot.setAttribute('cy',y);
   if(run>=720&&!over){over=true;bad();a.lose('Tercera vuelta: el sistema se ha cerrado.');return}
   if(Math.floor(run/360)!==Math.floor((run-spd*dt)/360))paint();raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  const hit=()=>{if(over)return;const[x,y]=P(th,RR);let j=-1;V.forEach(([vx,vy],i)=>{if(Math.hypot(x-vx,y-vy)<=tol)j=i});
   if(j<0){over=true;bad();a.lose('Has pulsado fuera de los nodos.');return}
   if(done.has(j)){beep(300,.05);return}
   done.add(j);ok();spd*=1.06;paint();if(done.size>=5){over=true;a.win()}};
  const k=e=>{if(e.code==='KeyE'||e.key==='e'||e.key==='E'){e.preventDefault();if(!e.repeat)hit()}};
  addEventListener('keydown',k);el.querySelector('svg').addEventListener('pointerdown',hit);
  paint();
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',k)};
 }
};
const ICON={
 lockpick:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="16" cy="16" r="11"/><path d="M16 16V6"/><path d="M24 9a11 11 0 0 1 3 7" stroke-width="4"/></svg>',
 skillbar:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="12" width="26" height="8" rx="2"/><rect x="17" y="12" width="6" height="8" fill="currentColor"/><path d="M11 8v16"/></svg>',
 thermite:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7" fill="currentColor"/><rect x="22" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7" fill="currentColor"/><rect x="13" y="13" width="7" height="7"/><rect x="22" y="13" width="7" height="7"/><rect x="4" y="22" width="7" height="7"/><rect x="13" y="22" width="7" height="7"/><rect x="22" y="22" width="7" height="7" fill="currentColor"/></svg>',
 varhack:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="5" width="12" height="10" rx="2"/><rect x="17" y="17" width="12" height="10" rx="2"/><path d="M8 8v4M21 20h4v4h-4"/></svg>',
 cables:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M3 8h26M3 16h10M19 16h10M3 24h26"/></svg>',
 telefono:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="4"/><circle cx="16" cy="7" r="2" fill="currentColor"/><circle cx="23.5" cy="10" r="2" fill="currentColor"/><circle cx="25" cy="18" r="2" fill="currentColor"/><circle cx="20" cy="24.5" r="2" fill="currentColor"/><circle cx="8.5" cy="10" r="2" fill="currentColor"/></svg>',
 anillos:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="8"/><circle cx="16" cy="16" r="3" fill="currentColor"/><path d="M16 3v5M29 16h-5"/></svg>',
 laberinto:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="26" height="26" rx="2"/><path d="M3 12h9v8M20 3v9h9M12 29v-5h8v5"/><circle cx="24" cy="24" r="2.5" fill="currentColor"/></svg>',
 boosting:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="6" width="26" height="20" rx="2"/><path d="M7 12h4M14 12h4M21 12h4M7 17h4M21 17h4M7 22h4M14 22h4"/><rect x="12.5" y="15" width="7" height="4" fill="currentColor"/></svg>',
 antenas:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M16 14v15M11 29h10"/><circle cx="16" cy="11" r="3" fill="currentColor"/><path d="M10 5a9 9 0 0 0 0 12M22 5a9 9 0 0 1 0 12"/></svg>',
 pentagono:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="16" cy="16" r="11"/><path d="M16 5L26.5 12.6L22.5 24.9H9.5L5.5 12.6Z"/><circle cx="16" cy="5" r="3" fill="currentColor"/><circle cx="26.5" cy="12.6" r="3"/><circle cx="22.5" cy="24.9" r="3"/><circle cx="9.5" cy="24.9" r="3" fill="currentColor"/><circle cx="5.5" cy="12.6" r="3"/></svg>',
 flechas:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="12" width="8" height="8" rx="1.5"/><rect x="21" y="4" width="8" height="8" rx="1.5"/><rect x="21" y="20" width="8" height="8" rx="1.5"/><path d="M11 15l10-7" stroke-width="3"/><path d="M23 8h4M25 6l2 2-2 2"/></svg>',
 reaccion:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="6" y="4" width="20" height="14" rx="2" fill="currentColor"/><rect x="3" y="22" width="5" height="6" rx="1"/><rect x="10" y="22" width="5" height="6" rx="1"/><rect x="17" y="22" width="5" height="6" rx="1"/><rect x="24" y="22" width="5" height="6" rx="1"/></svg>',
 keys:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="11" y="4" width="10" height="10" rx="2"/><rect x="2" y="17" width="9" height="10" rx="2"/><rect x="11.5" y="17" width="9" height="10" rx="2"/><rect x="21" y="17" width="9" height="10" rx="2"/></svg>'
};
/* Para añadir un hackeo: 1) una entrada en G (con su categoría), 2) su función en GAMES,
   3) un icono en ICON y 4) una fila en la tabla "games" de la base de datos (ver supabase.sql). */
const CATS={cerraduras:'Cerraduras',memoria:'Memoria',rapidez:'Rapidez',logica:'Lógica'};
const G={
 lockpick:{c:'cerraduras',n:'Ganzúa circular',t:'Puertas, coches, cajas',h:'Pulsa ESPACIO o toca cuando la aguja pase por la zona verde.',
  g:'La aguja gira y aparece un arco verde en el anillo. Pulsa justo cuando la aguja esté dentro. Cada pin acertado invierte el giro y genera una zona nueva.',tip:'Consejo: no persigas la aguja con la vista; mira el inicio de la zona verde y pulsa cuando la aguja lo cruce.'},
 skillbar:{c:'cerraduras',n:'Barra de habilidad',t:'Motores, cableado, pesca',h:'Pulsa ESPACIO o toca cuando el cursor esté sobre la franja verde.',
  g:'Un cursor recorre una barra de lado a lado. Tienes que detenerlo sobre la franja verde varias veces seguidas; la franja cambia de sitio tras cada acierto.',tip:'Consejo: anticipa el rebote. Es más fácil acertar cuando el cursor viene hacia ti desde el borde más cercano.'},
 thermite:{c:'memoria',n:'Termita',t:'Cajas fuertes, bancos',h:'Memoriza las 14 casillas iluminadas y márcalas. Con un solo error, se quema.',
  g:'Durante unos segundos se iluminan 14 casillas de una cuadrícula de 6×6. Después se apagan y debes marcarlas todas antes de que acabe el tiempo. Un solo error quema la termita.',tip:'Consejo: agrupa las casillas en formas (una L, una diagonal) en lugar de recordarlas una a una.'},
 varhack:{c:'memoria',n:'VarHack',t:'Terminales, sistemas',h:'Recuerda dónde está cada número y púlsalos de menor a mayor.',
  g:'Aparecen números repartidos por la cuadrícula y se ocultan enseguida. Tienes que pulsar las casillas en orden ascendente sin fallar ninguna.',tip:'Consejo: fíjate primero en el 1 y el 2 y deja que la memoria espacial haga el resto con un barrido visual.'},
 keys:{c:'rapidez',n:'Secuencia de teclas',t:'Joyerías, paneles',h:'Teclea la secuencia en orden antes de que se acabe el tiempo.',
  g:'Se muestra una cadena de letras (W, A, S, D, Q, E…). Tienes que pulsarlas en orden y sin errores mientras corre el temporizador.',tip:'Consejo: lee en bloques de tres letras; es mucho más rápido que leer letra a letra.'},
 anillos:{c:'cerraduras',nuevo:1,n:'Cerradura de anillos',t:'Cerraduras electrónicas, cajas',h:'A y D giran el anillo activo. Haz que los puntos coincidan con el color de los arcos y pulsa Desbloquear (Espacio).',
  g:'La cerradura tiene seis anillos de doce puntos de colores. Junto a cada anillo hay arcos que cambian de color tramo a tramo: gira el anillo activo hasta que cada punto que tenga un arco al lado sea del mismo color que su tramo, y desbloquéalo. Se empieza por el anillo interior y se sigue hacia fuera. Desbloquear con el anillo mal alineado hace saltar la cerradura.',tip:'Consejo: busca el arco más largo de un color y encaja primero ese grupo de puntos; el resto suele cuadrar solo. Fíjate en los huecos sin arco: ahí da igual el color.'},
 laberinto:{c:'logica',nuevo:1,nod:1,n:'Laberinto de bytes',t:'Servidores, sistemas cifrados',h:'Ratón salta 1, rana 2, pájaro 3, en las 8 direcciones. Primer toque: quitas el escudo (se pone roja). Segundo: la borras. 25 s.',
  g:'Las 36 tarjetas tienen un animal y un escudo. Al pulsar una tarjeta le quitas el escudo y se pone roja; al pulsarla otra vez desaparece. El animal que acabas de pulsar marca dónde puedes pulsar después: el ratón a 1 casilla, la rana a 2 y el pájaro a 3, en horizontal, vertical o diagonal (las opciones parpadean). Hay que borrar 20 tarjetas en 25 segundos; si pulsas un animal que ya no tiene tarjetas a su distancia, pierdes. Este hackeo no tiene niveles de dificultad.',tip:'Consejo: despeja primero bordes y esquinas, guarda los pájaros para escapar de zonas vacías y no dejes casillas sueltas rodeadas de huecos: un ratón ahí es derrota segura.'},
 boosting:{c:'rapidez',nuevo:1,n:'Boosting',t:'Coches de alta gama',h:'Mueve la selección con W A S D hasta la serie de arriba y confirma con ESPACIO. 15 s por hackeo; cada 2 s los caracteres avanzan una casilla a la izquierda.',
  g:'Arriba aparece una serie de 4 elementos (números, letras, alfanuméricos, letras griegas, runas vikingas, caracteres árabes o puntos). Mueve la selección con W, A, S y D hasta encontrarla y confirma con ESPACIO. Cada 2 segundos todos los caracteres avanzan una casilla a la izquierda y, al llegar al borde, pasan al final de la fila de arriba, así que la serie puede quedar partida entre dos filas. Tienes 15 segundos por hackeo. La clase del vehículo marca cuántos hay: B de 3 a 4, A de 5 a 6, A+ de 7 a 8, S de 9 a 10 y S+ de 11 a 12. Cada fallo suma 2 pendientes, sin pasar del total inicial; termina cuando no queda ninguno.',tip:'Consejo: colócate una o dos casillas a la izquierda de donde empieza la serie y espera: el desplazamiento la traerá a tu selección. Así no persigues los caracteres.'},
 antenas:{c:'rapidez',nuevo:1,n:'Antenas',t:'Antenas, repetidores, señales',h:'Encuentra en la cuadrícula el código que aparece arriba. Un fallo y se corta la señal.',
  g:'Arriba aparece un código de letras y debajo una cuadrícula de 16 códigos parecidos. Pulsa el correcto; tras cada acierto la cuadrícula cambia. En Normal son 4 aciertos en 10 segundos.',tip:'Consejo: no leas el código entero. Fíjate en las dos primeras letras y la última, y barre la cuadrícula por filas buscando solo esas.'},
 cables:{c:'rapidez',nuevo:1,n:'Cortar cables',t:'Alarmas, bombas, paneles',h:'Corta los cables en el orden indicado antes de que acabe el tiempo.',
  g:'Arriba aparece el orden en el que hay que cortar los cables por su color. Un corte equivocado dispara la alarma al instante.',tip:'Consejo: lee el orden completo antes del primer corte y localiza los colores de un vistazo; cada cable lleva su nombre al lado.'},
 flechas:{c:'rapidez',nuevo:1,n:'Flechas',t:'Ordenadores, redes, oficinas',h:'Pulsa la flecha de la casilla roja cuando la barra naranja esté a punto de tocarla (justo antes de los 0,9 s).',
  g:'A la derecha hay un círculo de 8 casillas con flechas sobre una escena al azar. El trazo naranja las recorre siempre en el mismo orden: empieza en la de arriba y sigue hacia la izquierda, casilla a casilla, hasta dar la vuelta completa. Entre una casilla y la siguiente (marcada en rojo) crece una barra naranja que tarda siempre 0,9 segundos en tocarla; al tocarla mide lo mismo que el hueco entre las dos. Pulsa la flecha de la casilla roja (o W A S D) en el último momento, cuando la barra está a punto de tocarla. Si pulsas antes, tarde o la flecha equivocada, el hackeo falla.',tip:'Consejo: cuenta el ritmo en lugar de mirar el trazo. Como siempre tarda lo mismo, pulsa al compás y usa la vista solo para leer la flecha.'},
 reaccion:{c:'rapidez',nuevo:1,n:'Reacción',t:'Alarmas, sistemas de seguridad',h:'Cuando el panel se ilumine, pulsa su tecla: Q rojo, W azul, E verde, R amarillo. Menos de 800 ms en Normal.',
  g:'Tras una cuenta atrás, el panel central se ilumina de un color al azar. Pulsa la tecla de ese color (Q rojo, W azul, E verde, R amarillo) lo más rápido que puedas. En Normal cada reacción tiene que ser de menos de 800 ms; necesitas 8 aciertos en 15 segundos. Pulsar antes de que salga el color o equivocarte de tecla es fallo.',tip:'Consejo: deja los cuatro dedos apoyados en Q, W, E y R desde el principio y no anticipes: espera a ver el color.'},
 pentagono:{c:'cerraduras',nuevo:1,n:'Pentágono',t:'Coches, cerraduras electrónicas',h:'Pulsa E cuando el círculo pequeño pase por dentro de un nodo. Activa los 5 antes de que empiece la tercera vuelta.',
  g:'Cinco nodos forman un pentágono sobre un anillo y un círculo pequeño da vueltas por él. Pulsa E justo cuando el círculo pequeño esté dentro de un nodo para activarlo; cada acierto lo acelera un poco. El círculo sale siempre desde arriba y tienes dos vueltas: si empieza la tercera sin los cinco nodos activados, o si pulsas fuera de un nodo, el hackeo falla.',tip:'Consejo: no hace falta ir en orden. Si un nodo se te escapa, déjalo pasar y espera al siguiente: es mejor perder un poco de vuelta que pulsar a destiempo.'},
 telefono:{c:'rapidez',nuevo:1,n:'Teléfono de disco',t:'Centralitas, alarmas antiguas',h:'Pulsa E o ESPACIO cuando el círculo esté dentro de un agujero blanco. Tras cada acierto puede cambiar de sentido.',
  g:'Un círculo pequeño da vueltas por los agujeros de un disco de teléfono antiguo. Los agujeros que hay que marcar están en blanco desde el principio, en el orden que quieras: pulsa justo cuando el círculo quede dentro de uno. Tras cada acierto ese agujero se apaga, el círculo acelera un poco y puede cambiar de sentido.',tip:'Consejo: no sigas al círculo con la vista. Mira el agujero blanco y pulsa cuando el círculo entre entero en él.'}
};
H.util={beep,ok,bad,rnd,pick};H.games=GAMES;H.icons=ICON;H.cats=CATS;H.meta=G;
})();
