/* BRECHA · Modo Golpe · pixel art de personajes.
   Cada aspecto genera una hoja de 4 direcciones × 3 fotogramas (24×32 píxeles por fotograma):
   fila 0 de frente, 1 de espaldas, 2 hacia la izquierda, 3 hacia la derecha (espejo).
   Fotograma 0 = quieto, 1 y 2 = pasos. Contorno automático y sombreado por partes. */
(function(){
const W=24,H=32;
const C=h=>{h=String(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const mix=(c,t,a)=>c.map((v,i)=>Math.round(v+(t[i]-v)*a));
const lt=(c,a)=>mix(c,[255,250,235],a),dk=(c,a)=>mix(c,[24,16,32],a);
const OL=[28,20,26];

function frame(o,dir,f){
 const buf=new Uint8ClampedArray(W*H*4);
 const put=(x,y,c)=>{if(!c||x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;buf[i]=c[0];buf[i+1]=c[1];buf[i+2]=c[2];buf[i+3]=255};
 const get=(x,y)=>buf[(y*W+x)*4+3]>0;
 const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)};
 const vol=(x,y,w,h,c)=>{rect(x,y,w,h,c);if(w>2){rect(x,y,1,h,lt(c,.16));rect(x+w-1,y,1,h,dk(c,.28))}};
 const CLs=window.GOLPE_CL,top=CLs.top[o.top]||CLs.top.camiseta,legsT=CLs.legs[o.legs]||CLs.legs.vaquero,hatT=CLs.hat[o.hat]||CLs.hat.none,nkT=CLs.neck[o.neck]||CLs.neck.nada;
 const colOf=s=>C(o[s+'C']||((CLs[s][o[s]]||{}).c)||'#4a5054');
 const sk=C(o.skin||'#d9a47e'),hr=C(o.hair||'#3a2a20'),ey=C(o.eyes||'#3a2a20'),tc=colOf('top'),lc=colOf('legs'),hc=colOf('hat'),nc=colOf('neck'),sh=[46,42,50];
 const bd=o.build||'normal',sx=o.sex||'h',st=o.style||'corto',masked=!!o.masked;
 const dress=top.s==='d'||top.s==='L',ls=dress?(top.s==='L'?'F':'f'):legsT.s;
 const bw={delgado:8,normal:10,atletico:12,gordo:12}[bd]||10,lw={delgado:3,gordo:5}[bd]||4;
 const covered=['cap','rev','beanie','pom','fedora'].includes(hatT.s);
 const side=dir==='l',back=dir==='u';
 const x0=side?Math.round(12-bw*.35):12-bw/2,tw=side?Math.round(bw*.7):bw;
 const sleeve={t:'s',d:'s',k:'n',L:'s'}[top.s]||'l';
 const step=f===0?0:f===1?1:-1;
 const longHair=['largo','media','trenzas','afro'].includes(st);

 // ----- pelo por detrás
 if(!masked){
  if(st==='afro'){for(let y=0;y<13;y++)for(let x=2;x<22;x++){const dx=(x-11.5)/10,dy=(y-6.5)/7.2;if(dx*dx+dy*dy<=1)put(x,y,(x+y)%5===0?lt(hr,.15):hr)}}
  if(st==='largo'&&!side)rect(4,7,16,back?18:15,dk(hr,.1));
  if(st==='largo'&&side)rect(12,6,6,17,dk(hr,.1));
  if(st==='media'&&!side)rect(4,7,16,back?11:10,dk(hr,.1));
  if(st==='media'&&side)rect(12,6,6,11,dk(hr,.1));
  if(st==='coleta'&&(back||side)){const tx=side?17:11;rect(tx,7,2,11,hr);rect(tx,7,2,1,[200,60,60])}
 }

 // ----- piernas y faldas
 const legY=24,legH=4;
 const leg=(x,lift,c)=>{rect(x,legY,lw,legH-lift,c);rect(x+lw-1,legY,1,legH-lift,dk(c,.25));};
 const shoe=(x,lift,toeLeft)=>{const y=28-lift;rect(x-(toeLeft?1:0),y,lw+1,2,sh);rect(x-(toeLeft?1:0),y+2,lw+1,1,[170,166,160]);put(x+(toeLeft?0:lw-1),y,lt(sh,.3))};
 const legCol=ls==='p'?lc:sk;
 if(!side){const lx=12-lw,rx=12,la=step===1?1:0,ra=step===-1?1:0;
  leg(lx,la,legCol);leg(rx,ra,legCol);
  if(ls==='c'){rect(lx,legY,lw,2,lc);rect(rx,legY,lw,2,lc)}
  if(ls==='p'&&o.legs==='chandal'){rect(lx,legY,1,legH-la,lt(lc,.45));rect(rx+lw-1,legY,1,legH-ra,lt(lc,.45))}
  if(ls==='p'&&o.legs==='vaquero'){put(lx+1,legY+1,lt(lc,.2));put(rx+2,legY+2,lt(lc,.2))}
  shoe(lx,la,false);shoe(rx,ra,false)}
 else{const a=step===0?[10,10]:step===1?[7,13]:[13,7];
  leg(a[1],0,dk(legCol,.15));leg(a[0],0,legCol);
  if(ls==='c'){rect(a[0],legY,lw,2,lc);rect(a[1],legY,lw,2,dk(lc,.15))}
  shoe(a[1],0,true);shoe(a[0],0,true)}

 // ----- torso y brazos
 const torsoTop=15,torsoH=9;
 const arm=(x,y,len,col,cuff)=>{const s=sleeve==='n'?sk:sleeve==='s'?null:col;
  for(let j=0;j<len;j++){const c=s&&(sleeve==='l'||j<2)?col:sk;put(x,y+j,c);put(x+1,y+j,dk(c,.22))}
  if(cuff&&sleeve==='l')rect(x,y+len-1,2,1,cuff);rect(x,y+len,2,2,sk);put(x+1,y+len+1,dk(sk,.25))};
 const bodyCol=top.s==='k'?sk:tc;
 if(!side){
  const aL=step===1?-1:step===-1?1:0;
  arm(x0-2,16+(aL<0?0:aL),6,tc,top.s==='c'||top.s==='s'?[236,232,222]:null);
  vol(x0,torsoTop,tw,torsoH,bodyCol);rect(x0,torsoTop+torsoH-1,tw,1,dk(bodyCol,.18));
  if(bd==='gordo'){rect(x0-1,19,1,4,bodyCol);rect(x0+tw,19,1,4,dk(bodyCol,.28))}
  arm(x0+tw,16+(aL>0?0:-aL),6,tc,top.s==='c'||top.s==='s'?[236,232,222]:null);
  if(!back){
   if(top.s==='k'){rect(x0+1,17,tw-2,7,tc);rect(x0+1,15,1,2,tc);rect(x0+tw-2,15,1,2,tc);rect(x0+tw-2,17,1,7,dk(tc,.28))}
   if(top.s==='t'||top.s==='d'){rect(10,15,4,1,sk);rect(11,16,2,1,sk)}
   if(top.s==='c'){rect(9,15,2,2,lt(tc,.45));rect(13,15,2,2,lt(tc,.45));rect(11,15,2,1,sk);for(const y of[17,19,21])put(12,y,dk(tc,.5));rect(11,16,1,7,dk(tc,.12))}
   if(top.s==='h'){rect(x0+2,20,tw-4,3,dk(tc,.18));rect(10,16,1,3,[236,232,222]);rect(13,16,1,3,[236,232,222]);rect(11,15,2,1,sk)}
   if(top.s==='j'){rect(11,15,2,9,[232,226,214]);rect(10,15,1,4,dk(tc,.35));rect(13,15,1,4,dk(tc,.35));put(x0+1,17,lt(tc,.35))}
   if(top.s==='s'){rect(10,15,4,1,[240,238,230]);rect(11,16,2,2,[240,238,230]);rect(10,16,1,3,dk(tc,.35));rect(13,16,1,3,dk(tc,.35));put(12,19,dk(tc,.6));put(12,21,dk(tc,.6));put(x0+tw-3,17,[240,238,230])}
   if(top.s==='d'||top.s==='L'){for(const[x,y]of[[x0+2,17],[x0+tw-3,19],[x0+4,21]])put(x,y,lt(tc,.4))}
  }else{if(top.s==='h')rect(x0+2,15,tw-4,3,dk(tc,.15))}
 }else{
  const ax=step===0?11:step===1?9:13;
  vol(x0,torsoTop,tw,torsoH,bodyCol);rect(x0,torsoTop+torsoH-1,tw,1,dk(bodyCol,.18));
  if(bd==='gordo')rect(x0-1,19,1,4,bodyCol);
  if(top.s==='k')rect(x0,17,tw,7,tc);
  if(top.s==='h')rect(x0+tw-2,14,3,3,dk(tc,.12));
  if(top.s==='c'||top.s==='s'||top.s==='j')rect(x0,15,2,2,top.s==='j'?[232,226,214]:[240,238,230]);
  arm(ax,16,6,dk(tc,.08),top.s==='c'||top.s==='s'?[236,232,222]:null)}
 // faldas y vestidos por encima del torso
 if(ls==='f'||ls==='F'){const sc=dress?tc:lc,end=ls==='F'?29:26,sx0=side?x0:x0;
  for(let y=22;y<end;y++){const g=Math.min(3,Math.floor((y-22)/(ls==='F'?2:1.5)));rect(sx0-g,y,tw+g*2,1,y%3===0?dk(sc,.1):sc);put(sx0+tw+g-1,y,dk(sc,.3))}
  if(dress){for(const[x,y]of[[x0,24],[x0+tw-2,23],[x0+3,25]])put(x,y,lt(sc,.35))}}

 // ----- complementos del cuello (detrás de la cabeza los que van al cuello)
 if(!back&&nkT.s){
  if(!side){
   if(nkT.s==='tie'){rect(11,15,2,1,dk(nc,.2));rect(11,16,2,5,nc);put(12,16,dk(nc,.25));put(11,21,nc)}
   if(nkT.s==='bow'){rect(10,15,4,1,nc);put(12,15,dk(nc,.35))}
   if(nkT.s==='scarf'){rect(10,15,4,1,nc);rect(11,16,2,1,nc);put(12,17,nc)}
   if(nkT.s==='muffler'){rect(8,14,8,2,nc);rect(14,16,2,5,nc);rect(14,21,2,1,lt(nc,.4));rect(8,15,8,1,dk(nc,.2))}
  }else{if(nkT.s==='tie')rect(x0,16,1,4,nc);if(nkT.s==='muffler'){rect(x0,14,tw,2,nc);rect(x0+tw-2,16,2,4,nc)}if(nkT.s==='bow'||nkT.s==='scarf')rect(x0,15,2,1,nc)}
 }else if(back&&nkT.s==='muffler')rect(8,14,8,2,nc);

 // ----- cabeza
 const o0=side?1:0,rowsH=[];for(let y=2;y<=14;y++){const k=y===2||y===14?2:y===3||y===13?1:0;rowsH.push([5+o0+k,18-o0-k,y])}
 const skinRow=(y)=>rowsH.find(r=>r[2]===y);
 for(const[a,b,y]of rowsH)for(let x=a;x<=b;x++)put(x,y,masked?[48,46,56]:(x>=b-1?dk(sk,.18):y>=13?dk(sk,.1):sk));
 if(!side&&!masked&&!longHair&&!covered){put(4,9,sk);put(4,10,dk(sk,.2));put(19,9,dk(sk,.15));put(19,10,dk(sk,.3))}
 if(side&&!masked){put(12,9,dk(sk,.3));put(12,10,dk(sk,.2));put(5,10,sk);put(5,11,dk(sk,.15))}

 // ----- cara
 if(!back){
  const eyeP=(x)=>{put(x,8,OL);put(x+1,8,OL);put(x,9,[250,250,250]);put(x+1,9,ey);put(x,10,ey);put(x+1,10,dk(ey,.55))};
  if(masked){rect(side?6:7,9,side?6:10,2,sk)}
  if(!side){eyeP(7);eyeP(14);
   if(!masked){
    if(sx==='m'||o.makeup==='ojos'||o.makeup==='todo'){put(6,8,OL);put(17,8,OL)}
    const lips=o.makeup==='labios'||o.makeup==='todo',blush=o.makeup==='colorete'||o.makeup==='todo'||sx==='m';
    if(blush){put(7,11,[238,140,150]);put(16,11,[238,140,150])}
    if(String(o.freckles)==='true'){put(8,11,dk(sk,.35));put(15,11,dk(sk,.35));put(9,12,dk(sk,.3))}
    rect(11,12,2,1,lips?[196,52,60]:dk(sk,.5));
    const brow=dk(hr,.15);rect(7,7,2,1,brow);rect(15,7,2,1,brow);
    const fh=o.facial;
    if(fh==='sombra'){for(let y=11;y<=14;y++)for(let x=6;x<=17;x++)if((x+y)%2&&skinRow(y)&&x>=skinRow(y)[0]&&x<=skinRow(y)[1])put(x,y,dk(sk,.25))}
    if(fh==='bigote'||fh==='barba')rect(10,11,4,1,hr);
    if(fh==='perilla')rect(11,13,2,2,hr);
    if(fh==='barba'){for(let y=12;y<=14;y++){const r=skinRow(y);for(let x=r[0];x<=r[1];x++)put(x,y,y===12&&x>=10&&x<=13?null:(x+y)%4?hr:dk(hr,.2))}rect(11,12,2,1,dk(sk,.5));rect(5,10,1,2,hr);rect(18,10,1,2,hr)}
   }
   const gl=o.glasses;
   if(gl==='redondas'||gl==='cuadradas'){const fc=[34,30,36];for(const x of[6,13]){rect(x,8,4,1,fc);rect(x,11,4,1,fc);rect(x,9,1,2,fc);rect(x+3,9,1,2,fc)}rect(10,9,3,1,fc);if(gl==='redondas'){put(6,8,null);put(9,8,null);put(13,8,null);put(16,8,null)}}
   if(gl==='sol'){for(const x of[6,13]){rect(x,8,4,3,[24,24,30]);put(x+1,9,[120,140,160])}rect(10,9,3,1,[24,24,30])}
  }else{
   put(7,8,OL);put(7,9,ey);put(7,10,dk(ey,.5));put(8,9,[250,250,250]);
   if(!masked){rect(6,7,2,1,dk(hr,.15));put(6,12,o.makeup==='labios'||o.makeup==='todo'?[196,52,60]:dk(sk,.5));
    if(o.facial==='bigote'||o.facial==='barba')rect(5,11,3,1,hr);
    if(o.facial==='barba'){rect(6,12,6,3,hr);put(6,12,dk(sk,.5))}
    if(o.facial==='perilla')rect(6,13,2,2,hr);
    if(o.glasses&&o.glasses!=='no'){const fc=o.glasses==='sol'?[24,24,30]:[34,30,36];rect(6,8,3,1,fc);rect(6,11,3,1,fc);put(9,9,fc);put(9,10,fc);rect(9,9,4,1,fc);if(o.glasses==='sol')rect(6,9,3,2,[24,24,30])}}
  }
 }

 // ----- pelo delantero
 if(!masked){
  const hl=lt(hr,.32),hd=dk(hr,.25);
  const cap=(last)=>{for(const[a,b,y]of rowsH)if(y<=last)for(let x=a;x<=b;x++)put(x,y,y===last?hd:hr);rect(side?8:7,1,side?8:10,1,hr);
   put(side?9:8,3,hl);put(side?10:9,3,hl);put(side?10:9,2,hl);put(side?11:10,2,hl)};
  const sides=(to,w=2)=>{if(side){rect(12,4,6,to-3,hr);rect(17,4,1,to-3,hd)}else{rect(5,4,w,to-3,hr);rect(19-w,4,w,to-3,hd)}};
  if(back){
   if(st==='calvo')put(10,4,lt(sk,.35));
   else if(st==='rapado'){for(const[a,b,y]of rowsH)if(y<=11)for(let x=a;x<=b;x++)put(x,y,mix(hr,sk,.45))}
   else if(st==='cresta'){for(const[a,b,y]of rowsH)if(y<=11)for(let x=a;x<=b;x++)put(x,y,mix(hr,sk,.55));rect(10,0,4,12,hr);rect(13,0,1,12,hd)}
   else{for(const[a,b,y]of rowsH)if(y<=13)for(let x=a;x<=b;x++)put(x,y,(x+y*2)%7===0?hd:hr);rect(7,1,10,1,hr);put(9,3,hl);put(10,3,hl);put(10,2,hl);
    if(st==='largo')rect(5,13,14,9,hr),rect(5,21,14,1,hd);
    if(st==='media')rect(5,13,14,4,hr);
    if(st==='coleta'){rect(11,13,2,6,hr);rect(11,12,2,1,[200,60,60])}
    if(st==='trenzas')for(const x of[6,16])for(let y=13;y<22;y++)rect(x,y,2,1,y%2?hr:hd);
    if(st==='mono')rect(10,0,4,2,hr);
    if(st==='despeinado')for(const x of[7,11,15])rect(x,0,2,1,hr);
   }
  }else{
   if(st==='calvo')put(side?10:9,4,lt(sk,.35)),put(side?11:10,4,lt(sk,.35));
   if(st==='rapado')for(const[a,b,y]of rowsH)if(y<=5)for(let x=a;x<=b;x++)put(x,y,mix(hr,sk,.45));
   if(st==='corto'){cap(5);if(!side)for(const x of[7,10,13,16])put(x,6,hr);sides(9)}
   if(st==='flequillo'){cap(6);if(!side)rect(6,7,12,1,hr),put(9,7,hd),put(14,7,hd);else rect(6,7,4,1,hr);sides(12)}
   if(st==='despeinado'){cap(5);for(const x of side?[8,11,14]:[7,10,13,16])rect(x,0,2,1,hr);if(!side)for(const x of[6,9,12,15])put(x,6,hr);sides(9)}
   if(st==='rizado'){cap(5);for(let x=side?6:5;x<=(side?17:18);x+=2)put(x,6,hr);sides(10);if(!side)for(const y of[6,8,10])put(4,y,hr),put(19,y,hr)}
   if(st==='afro'){cap(5);for(let x=side?6:5;x<=(side?17:18);x+=2)put(x,6,hr)}
   if(st==='media'){cap(5);if(!side)rect(6,6,6,1,hr);sides(16,side?2:2)}
   if(st==='largo'){cap(5);if(!side)rect(12,6,6,1,hr);else rect(6,6,3,1,hr);if(!side){rect(4,6,3,14,hr);rect(17,6,3,14,hd)}else sides(20)}
   if(st==='coleta'||st==='mono'||st==='trenzas'){cap(5);if(!side)put(12,5,hd);sides(8);if(st==='mono')rect(10,0,4,2,hr),put(11,0,hl)}
   if(st==='trenzas'&&!side)for(const x of[4,18])for(let y=10;y<22;y++){rect(x,y,2,1,y%2?hr:hd);if(y===21)rect(x,y,2,1,[200,60,60])}
   if(st==='trenzas'&&side)for(let y=10;y<21;y++)rect(13,y,2,1,y%2?hr:hd);
   if(st==='cresta'){for(const[a,b,y]of rowsH)if(y<=6)for(let x=a;x<=b;x++)put(x,y,mix(hr,sk,.55));rect(side?9:10,0,4,6,hr);put(side?12:13,0,hd);put(side?10:11,1,hl)}
  }
 }

 // ----- gorros y sombreros
 if(hatT.s){const hdk=dk(hc,.3),hlt=lt(hc,.25);
  if(hatT.s==='cap'||hatT.s==='rev'){for(const[a,b,y]of rowsH)if(y>=2&&y<=5)for(let x=a;x<=b;x++)put(x,y,x===a+1?hlt:x>=b-1?hdk:hc);rect(side?8:7,1,side?8:10,1,hc);
   const fwd=(hatT.s==='cap')!==back;
   if(side)rect(hatT.s==='cap'?3:15,6,4,1,hdk);else if(fwd)rect(4,6,16,1,hdk);else rect(9,5,6,1,dk(hc,.5));
   if(!side&&!back&&hatT.s==='cap')put(12,3,lt(hc,.6))}
  if(hatT.s==='beanie'||hatT.s==='pom'){for(const[a,b,y]of rowsH)if(y<=6)for(let x=a;x<=b;x++)put(x,y,y>=5?((x%2)?hc:hdk):x>=b-1?hdk:hc);rect(side?8:7,1,side?8:10,1,hc);if(hatT.s==='pom'){rect(10,0,4,1,[240,236,228]);put(11,0,[255,255,255])}}
  if(hatT.s==='beret'){rect(side?6:4,2,side?12:14,2,hc);rect(side?7:5,4,side?10:12,1,hdk);put(13,1,hdk);put(side?8:6,2,hlt)}
  if(hatT.s==='fedora'){rect(side?7:7,0,side?9:10,5,hc);rect(side?7:7,4,side?9:10,1,[30,26,30]);rect(side?3:2,5,side?17:20,1,hdk);put(9,1,hlt)}
 }

 // ----- contorno automático
 const out=new Uint8ClampedArray(buf);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(get(x,y))continue;if((x>0&&get(x-1,y))||(x<W-1&&get(x+1,y))||(y>0&&get(x,y-1))||(y<H-1&&get(x,y+1))){const i=(y*W+x)*4;out[i]=OL[0];out[i+1]=OL[1];out[i+2]=OL[2];out[i+3]=255}}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').putImageData(new ImageData(out,W,H),0,0);return cv}

function build(o){const cv=document.createElement('canvas');cv.width=W*3;cv.height=H*4;const g=cv.getContext('2d');
 ['d','u','l'].forEach((d,r)=>{for(let f=0;f<3;f++)g.drawImage(frame(o,d,f),f*W,r*H)});
 for(let f=0;f<3;f++){g.save();g.translate((f+1)*W,3*H);g.scale(-1,1);g.drawImage(cv,f*W,2*H,W,H,0,0,W,H);g.restore()}
 return cv}
const cache=new Map(),KEYS=['sex','build','skin','hair','style','eyes','facial','makeup','glasses','freckles','top','topC','legs','legsC','hat','hatC','neck','neckC','masked'];
function sheet(o){const k=KEYS.map(x=>o[x]??'').join('|');let c=cache.get(k);if(!c){if(cache.size>250)cache.clear();c=build(o);cache.set(k,c)}return c}
/* dirección a partir del ángulo: 0 frente, 1 espaldas, 2 izquierda, 3 derecha */
function dirOf(a){const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)*1.1?(c>0?3:2):(s>0?0:1)}
/* vista previa grande: retrato de frente sobre un suelo de baldosas */
function portrait(o,dir=0){const cv=document.createElement('canvas');cv.width=40;cv.height=40;const g=cv.getContext('2d');
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){const v=(x*7+y*13)%9;g.fillStyle=y<26?(v<2?'#3f6a48':'#4a7a52'):((x>>2)+(y>>2))%2?'#6b5a48':'#5f4f3f';g.fillRect(x,y,1,1)}
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(20,36,8,2.5,0,0,7);g.fill();
 g.drawImage(sheet(o),0,dir*H,W,H,8,5,W,H);return cv.toDataURL()}
window.PIX={sheet,dirOf,portrait,W,H};
})();
