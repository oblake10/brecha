/* BRECHA · Modo Golpe · personajes semichibi (unas 3,5 cabezas), dibujados con curvas y sombreado por zonas.
   El mismo dibujo se usa en el creador, en las tiendas y en la partida.
   draw(g,o,dir,phase,moving): origen en los pies, unas 150 unidades de alto. dir: 0 frente, 1 espalda, 2 izquierda, 3 derecha. */
(function(){
const OL='#1d1418';
const hex=h=>{h=String(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const rgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
const mixc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const L=(h,t)=>rgb(mixc(hex(h),[255,248,236],t)),D=(h,t)=>rgb(mixc(hex(h),[22,12,30],t));
const BUILD={delgado:{sw:14,ww:11,hw:12,lt:9.5,at:7.5,b:0},normal:{sw:16.5,ww:14,hw:14.5,lt:11,at:8.8,b:0},atletico:{sw:21,ww:14.5,hw:15.5,lt:12,at:10.5,b:0},gordo:{sw:20,ww:21,hw:20,lt:13.5,at:11,b:7}};
const LONG=new Set(['c','p','h','j','s','x','o','w']);

function draw(g,o,dir,phase=0,moving=false){
 const CL=window.GOLPE_CL;
 const top=CL.top[o.top]||CL.top.camiseta,lg=CL.legs[o.legs]||CL.legs.vaquero,hat=CL.hat[o.hat]||CL.hat.none,nk=CL.neck[o.neck]||CL.neck.nada,bag=(CL.bag&&CL.bag[o.bag])||{};
 const col=s=>o[s+'C']||((CL[s]||{})[o[s]]||{}).c||'#4a5054';
 const sk=o.skin||'#d9a47e',hr=o.hair||'#3a2a20',ey=o.eyes||'#3a2a20',tc=col('top'),lc=col('legs'),hc=col('hat'),nc=col('neck'),bc=col('bag');
 const st=o.style||'corto',sx=o.sex||'h',masked=!!o.masked,mk=o.makeup||'no';
 const B={...(BUILD[o.build]||BUILD.normal)};if(sx==='m'){B.sw-=2;B.hw+=2;B.ww-=1.5}else if(sx==='x'){B.sw-=1;B.hw+=1}
 const dress=top.s==='d'||top.s==='L',over=top.s==='h'||top.s==='o';
 const legStyle=dress?(top.s==='L'?'F':'f'):lg.s;
 const sinp=Math.sin(phase*Math.PI*2),bob=moving?-Math.abs(sinp)*1.6:Math.sin(phase*Math.PI*2)*.5;
 const side=dir===2||dir===3,back=dir===1;
 g.save();g.lineJoin='round';g.lineCap='round';if(dir===3)g.scale(-1,1);

 // ---------- utilidades
 let shadeGrad=null;
 const shadeFill=(x0=-40,x1=40)=>{const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(255,250,235,.16)');gr.addColorStop(.42,'rgba(255,250,235,0)');gr.addColorStop(.56,'rgba(24,10,34,0)');gr.addColorStop(.62,'rgba(24,10,34,.2)');gr.addColorStop(1,'rgba(24,10,34,.3)');return gr};
 const paint=(pathFn,fill,{lw=2.3,shade=true,stroke=true,sx0=-40,sx1=40}={})=>{g.beginPath();pathFn();g.fillStyle=fill;g.fill();if(shade){g.save();g.clip();g.fillStyle=shadeFill(sx0,sx1);g.fillRect(-60,-170,120,180);g.restore()}if(stroke){g.lineWidth=lw;g.strokeStyle=OL;g.stroke()}};
 const line=(pts,c,w=1.4)=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const curve=(x1,y1,cx,cy,x2,y2,c,w=1.4)=>{g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(cx,cy,x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const ell=(x,y,rx,ry,c,stroke=true,lw=2)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();if(stroke){g.lineWidth=lw;g.strokeStyle=OL;g.stroke()}};
 /* miembro con grosor variable y extremos redondeados */
 const limbPath=(x1,y1,x2,y2,w1,w2)=>()=>{const a=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(a),ny=Math.cos(a);g.moveTo(x1+nx*w1,y1+ny*w1);g.lineTo(x2+nx*w2,y2+ny*w2);g.arc(x2,y2,w2,a+Math.PI/2,a-Math.PI/2,true);g.lineTo(x1-nx*w1,y1-ny*w1);g.arc(x1,y1,w1,a-Math.PI/2,a+Math.PI/2,true);g.closePath()};

 g.translate(0,bob);
 const HY=-112,HRX=B.b?20.5:19,HRY=21;   // cabeza
 const SH=-86,WA=-66,HP=-52,FOOT=-4;   // hombros, cintura, cadera, pie
 const sw=B.sw+(over?2:0),ww=B.ww+(over?2:0),hw=B.hw+(over?1:0);

 // ---------- mochila por detrás (vista frontal y lateral)
 const drawBagBack=()=>{if(bag.s==='pack'){if(side)paint(()=>{g.roundRect(4,-88,16,30,5)},bc);else if(!back){paint(()=>{g.roundRect(-sw-2,-86,6,24,3)},D(bc,.2));paint(()=>{g.roundRect(sw-4,-86,6,24,3)},D(bc,.2))}}};
 const drawBagFront=()=>{if(bag.s==='pack'&&back){paint(()=>{g.roundRect(-14,-90,28,34,7)},bc);paint(()=>{g.roundRect(-10,-72,20,12,4)},D(bc,.15));line([[-6,-80],[6,-80]],L(bc,.3),1.5)}
  if(bag.s==='pack'&&!back&&!side){line([[-sw+4,-86],[-sw+6,-60]],D(bc,.35),3);line([[sw-4,-86],[sw-6,-60]],D(bc,.35),3)}
  if(bag.s==='pack'&&side){line([[-2,-86],[2,-62]],D(bc,.35),3)}
  if(bag.s==='sling'){line([[-sw+3,-87],[hw-2,-56]],D(bc,.2),3.2);if(!back)paint(()=>{g.roundRect(hw-8,-62,14,11,3)},bc)}};

 // ---------- pelo por detrás
 const hairBack=()=>{if(masked)return;
  if(st==='afro')paint(()=>{g.arc(0,HY-6,31,0,Math.PI*2)},hr,{sx0:-31,sx1:31});
  if(st==='largo')paint(()=>{g.moveTo(-HRX-1,HY-6);g.bezierCurveTo(-HRX-8,HY+30,-HRX-2,HY+46,-12,HY+52);g.lineTo(12,HY+52);g.bezierCurveTo(HRX+2,HY+46,HRX+8,HY+30,HRX+1,HY-6);g.closePath()},D(hr,.12));
  if(st==='media')paint(()=>{g.moveTo(-HRX-1,HY-6);g.bezierCurveTo(-HRX-5,HY+16,-HRX-2,HY+24,-10,HY+26);g.lineTo(10,HY+26);g.bezierCurveTo(HRX+2,HY+24,HRX+5,HY+16,HRX+1,HY-6);g.closePath()},D(hr,.12));
  if(st==='coleta'&&!back&&!side)paint(()=>{g.moveTo(HRX-6,HY-10);g.bezierCurveTo(HRX+10,HY-4,HRX+8,HY+24,HRX+2,HY+32);g.bezierCurveTo(HRX+2,HY+16,HRX-2,HY,HRX-8,HY-6);g.closePath()},D(hr,.1));
 };

 // ---------- piernas y calzado
 const legW=B.lt,formal=o.legs==='tela'||top.s==='s',boots=top.s==='j'||o.legs==='cargo';
 const shoe=(x,y,dirx=0)=>{const sc=formal?'#1e1a1e':boots?'#2a2424':'#ece6da';
  if(side){paint(()=>{g.moveTo(x-5,y-7);g.lineTo(x+4,y-7);g.quadraticCurveTo(x+6,y-1,x+3,y+1);g.lineTo(x-11,y+1);g.quadraticCurveTo(x-12,y-4,x-5,y-7);g.closePath()},sc,{shade:false});line([[x-11,y],[x+3,y]],formal?'#000':boots?'#111':'#8a8478',2.2);if(!formal&&!boots)line([[x-6,y-5],[x-1,y-5]],'#3a3a44',1.2)}
  else{paint(()=>{g.ellipse(x+dirx,y-3,legW*.75+1.5,5.5,0,0,Math.PI*2)},sc,{shade:false});line([[x-legW*.75,y+.5],[x+legW*.75,y+.5]],formal?'#000':boots?'#111':'#8a8478',2);if(!formal&&!boots){line([[x-2.5,y-6],[x+2.5,y-6]],'#3a3a44',1.2);line([[x-2.5,y-4],[x+2.5,y-4]],'#3a3a44',1)}}};
 const pantsCol=(legStyle==='f'||legStyle==='F'||legStyle==='c')?null:lc;
 const legShape=(x1,y1,x2,y2,c,front=true)=>{const isP=c!==sk;const wid=legW+(o.legs==='cargo'?1.5:0)-(o.legs==='leggings'?1:0);
  paint(limbPath(x1,y1,x2,y2,wid*.62,wid*.5),c);
  if(isP){const mx=(x1+x2)/2,my=(y1+y2)/2;
   if(o.legs==='vaquero'){curve(x1-1,y1+4,mx-1,my,x2-1,y2-3,D(lc,.3),1);g.setLineDash([1.5,2]);curve(x1+2,y1+3,mx+3,my,x2+2,y2-3,'#d9a24a',.8);g.setLineDash([])}
   if(o.legs==='chandal')curve(x1+wid*.45,y1+1,mx+wid*.45,my,x2+wid*.35,y2-2,L(lc,.6),1.6);
   if(o.legs==='tela')curve(x1,y1+3,mx,my,x2,y2-3,D(lc,.35),.9);
   if(o.legs==='cargo'){paint(()=>{g.roundRect(mx+(front?1:0)-1,my-5,6,8,1.5)},D(lc,.15),{lw:1.2,shade:false});line([[mx-2,my+12],[mx+4,my+12]],D(lc,.35),1)}
   if(o.legs==='leggings')curve(x1+2,y1+2,mx+2,my,x2+1,y2-2,'rgba(255,255,255,.18)',1.2)}};
 const drawLegs=()=>{
  const lc2=legStyle==='p'||['g','l'].includes(legStyle)?lc:sk;
  if(!side){const lift=moving?[Math.max(0,sinp)*4,Math.max(0,-sinp)*4]:[0,0];
   for(const k of[0,1]){const sgn=k?1:-1,x1=sgn*(hw*.45),x2=sgn*(hw*.42),fy=FOOT-lift[k];
    legShape(x1,HP+2,x2,fy-6,lc2);
    if(legStyle==='c'){paint(limbPath(x1,HP+2,x1*.98,HP+20,legW*.68,legW*.6),lc)}
    shoe(x2,fy,0)}}
  else{const sw2=moving?sinp*.42:0,len=FOOT-HP-2;
   for(const k of[1,0]){const ang=(k?-1:1)*sw2,x2=-Math.sin(ang)*len,y2=HP+2+Math.cos(ang)*len-6,c=k?D(lc2==='skin'?sk:lc2,0):lc2;
    g.save();if(k)g.globalAlpha=1;legShape(0,HP+2,x2,y2,k?(lc2===sk?D(sk,.12):D(lc2,.15)):lc2,!k);
    if(legStyle==='c')paint(limbPath(0,HP+2,x2*.4,HP+18,legW*.68,legW*.6),k?D(lc,.15):lc);
    shoe(x2,y2+6,0);g.restore()}}};

 // ---------- falda y vestido (parte de abajo)
 const drawSkirt=()=>{if(legStyle!=='f'&&legStyle!=='F')return;const sc=dress?tc:lc,end=legStyle==='F'?-10:-32,fl=legStyle==='F'?10:7;
  paint(()=>{g.moveTo(-hw+1,HP-4);g.lineTo(hw-1,HP-4);g.quadraticCurveTo(hw+fl*.6,(HP+end)/2,hw+fl,end);g.quadraticCurveTo(0,end+4,-hw-fl,end);g.quadraticCurveTo(-hw-fl*.6,(HP+end)/2,-hw+1,HP-4);g.closePath()},sc);
  for(const x of[-hw*.5,0,hw*.5])curve(x,HP-2,x*1.2,(HP+end)/2,x*1.45,end+1,D(sc,.3),1);
  if(dress&&top.s==='d')for(const[x,y]of[[-8,-44],[6,-40],[-2,-36],[10,-46],[-12,-38]])ell(x,y,1.2,1.2,L(sc,.45),false)};

 // ---------- torso con la prenda de arriba
 const torsoPath=()=>{const hem=over?HP+5:top.s==='o'?HP:HP;g.moveTo(-6,SH-5);g.quadraticCurveTo(-sw+2,SH-4,-sw,SH+2);g.bezierCurveTo(-sw-1,SH+12,-ww-B.b*.4,WA-4,-ww-B.b,WA+4);g.quadraticCurveTo(-hw-B.b*.6,hem-6,-hw,hem);g.lineTo(hw,hem);g.quadraticCurveTo(hw+B.b*.6,hem-6,ww+B.b,WA+4);g.bezierCurveTo(ww+B.b*.4,WA-4,sw+1,SH+12,sw,SH+2);g.quadraticCurveTo(sw-2,SH-4,6,SH-5);g.closePath()};
 const sidePath=()=>{const w1=sw*.62,w2=hw*.7;g.moveTo(-w1+2,SH-4);g.quadraticCurveTo(-w1-1,SH+10,-w2-B.b*.6,WA+4);g.lineTo(-w2,HP+(over?5:0));g.lineTo(w2,HP+(over?5:0));g.lineTo(w2+B.b*.3,WA+4);g.quadraticCurveTo(w1+2,SH+8,w1-2,SH-4);g.closePath()};
 const drawTorso=()=>{const body=top.s==='k'?sk:tc;
  // abrigo largo por debajo de la cintura
  if(top.s==='o'){paint(()=>{g.moveTo(-hw-1,HP-8);g.lineTo(hw+1,HP-8);g.lineTo(hw+5,-26);g.lineTo(-hw-5,-26);g.closePath()},D(tc,.06));if(!side&&!back){line([[0,HP-8],[0,-26]],D(tc,.4),1.4);}}
  paint(side?sidePath:torsoPath,body);
  if(back||side){if(top.s==='h')paint(()=>{g.moveTo(-11,SH-4);g.quadraticCurveTo(0,SH+10,11,SH-4);g.quadraticCurveTo(0,SH-12,-11,SH-4)},D(tc,.15),{lw:1.6});return}
  const c2=D(tc,.35),light=L(tc,.35);
  switch(top.s){
   case't':curve(-6,SH-4,0,SH+3,6,SH-4,OL,1.8);paint(()=>{g.moveTo(-5,-74);g.lineTo(5,-74);g.lineTo(0,-66);g.closePath()},'#ffc21a',{lw:1,shade:false});line([[-hw+2,HP-2],[hw-2,HP-2]],c2,1);break;
   case'k':paint(()=>{g.moveTo(-ww+1,SH+6);g.lineTo(-5,SH+4);g.quadraticCurveTo(0,SH+9,5,SH+4);g.lineTo(ww-1,SH+6);g.lineTo(hw,HP);g.lineTo(-hw,HP);g.closePath()},tc);line([[-ww+3,SH+6],[-sw+6,SH-3]],tc,2.6);line([[ww-3,SH+6],[sw-6,SH-3]],tc,2.6);break;
   case'c':paint(()=>{g.moveTo(-7,SH-5);g.lineTo(0,SH+4);g.lineTo(-3,SH+6);g.lineTo(-9,SH-1);g.closePath()},light,{lw:1.4,shade:false});paint(()=>{g.moveTo(7,SH-5);g.lineTo(0,SH+4);g.lineTo(3,SH+6);g.lineTo(9,SH-1);g.closePath()},light,{lw:1.4,shade:false});line([[0,SH+4],[0,HP]],c2,1.1);for(const y of[-76,-68,-60])ell(1.5,y,.9,.9,OL,false);paint(()=>{g.roundRect(4,-78,6,6,1)},D(tc,.08),{lw:1,shade:false});break;
   case'p':{g.save();g.beginPath();torsoPath();g.clip();for(let x=-30;x<30;x+=6){g.fillStyle=D(tc,.25);g.fillRect(x,-100,2,60)}for(let y=-90;y<-40;y+=6){g.fillStyle=L(tc,.25);g.fillRect(-30,y,60,1.6)}g.restore();
    paint(()=>{g.moveTo(-6,SH-5);g.lineTo(6,SH-5);g.lineTo(3,HP);g.lineTo(-3,HP);g.closePath()},'#2a2e34',{lw:1.4});paint(()=>{g.moveTo(-8,SH-5);g.lineTo(-2,SH+3);g.lineTo(-10,SH);g.closePath()},tc,{lw:1.2,shade:false});paint(()=>{g.moveTo(8,SH-5);g.lineTo(2,SH+3);g.lineTo(10,SH);g.closePath()},tc,{lw:1.2,shade:false});paint(()=>{g.moveTo(-3,-78);g.lineTo(3,-78);g.lineTo(0,-73);g.closePath()},'#45a84a',{lw:.8,shade:false});break}
   case'h':paint(()=>{g.moveTo(-12,SH-5);g.quadraticCurveTo(0,SH+8,12,SH-5);g.quadraticCurveTo(0,SH-1,-12,SH-5)},D(tc,.2),{lw:1.6});line([[-3,SH+2],[-4,SH+14]],'#ece6da',1.3);line([[3,SH+2],[4,SH+14]],'#ece6da',1.3);ell(-4,SH+15,1,1,'#ece6da',false);ell(4,SH+15,1,1,'#ece6da',false);
    paint(()=>{g.moveTo(-10,-64);g.lineTo(10,-64);g.lineTo(13,-52);g.lineTo(-13,-52);g.closePath()},D(tc,.12),{lw:1.3,shade:false});line([[-hw+1,HP+2],[hw-1,HP+2]],c2,1.6);break;
   case'j':paint(()=>{g.moveTo(-6,SH-5);g.lineTo(6,SH-5);g.lineTo(4,HP);g.lineTo(-4,HP);g.closePath()},'#e4ded2',{lw:1.4});paint(()=>{g.moveTo(-7,SH-5);g.lineTo(-11,SH+12);g.lineTo(-4,SH+8);g.closePath()},D(tc,.2),{lw:1.3,shade:false});paint(()=>{g.moveTo(7,SH-5);g.lineTo(11,SH+12);g.lineTo(4,SH+8);g.closePath()},D(tc,.2),{lw:1.3,shade:false});
    for(const x of[-sw+4,sw-4])ell(x,SH+2,1.1,1.1,'#cfd6d8',false);line([[-6,-60],[-11,-58]],'#cfd6d8',1.2);curve(-ww+3,-78,-ww+5,-74,-ww+4,-70,'rgba(255,255,255,.35)',1.4);break;
   case's':paint(()=>{g.moveTo(-6,SH-5);g.lineTo(6,SH-5);g.lineTo(0,SH+16);g.closePath()},'#f0ede6',{lw:1.4});paint(()=>{g.moveTo(-7,SH-5);g.lineTo(-10,SH+14);g.lineTo(0,SH+18);g.lineTo(-2,SH+12);g.closePath()},D(tc,.25),{lw:1.3,shade:false});paint(()=>{g.moveTo(7,SH-5);g.lineTo(10,SH+14);g.lineTo(0,SH+18);g.lineTo(2,SH+12);g.closePath()},D(tc,.25),{lw:1.3,shade:false});
    for(const y of[-64,-57])ell(0,y,1.1,1.1,OL,false);paint(()=>{g.moveTo(sw-10,-78);g.lineTo(sw-5,-78);g.lineTo(sw-6,-75);g.lineTo(sw-9,-75);g.closePath()},'#f0ede6',{lw:.9,shade:false});line([[-hw+3,-60],[-hw+8,-60]],c2,1.2);break;
   case'x':paint(()=>{g.moveTo(-8,SH-8);g.lineTo(8,SH-8);g.lineTo(9,SH+1);g.lineTo(-9,SH+1);g.closePath()},D(tc,.1),{lw:1.4});line([[6,SH+1],[-6,HP]],'#9aa4ac',1.4);line([[-sw+3,SH+4],[hw-2,-58]],'#3a3f46',3);line([[sw-3,SH+4],[-hw+2,-58]],'#3a3f46',3);paint(()=>{g.roundRect(-3,-72,6,5,1)},'#9aa4ac',{lw:.9,shade:false});
    line([[-ww+2,-70],[-ww+2,-56]],'#2de2e6',1.4);line([[ww-2,-82],[ww-2,-74]],'#2de2e6',1.4);g.save();g.shadowColor='#2de2e6';g.shadowBlur=6;line([[-ww+2,-70],[-ww+2,-56]],'#2de2e6',.8);g.restore();break;
   case'o':paint(()=>{g.moveTo(-8,SH-6);g.lineTo(-13,SH+10);g.lineTo(-3,SH+6);g.closePath()},D(tc,.22),{lw:1.3,shade:false});paint(()=>{g.moveTo(8,SH-6);g.lineTo(13,SH+10);g.lineTo(3,SH+6);g.closePath()},D(tc,.22),{lw:1.3,shade:false});for(const y of[-72,-62])for(const x of[-4,4])ell(x,y,1.2,1.2,'#1e1a1e',false);paint(()=>{g.rect(-ww-B.b,-58,(ww+B.b)*2,4)},D(tc,.3),{lw:1.2,shade:false});ell(0,-56,2,2,'#c9a24a');break;
   case'w':paint(()=>{g.moveTo(-6,SH-5);g.lineTo(0,SH+2);g.lineTo(6,SH-5);g.closePath()},'#f0ede6',{lw:1.2,shade:false});for(let y=-80;y<HP-4;y+=4)line([[-ww+3,y],[ww-3,y]],D(tc,.12),.8);line([[-hw+1,HP-2],[hw-1,HP-2]],D(tc,.35),2.4);break;
   case'd':curve(-6,SH-4,0,SH+5,6,SH-4,OL,1.8);paint(()=>{g.rect(-ww-B.b,HP-8,(ww+B.b)*2,3.5)},'#1e1a1e',{lw:1,shade:false});ell(0,HP-6.2,2,2,'#c9a24a',false);break;
   case'L':curve(-7,SH-4,0,SH+7,7,SH-4,OL,1.8);curve(-ww+4,-72,0,-68,ww-4,-72,D(tc,.25),1);break}
  if(top.s!=='k'&&!dress)for(const k of[-1,1])curve(k*(ww-2),-80,k*(ww-5),-74,k*(ww-3),-70,'rgba(24,10,34,.25)',1.2)};

 // ---------- complementos del cuello
 const drawNeck=()=>{if(back||!nk.s)return;
  if(side){if(nk.s==='tie')line([[-sw*.55,SH],[-sw*.55-1,-66]],nc,3);if(nk.s==='muffler')paint(()=>{g.roundRect(-10,SH-8,20,8,3)},nc);if(nk.s==='chain')curve(-8,SH-3,-6,SH+8,4,SH-3,'#e0b84a',1.4);return}
  if(nk.s==='tie'){paint(()=>{g.moveTo(-2.5,SH-3);g.lineTo(2.5,SH-3);g.lineTo(1.8,SH+1);g.lineTo(-1.8,SH+1);g.closePath()},D(nc,.15),{lw:1.2,shade:false});paint(()=>{g.moveTo(-1.8,SH+1);g.lineTo(1.8,SH+1);g.lineTo(3.4,-64);g.lineTo(0,-60);g.lineTo(-3.4,-64);g.closePath()},nc,{lw:1.2});line([[-1,SH+6],[1.5,SH+8]],L(nc,.35),.9)}
  if(nk.s==='bow'){paint(()=>{g.moveTo(0,SH-1);g.lineTo(-7,SH-5);g.lineTo(-7,SH+3);g.closePath();g.moveTo(0,SH-1);g.lineTo(7,SH-5);g.lineTo(7,SH+3);g.closePath()},nc,{lw:1.2});ell(0,SH-1,1.8,1.8,D(nc,.2),true,1)}
  if(nk.s==='scarf')paint(()=>{g.moveTo(-8,SH-4);g.quadraticCurveTo(0,SH+2,8,SH-4);g.lineTo(0,SH+12);g.closePath()},nc,{lw:1.3});
  if(nk.s==='muffler'){paint(()=>{g.moveTo(-11,SH-7);g.quadraticCurveTo(0,SH+2,11,SH-7);g.lineTo(11,SH-1);g.quadraticCurveTo(0,SH+7,-11,SH-1);g.closePath()},nc);paint(()=>{g.roundRect(4,SH,7,18,2)},D(nc,.08),{lw:1.3});for(const x of[5,7,9])line([[x,SH+18],[x,SH+21]],nc,1.2)}
  if(nk.s==='chain'){g.setLineDash([2,1.4]);curve(-7,SH-4,0,SH+12,7,SH-4,'#e0b84a',1.8);g.setLineDash([]);ell(0,SH+8,2.2,2.6,'#e0b84a',true,1)}};

 // ---------- brazos
 const arm=(k,behind)=>{const hand=o.hands;const sgn=k?1:-1;let x1,y1,x2,y2;
  if(!side){x1=sgn*(sw-3);y1=SH+3;const swing=moving?(k?sinp:-sinp)*4:0;x2=sgn*(sw+2.5+B.b*.3);y2=-50+swing;if(hand){x2=sgn*(sw+6);y2=SH-22}}
  else{const ang=(moving?(k?-sinp:sinp)*.55:0);x1=0;y1=SH+3;x2=Math.sin(ang)*34;y2=y1+Math.cos(ang)*34;if(hand){x2=-8;y2=SH-24}}
  const sl=LONG.has(top.s),aw=B.at*.6,c=top.s==='k'?sk:(sl||top.s==='t'||top.s==='d'||top.s==='L')?tc:sk,shade2=behind?.18:0;
  const fill=x=>shade2?D(x===sk?sk:x,shade2):x;
  if(sl){paint(limbPath(x1,y1,x2,y2,aw+1,aw*.9),fill(tc));const cx=x1+(x2-x1)*.86,cy=y1+(y2-y1)*.86;line([[cx-aw,cy],[cx+aw,cy]],D(tc,.35),1.3)}
  else if(c===tc){const mx=x1+(x2-x1)*.4,my=y1+(y2-y1)*.4;paint(limbPath(x1,y1,x2,y2,aw*.85,aw*.75),fill(sk));paint(limbPath(x1,y1,mx,my,aw+1.2,aw+.8),fill(tc))}
  else paint(limbPath(x1,y1,x2,y2,aw*.85,aw*.75),fill(sk));
  ell(x2,y2+2,aw*.85+.6,aw*.85+.9,fill(sk),true,1.8)};

 // ---------- cabeza
 const headPath=()=>{if(side){g.moveTo(HRX-1,HY);g.bezierCurveTo(HRX,HY-26,-HRX+2,HY-28,-HRX+1,HY-4);g.quadraticCurveTo(-HRX-2,HY+3,-HRX+1,HY+5);g.bezierCurveTo(-HRX+2,HY+14,-6,HY+21,2,HY+21);g.bezierCurveTo(10,HY+20,HRX,HY+10,HRX-1,HY);g.closePath()}
  else{g.moveTo(-HRX,HY);g.bezierCurveTo(-HRX,HY-28,HRX,HY-28,HRX,HY);g.bezierCurveTo(HRX,HY+12,9+B.b*.3,HY+21,0,HY+21);g.bezierCurveTo(-9-B.b*.3,HY+21,-HRX,HY+12,-HRX,HY);g.closePath()}};
 const drawHead=()=>{
  if(!side&&!back&&!masked&&!['largo','media','afro'].includes(st))for(const k of[-1,1])paint(()=>{g.ellipse(k*HRX,HY+3,3.6,5.5,0,0,Math.PI*2)},sk,{lw:1.8,shade:false});
  if(side&&!masked)paint(()=>{g.ellipse(4,HY+3,3.6,5.5,0,0,Math.PI*2)},sk,{lw:1.8,shade:false});
  paint(headPath,masked?'#2c2a32':sk,{sx0:-HRX,sx1:HRX});
  if(!masked&&!back){g.save();g.beginPath();headPath();g.clip();g.fillStyle='rgba(24,10,34,.14)';g.beginPath();g.ellipse(side?-2:0,HY-14,HRX+2,9,0,0,Math.PI*2);g.fill();g.restore()}};

 // ---------- cara
 const drawFace=()=>{if(back)return;
  const eye=(x,y,flip)=>{g.save();g.translate(x,y);if(flip)g.scale(-1,1);
   g.beginPath();g.moveTo(-4.6,.2);g.quadraticCurveTo(-.5,-4.6,4.4,-.6);g.quadraticCurveTo(1,3.6,-4.6,.2);g.fillStyle='#fbf8f2';g.fill();
   const ig=g.createRadialGradient(0,-.6,.4,0,0,3.4);ig.addColorStop(0,L(ey,.25));ig.addColorStop(1,D(ey,.35));g.beginPath();g.arc(.2,-.2,3.1,0,Math.PI*2);g.fillStyle=ig;g.fill();
   g.beginPath();g.arc(.2,-.2,1.4,0,Math.PI*2);g.fillStyle='#120c10';g.fill();g.beginPath();g.arc(-1,-1.4,1,0,Math.PI*2);g.fillStyle='#fff';g.fill();
   g.beginPath();g.moveTo(-4.9,.4);g.quadraticCurveTo(-.5,-5.1,4.8,-.6);g.strokeStyle=OL;g.lineWidth=1.9;g.stroke();
   if(sx==='m'||mk==='ojos'||mk==='todo'){g.beginPath();g.moveTo(4.4,-.9);g.lineTo(6.3,-2.4);g.moveTo(3.4,-2.2);g.lineTo(4.8,-3.9);g.lineWidth=1.2;g.stroke()}
   if(mk==='ojos'||mk==='todo'){g.beginPath();g.moveTo(-4.6,.4);g.quadraticCurveTo(-.5,-5,4.8,-.6);g.lineWidth=2.6;g.stroke()}
   g.restore()};
  if(masked){g.save();g.beginPath();headPath();g.clip();g.fillStyle=sk;g.beginPath();g.roundRect(side?-HRX:-14,HY-8,side?18:28,9,4);g.fill();g.restore();
   if(side)eye(-11,HY-3,false);else{eye(-7.5,HY-3,false);eye(7.5,HY-3,true)}
   line([[side?-HRX:-14,HY-8.5],[side?-2:14,HY-8.5]],'#ffc21a',1.6);return}
  const bw=sx==='m'?1.4:2.1,bc=D(hr,.25);
  if(side){eye(-11,HY-3,false);curve(-15,HY-10,-11,HY-12.5,-7,HY-10.5,bc,bw);curve(-HRX+1,HY+2,-HRX-1.8,HY+5,-HRX+1.2,HY+6,OL,1.3);curve(-15,HY+12,-12.5,HY+13.2,-10,HY+12,mk==='labios'||mk==='todo'?'#c4343c':D(sk,.55),1.6)}
  else{eye(-7.5,HY-3,false);eye(7.5,HY-3,true);
   curve(-11.5,HY-10,-7.5,HY-12.8,-3.4,HY-10.6,bc,bw);curve(11.5,HY-10,7.5,HY-12.8,3.4,HY-10.6,bc,bw);
   curve(.6,HY+2,1.8,HY+5,-.6,HY+5.6,D(sk,.4),1.2);
   const lips=mk==='labios'||mk==='todo';curve(-3.6,HY+10.4,0,HY+12.2,3.6,HY+10,lips?'#c4343c':D(sk,.6),lips?2.4:1.6);
   if(mk==='colorete'||mk==='todo'||sx==='m'){g.fillStyle='rgba(238,120,140,.35)';g.beginPath();g.ellipse(-11,HY+5,3.4,2,0,0,Math.PI*2);g.ellipse(11,HY+5,3.4,2,0,0,Math.PI*2);g.fill()}
   if(String(o.freckles)==='true'){g.fillStyle=D(sk,.4);for(const[x,y]of[[-12,4],[-10,6],[-13,7],[12,4],[10,6],[13,7],[-1,1]]){g.beginPath();g.arc(x,HY+y,.7,0,Math.PI*2);g.fill()}}}
  const fh=o.facial;
  if(fh==='sombra'){g.save();g.beginPath();headPath();g.clip();g.fillStyle=D(hr,.1);g.globalAlpha=.28;g.beginPath();g.ellipse(side?-6:0,HY+15,side?15:17,10,0,0,Math.PI*2);g.fill();g.restore()}
  if(fh==='bigote'||fh==='barba')paint(()=>{if(side){g.moveTo(-17,HY+8.5);g.quadraticCurveTo(-12,HY+6.5,-8,HY+9.5);g.quadraticCurveTo(-12,HY+10.5,-17,HY+8.5)}else{g.moveTo(-6,HY+9);g.quadraticCurveTo(0,HY+5.5,6,HY+9);g.quadraticCurveTo(0,HY+10.5,-6,HY+9)}},hr,{lw:1.3,shade:false});
  if(fh==='perilla')paint(()=>{if(side)g.ellipse(-10,HY+18,3,3.5,0,0,Math.PI*2);else g.ellipse(0,HY+18.5,3.2,3.4,0,0,Math.PI*2)},hr,{lw:1.3,shade:false});
  if(fh==='barba'){g.save();g.beginPath();headPath();g.clip();paint(()=>{if(side){g.moveTo(2,HY);g.lineTo(-HRX-3,HY+8);g.lineTo(-HRX,HY+24);g.lineTo(6,HY+24);g.closePath()}else{g.moveTo(-HRX-2,HY-2);g.bezierCurveTo(-HRX+4,HY+14,-5,HY+12,0,HY+13);g.bezierCurveTo(5,HY+12,HRX-4,HY+14,HRX+2,HY-2);g.lineTo(HRX+2,HY+26);g.lineTo(-HRX-2,HY+26);g.closePath()}},hr,{lw:1.4});g.restore();if(!side)curve(-3,HY+11,0,HY+12.3,3,HY+11,D(sk,.55),1.4)}
  const gl=o.glasses;
  if(gl&&gl!=='no'){const fc='#221c24';
   if(side){if(gl==='visor'){g.save();g.shadowColor='#2de2e6';g.shadowBlur=8;paint(()=>{g.roundRect(-HRX-1,HY-7,16,6,3)},'rgba(45,226,230,.85)',{lw:1.4,shade:false});g.restore()}
    else{paint(()=>{if(gl==='redondas')g.ellipse(-11,HY-3,5,4.6,0,0,Math.PI*2);else g.roundRect(-16,HY-7,10,8,1.5)},gl==='sol'?'#16141a':'rgba(200,230,250,.18)',{lw:1.6,shade:false});line([[-6,HY-4],[6,HY-5]],fc,1.4)}}
   else if(gl==='visor'){g.save();g.shadowColor='#2de2e6';g.shadowBlur=10;paint(()=>{g.roundRect(-HRX+1,HY-8,HRX*2-2,8,4)},'rgba(45,226,230,.85)',{lw:1.5,shade:false});g.restore();line([[-HRX+4,HY-5],[HRX-8,HY-5]],'rgba(255,255,255,.7)',1)}
   else{for(const k of[-1,1])paint(()=>{if(gl==='redondas')g.ellipse(k*7.5,HY-3,5.6,5,0,0,Math.PI*2);else g.roundRect(k*7.5-6,HY-7.6,12,9,1.8)},gl==='sol'?'#16141a':'rgba(200,230,250,.16)',{lw:1.7,shade:false});
    line([[-2,HY-4],[2,HY-4]],fc,1.6);line([[-13.5,HY-4],[-HRX,HY-5]],fc,1.4);line([[13.5,HY-4],[HRX,HY-5]],fc,1.4);if(gl==='sol')for(const k of[-1,1])line([[k*7.5-3,HY-5],[k*7.5-1,HY-6.5]],'rgba(255,255,255,.55)',1.2)}}};

 // ---------- pelo delantero
 const strands=(xs,y1,y2,c)=>{for(const x of xs)curve(x,y1,x+1.5,(y1+y2)/2,x-.5,y2,c,1.1)};
 const drawHair=()=>{if(masked)return;const h2=D(hr,.28),hl=L(hr,.35),capped=['cap','rev','beanie','pom','fedora'].includes(hat.s);
  if(capped&&(st==='cresta'||st==='despeinado'||st==='mono'||st==='rizado'||st==='afro')){const st0=st;if(st0==='cresta'){g.save();g.beginPath();headPath();g.clip();g.fillStyle=hr;g.globalAlpha=.5;g.beginPath();g.ellipse(0,HY-18,HRX+3,13,0,0,Math.PI*2);g.fill();g.restore();return}}
  const capFront=(fringeY,jag)=>paint(()=>{g.moveTo(-HRX-1.5,HY+2);g.bezierCurveTo(-HRX-4,HY-26,-8,HY-33,0,HY-32);g.bezierCurveTo(9,HY-33,HRX+4,HY-26,HRX+1.5,HY+2);
    if(jag){g.lineTo(HRX-1,HY-6);g.lineTo(HRX-5,HY-10);for(let i=0;i<5;i++){const x=HRX-6-i*(HRX*2-12)/4.5;g.lineTo(x-2,fringeY+(i%2?3:0));g.lineTo(x-5,fringeY-5)}g.lineTo(-HRX+5,HY-10);g.lineTo(-HRX+1,HY-6)}
    else{g.lineTo(HRX-2,fringeY);g.quadraticCurveTo(0,fringeY+3,-HRX+2,fringeY)}g.closePath()},hr,{sx0:-HRX,sx1:HRX});
  const capSide=(fringeX)=>paint(()=>{g.moveTo(HRX+1,HY+6);g.bezierCurveTo(HRX+4,HY-24,-6,HY-34,-HRX-2,HY-12);g.lineTo(fringeX,HY-8);g.quadraticCurveTo(-6,HY-14,0,HY-10);g.lineTo(6,HY+2);g.lineTo(8,HY+8);g.closePath()},hr,{sx0:-HRX,sx1:HRX});
  const capBack=(toY)=>paint(()=>{g.moveTo(-HRX-1.5,HY+toY);g.bezierCurveTo(-HRX-4,HY-26,-8,HY-33,0,HY-32);g.bezierCurveTo(9,HY-33,HRX+4,HY-26,HRX+1.5,HY+toY);g.quadraticCurveTo(0,HY+toY+5,-HRX-1.5,HY+toY);g.closePath()},hr,{sx0:-HRX,sx1:HRX});
  const shine=()=>{curve(side?-8:-10,HY-24,side?0:-3,HY-29,side?7:4,HY-27,hl,2.2)};
  if(st==='calvo'){g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(side?-2:-5,HY-20,5,2.5,-.4,0,Math.PI*2);g.fill();return}
  if(st==='rapado'||st==='cresta'){g.save();g.beginPath();headPath();g.clip();g.fillStyle=hr;g.globalAlpha=.5;g.beginPath();g.ellipse(0,HY-18,HRX+3,back?24:13,0,0,Math.PI*2);g.fill();g.restore();
   if(st==='cresta')paint(()=>{const x0=side?-2:0;g.moveTo(x0-4,HY-20);for(let i=0;i<5;i++){g.lineTo(x0-6+i*3,HY-40-((i%2)?2:8));g.lineTo(x0-4+i*3,HY-26)}g.lineTo(x0+8,HY-22);g.closePath()},hr);return}
  if(back){capBack(st==='corto'||st==='despeinado'||st==='rizado'?6:12);strands([-10,-4,3,9],HY-26,HY+4,h2);shine();
   if(st==='largo')paint(()=>{g.moveTo(-HRX,HY+6);g.bezierCurveTo(-HRX-6,HY+30,-14,HY+52,0,HY+54);g.bezierCurveTo(14,HY+52,HRX+6,HY+30,HRX,HY+6);g.closePath()},hr);
   if(st==='media')paint(()=>{g.moveTo(-HRX,HY+6);g.quadraticCurveTo(-HRX-3,HY+26,0,HY+28);g.quadraticCurveTo(HRX+3,HY+26,HRX,HY+6);g.closePath()},hr);
   if(st==='coleta'){paint(()=>{g.moveTo(-4,HY-4);g.bezierCurveTo(-8,HY+16,-6,HY+30,0,HY+40);g.bezierCurveTo(6,HY+30,8,HY+16,4,HY-4);g.closePath()},hr);paint(()=>{g.roundRect(-4,HY-6,8,4,2)},'#c4343c',{lw:1.2,shade:false})}
   if(st==='trenzas')for(const k of[-1,1])for(let i=0;i<6;i++)ell(k*8,HY+10+i*6,3.6,3.6,i%2?hr:h2,true,1.4);
   if(st==='mono'){ell(0,HY-30,9,8,hr);curve(-5,HY-32,0,HY-36,5,HY-32,hl,1.6)}
   if(st==='afro')for(let i=0;i<8;i++)ell(Math.cos(i)*22,HY-6+Math.sin(i*1.7)*20,5,5,hr,false);
   return}
  if(side){capSide(st==='flequillo'?-HRX-1:-HRX+3);strands([-6,0,6,12],HY-28,HY-2,h2);shine();
   if(st==='despeinado')paint(()=>{for(let i=0;i<4;i++){g.moveTo(-8+i*6,HY-28);g.lineTo(-6+i*6,HY-38);g.lineTo(-2+i*6,HY-28)}},hr,{lw:1.6});
   if(st==='largo')paint(()=>{g.moveTo(2,HY-8);g.bezierCurveTo(HRX+8,HY+10,HRX+4,HY+40,HRX-2,HY+50);g.lineTo(6,HY+48);g.bezierCurveTo(10,HY+30,4,HY+12,2,HY-8);g.closePath()},hr);
   if(st==='media')paint(()=>{g.moveTo(2,HY-8);g.quadraticCurveTo(HRX+6,HY+10,HRX,HY+24);g.lineTo(6,HY+22);g.quadraticCurveTo(6,HY+8,2,HY-8);g.closePath()},hr);
   if(st==='coleta')paint(()=>{g.moveTo(HRX-2,HY-14);g.bezierCurveTo(HRX+16,HY-10,HRX+14,HY+22,HRX+6,HY+32);g.bezierCurveTo(HRX+6,HY+14,HRX,HY-2,HRX-6,HY-6);g.closePath()},hr);
   if(st==='mono')ell(8,HY-28,8,7.5,hr);
   if(st==='trenzas')for(let i=0;i<6;i++)ell(10,HY+6+i*6,3.4,3.4,i%2?hr:h2,true,1.3);
   if(st==='afro')for(let i=0;i<5;i++)ell(-14+i*6,HY-26-(i%2)*3,5,5,hr,false);
   if(st==='rizado')for(let i=0;i<5;i++)ell(-16+i*7,HY-24-(i%2)*2,4.6,4.6,hr,true,1.2);
   return}
  // de frente
  if(st==='corto'){capFront(HY-12,true);strands([-9,-2,6],HY-28,HY-14,h2);shine()}
  if(st==='despeinado'){if(!capped)paint(()=>{for(let i=0;i<5;i++){g.moveTo(-14+i*7,HY-26);g.lineTo(-13+i*7+(i%2?3:-3),HY-40);g.lineTo(-8+i*7,HY-26)}},hr,{lw:1.6});capFront(HY-10,true);strands([-11,-4,4,11],HY-30,HY-12,h2);shine()}
  if(st==='flequillo'){capFront(HY-7,false);for(const k of[-1,1])paint(()=>{g.moveTo(k*HRX,HY-6);g.quadraticCurveTo(k*(HRX+3),HY+8,k*(HRX-1),HY+14);g.lineTo(k*(HRX-4),HY+6);g.lineTo(k*(HRX-3),HY-6);g.closePath()},hr,{lw:1.6});strands([-12,-6,0,6,12],HY-14,HY-7,h2);shine()}
  if(st==='rizado'){for(let i=0;i<9;i++){const a=Math.PI*(1.05+i*.1);ell(Math.cos(a)*(HRX+1),HY-8+Math.sin(a)*(HRX+6),6,6,i%2?hr:D(hr,.1),true,1.6)}for(const x of[-10,-3,4,11])ell(x,HY-14,4.5,4.5,hr,true,1.4);shine()}
  if(st==='afro'){for(const x of[-14,-7,0,7,14])ell(x,HY-15-(Math.abs(x)<8?2:0),5.5,5.5,hr,true,1.4);shine()}
  if(st==='media'){capFront(HY-8,false);paint(()=>{g.moveTo(-HRX+1,HY-14);g.quadraticCurveTo(-2,HY-26,HRX-2,HY-14);g.lineTo(HRX-1,HY-7);g.quadraticCurveTo(2,HY-18,-HRX+2,HY-6);g.closePath()},D(hr,.06),{lw:1.5});for(const k of[-1,1])paint(()=>{g.moveTo(k*HRX,HY-8);g.quadraticCurveTo(k*(HRX+4),HY+12,k*(HRX+1),HY+24);g.lineTo(k*(HRX-4),HY+10);g.closePath()},hr,{lw:1.6});shine()}
  if(st==='largo'){capFront(HY-9,false);paint(()=>{g.moveTo(-HRX+1,HY-12);g.quadraticCurveTo(4,HY-28,HRX-1,HY-12);g.lineTo(HRX-2,HY-6);g.quadraticCurveTo(6,HY-16,-HRX+2,HY-6);g.closePath()},D(hr,.06),{lw:1.5});
   for(const k of[-1,1])paint(()=>{g.moveTo(k*(HRX-2),HY-8);g.bezierCurveTo(k*(HRX+6),HY+14,k*(HRX+4),HY+34,k*(HRX-4),HY+46);g.lineTo(k*(HRX-9),HY+30);g.quadraticCurveTo(k*(HRX-4),HY+10,k*(HRX-5),HY-4);g.closePath()},hr,{lw:1.6});strands([-HRX-1,HRX+1],HY+4,HY+36,h2);shine()}
  if(st==='coleta'||st==='trenzas'||st==='mono'){capFront(HY-11,false);curve(-2,HY-31,0,HY-22,2,HY-12,h2,1.3);strands([-11,-6,6,11],HY-28,HY-12,h2);shine();
   if(st==='mono'&&!capped){ell(0,HY-34,8.5,7.5,hr);curve(-5,HY-36,0,HY-40,5,HY-36,L(hr,.35),1.6)}
   if(st==='trenzas')for(const k of[-1,1]){for(let i=0;i<7;i++)ell(k*(HRX-1),HY+4+i*5.6,3.6,3.4,i%2?hr:D(hr,.18),true,1.3);paint(()=>{g.roundRect(k*(HRX-1)-3,HY+42,6,3,1.5)},'#c4343c',{lw:1,shade:false})}}};

 // ---------- gorros
 const drawHat=()=>{if(!hat.s||masked)return;const hd=D(hc,.3),hl=L(hc,.3);
  const dome=(y2)=>paint(()=>{g.moveTo(-HRX-2,HY+y2);g.bezierCurveTo(-HRX-3,HY-30,HRX+3,HY-30,HRX+2,HY+y2);g.quadraticCurveTo(0,HY+y2+3,-HRX-2,HY+y2);g.closePath()},hc,{sx0:-HRX,sx1:HRX});
  if(hat.s==='cap'||hat.s==='rev'){dome(-12);curve(-4,HY-31,0,HY-20,4,HY-31,hd,1.2);ell(0,HY-30,2,1.4,hd,false);
   const fwd=(hat.s==='cap')!==back;
   if(side){paint(()=>{if(hat.s==='cap'){g.moveTo(-HRX+2,HY-13);g.quadraticCurveTo(-HRX-14,HY-14,-HRX-15,HY-10);g.quadraticCurveTo(-HRX-4,HY-8,-HRX+4,HY-10)}else{g.moveTo(HRX-2,HY-13);g.quadraticCurveTo(HRX+14,HY-14,HRX+15,HY-10);g.quadraticCurveTo(HRX+4,HY-8,HRX-4,HY-10)}g.closePath()},hd,{lw:1.6,shade:false})}
   else if(fwd)paint(()=>{g.moveTo(-HRX+1,HY-13);g.quadraticCurveTo(0,HY-18,HRX-1,HY-13);g.quadraticCurveTo(HRX+2,HY-6,HRX-4,HY-5);g.quadraticCurveTo(0,HY-9,-HRX+4,HY-5);g.quadraticCurveTo(-HRX-2,HY-6,-HRX+1,HY-13);g.closePath()},hd,{lw:1.6,shade:false});
   else paint(()=>{g.roundRect(-5,HY-17,10,5,2)},D(hc,.5),{lw:1.2,shade:false});
   if(!back&&!side&&hat.s==='cap')paint(()=>{g.moveTo(-4,HY-24);g.lineTo(4,HY-24);g.lineTo(0,HY-18);g.closePath()},'#ffc21a',{lw:.9,shade:false})}
  if(hat.s==='beanie'||hat.s==='pom'){dome(-8);paint(()=>{g.moveTo(-HRX-3,HY-16);g.quadraticCurveTo(0,HY-21,HRX+3,HY-16);g.lineTo(HRX+3,HY-7);g.quadraticCurveTo(0,HY-11,-HRX-3,HY-7);g.closePath()},hl,{lw:1.6,shade:false});for(let x=-HRX;x<=HRX;x+=4)line([[x,HY-16.5],[x,HY-8.5]],D(hc,.12),1);if(hat.s==='pom'){ell(0,HY-34,6,6,'#f0ece4');ell(-1.5,HY-35.5,2,2,'#fff',false)}}
  if(hat.s==='beret')paint(()=>{g.ellipse(side?-2:-2,HY-24,HRX+6,8,-.12,0,Math.PI*2)},hc);
  if(hat.s==='fedora'){paint(()=>{g.ellipse(0,HY-17,HRX+12,5,0,0,Math.PI*2)},hd,{shade:false});paint(()=>{g.moveTo(-HRX+3,HY-17);g.bezierCurveTo(-HRX+2,HY-38,HRX-2,HY-38,HRX-3,HY-17);g.closePath()},hc);paint(()=>{g.rect(-HRX+3,HY-23,HRX*2-6,5)},'#1e1a1e',{lw:1.2,shade:false})}
  if(hat.s==='phones'){g.lineWidth=4;g.strokeStyle=OL;g.beginPath();side?g.arc(4,HY-6,HRX-1,Math.PI*1.1,Math.PI*1.9):g.arc(0,HY-4,HRX+2,Math.PI*1.08,Math.PI*1.92);g.stroke();g.lineWidth=2.4;g.strokeStyle=hc;g.stroke();
   const cups=side?[[4,HY+2]]:back?[[-HRX-1,HY+1],[HRX+1,HY+1]]:[[-HRX-1,HY+1],[HRX+1,HY+1]];for(const[x,y]of cups){paint(()=>{g.roundRect(x-4,y-7,8,13,3)},hc,{lw:1.8,shade:false});g.save();g.shadowColor='#ff3d8b';g.shadowBlur=6;line([[x-1.5,y-4],[x-1.5,y+3]],'#ff3d8b',1.4);g.restore()}}};

 // ---------- cabeza ampliada: proporción semichibi
 const HS=1.24,head=fn=>{g.save();g.translate(0,HY+20);g.scale(HS,HS);g.translate(0,-(HY+20));fn();g.restore()};
 const neckSkin=()=>paint(()=>{g.rect(-5.5,SH-12,11,12)},D(sk,.12),{lw:2,shade:false});
 // ---------- orden de dibujo
 const H=()=>{drawHead();drawFace();drawHair();drawHat()};
 if(side){drawBagBack();head(hairBack);arm(1,true);drawLegs();drawSkirt();neckSkin();drawTorso();drawNeck();drawBagFront();arm(0,false);head(H)}
 else if(back){head(hairBack);drawLegs();drawSkirt();arm(0,false);arm(1,false);neckSkin();drawTorso();head(()=>{drawHead();drawHair();drawHat()});drawBagFront()}
 else{drawBagBack();head(hairBack);drawLegs();drawSkirt();neckSkin();drawTorso();drawNeck();drawBagFront();arm(0,false);arm(1,false);head(H)}
 g.restore()}

const dirOf=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)*1.05?(c>0?3:2):(s>0?0:1)};
/* imagen fija para listas y tiendas */
const snapCache=new Map();
function snapshot(o,{w=220,h=260,dir=0,bg=true,scale=1.5,cy=0}={}){const key=JSON.stringify([o,w,h,dir,bg,scale,cy]);let u=snapCache.get(key);if(u)return u;
 const c=document.createElement('canvas'),r=2;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);
 if(bg){const gr=g.createRadialGradient(w/2,h*.42,10,w/2,h*.5,h*.75);gr.addColorStop(0,'#5a4636');gr.addColorStop(1,'#1e1714');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,h*.78,w,h*.22);
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(w/2,h*.88+cy,26*scale/1.5,7*scale/1.5,0,0,Math.PI*2);g.fill()}
 g.translate(w/2,h*.88+cy);g.scale(scale,scale);draw(g,o,dir,0,false);
 u=c.toDataURL();if(snapCache.size>300)snapCache.clear();snapCache.set(key,u);return u}
/* miniatura de una prenda sobre un maniquí neutro, encuadrada en su zona */
function itemThumb(slot,k,color){const base={sex:'x',build:'normal',skin:'#b9b2a8',hair:'#b9b2a8',style:'calvo',eyes:'#b9b2a8',top:'tirantes',topC:'#b9b2a8',legs:'corto',legsC:'#a9a298',hat:'none',neck:'nada',bag:'sinbolsa',facial:'no',glasses:'no'};
 const o={...base,[slot]:k,[slot+'C']:color};if(slot==='bag')o.bag=k;
 const view={top:{cy:89,scale:1.9,dir:0},legs:{cy:-3,scale:1.55,dir:0},hat:{cy:231,scale:2.2,dir:0},neck:{cy:151,scale:2.4,dir:0},bag:{cy:91,scale:1.9,dir:1}}[slot];
 return snapshot(o,{w:120,h:120,dir:view.dir,scale:view.scale,cy:view.cy,bg:false})}
window.CHARA={draw,dirOf,snapshot,itemThumb};
})();
