/* BRECHA · personajes con el estilo nuevo (prueba).
   Capas dibujadas a mano (referencia de Gemini) que se tiñen en tiempo real:
   piel, ropa interior, pantalón, parte de arriba, cara (vectorial) y pelo.
   8 direcciones: frente, diagonal, lado (y sus reflejos) y espalda. */
(()=>{const D=window.CH2D;if(!D){window.CHARA2={ok:()=>false};return}
const IM={};let loaded=0,total=0;
for(const[k,u]of Object.entries(D.img)){total++;const im=new Image();im.onload=()=>{loaded++};im.src=u;IM[k]=im}
const ok=()=>loaded===total;
const hx=h=>{h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const DK=[34,22,26],HL=[255,248,235];
/* tinte: el gris 200 pasa a ser el color elegido; lo oscuro va hacia el contorno y lo claro hacia un brillo cálido */
const TC=new Map();
function tinted(key,col,lv){const id=key+'|'+col+'|'+lv;let c=TC.get(id);if(c)return c;const im=IM[key];if(!im||!im.complete||!im.width)return null;
 if(lv>0){const src=tinted(key,col,lv-1);if(!src)return null;c=document.createElement('canvas');c.width=Math.max(1,Math.round(src.width/2));c.height=Math.max(1,Math.round(src.height/2));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);TC.set(id,c);return c}
 c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
 if(col){const d=x.getImageData(0,0,c.width,c.height),p=d.data,C=hx(col);
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const L=p[i];
   if(L<=200){const t=L/200;p[i]=DK[0]+(C[0]-DK[0])*t;p[i+1]=DK[1]+(C[1]-DK[1])*t;p[i+2]=DK[2]+(C[2]-DK[2])*t}
   else{const t=Math.min(1,(L-200)/55)*.55;p[i]=C[0]+(HL[0]-C[0])*t;p[i+1]=C[1]+(HL[1]-C[1])*t;p[i+2]=C[2]+(HL[2]-C[2])*t}}
  x.putImageData(d,0,0)}
 TC.set(id,c);if(TC.size>900)TC.delete(TC.keys().next().value);return c}
const U=150/D.h; // unidades del juego por píxel del sprite (misma altura que el personaje antiguo)
/* dirección de 8 sectores a partir del ángulo de movimiento (0 = derecha, +90° = abajo) */
function viewOf(a){let g=a*180/Math.PI;g=((g+180)%360+360)%360-180;
 if(g>=67.5&&g<=112.5)return[0,false];if(g>22.5&&g<67.5)return[1,false];if(g>112.5&&g<157.5)return[1,true];
 if(g>=-22.5&&g<=22.5)return[2,false];if(g>=157.5||g<=-157.5)return[2,true];return[3,g<-90]}
const dirAng=d=>[Math.PI/2,-Math.PI/2,Math.PI,0][d]||Math.PI/2;
const BALD=['calvo','rapado'];
/* ---- cara (vectorial, por encima de la ropa y por debajo del pelo) ----
   Todas las opciones del creador: expresión, cejas, nariz, ojos, vello, maquillaje, marcas y cicatrices. */
const shade=(c,t,to=[0,0,0])=>{const a=hx(c);return'#'+a.map((v,i)=>Math.round(v+(to[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const XP={tranquilo:{op:1,lid:0,low:0,tilt:0,bIn:0,bUp:0,m:'line'},sonriente:{op:.85,lid:0,low:.32,tilt:0,bIn:0,bUp:1,m:'smile'},
 malote:{op:1,lid:.42,low:.12,tilt:0,bIn:2,bUp:-1,m:'smirk'},triste:{op:.95,lid:.2,low:0,tilt:-.25,bIn:-3,bUp:1,m:'sad'},
 enfadado:{op:.95,lid:.28,low:.1,tilt:.3,bIn:4,bUp:-1.5,m:'frown'},sorprendido:{op:1.25,lid:0,low:0,tilt:0,bIn:-1,bUp:4,m:'o',small:1},
 serio:{op:1,lid:.18,low:0,tilt:0,bIn:1,bUp:0,m:'line'},burlon:{op:.9,lid:.15,low:.15,tilt:0,bIn:0,bUp:1,m:'smirk'}};
function face(g,o,v,hd,only){if(o.expr==='none')return;const FH=o._gx&&o._gx.includes('facial_'+o.facial)?'no':(o.facial||'no');const[x0,y0,x1,y1]=hd,w=x1-x0,h=y1-y0,E=XP[o.expr]||XP.tranquilo,ink='#22161a',fem=o.sex!=='h';
 const skin=o.skin||'#c58c5c',hairC=o.hair||'#3a2418',mk=o.makeup||'no',G_=k=>o._gx&&o._gx.includes(k),liner=(mk==='ojos'||mk==='todo')&&!G_('mk_ojos'),lips=(mk==='labios'||mk==='todo')&&!G_('mk_labios'),blush=(mk==='colorete'||mk==='todo')&&!G_('mk_colorete');
 const gm=hd[5]!=null,ey=gm?hd[5]:y0+h*.5,chinY=gm?ey+31:y0+h*.765,my=gm?ey+19.5:ey+(chinY-ey)*.62,ny=gm?ey+11:ey+(chinY-ey)*.34;
 // dónde va cada cosa según la vista (0 frente, 1 diagonal, 2 perfil) mirando a la derecha
 let F;if(v===0){const c=(x0+x1)/2;F={c,eyes:[[c-w*.125,1,-1],[c+w*.125,1,1]],nose:c,mouth:c,ms:1,cheeks:[c-w*.215,c+w*.215],jl:c-w*.3,jr:c+w*.3,prof:0}}
 else if(v===1){const c=x0+w*.6;F={c,eyes:[[c-w*.07,.74,-1],[c+w*.16,1,1]],nose:c+w*.13,mouth:c+w*.07,ms:.8,cheeks:[c+w*.19],jl:c-w*.17,jr:c+w*.29,prof:.5}}
 else{F={c:x1-w*.2,eyes:[[x1-w*.17,.55,1]],nose:x1-w*.03,mouth:x1-w*.1,ms:.45,cheeks:[x1-w*.26],jl:x1-w*.42,jr:x1-w*.06,prof:1}}
 g.lineCap='round';g.lineJoin='round';
 // colorete y sombra de barba (debajo de todo)
 if(blush)for(const cx of F.cheeks){g.fillStyle='rgba(235,110,120,.28)';g.beginPath();g.ellipse(cx,ey+h*.09,w*.075,h*.04,0,0,7);g.fill()}
 const HC=shade(hairC,.15),HL=shade(hairC,.0,[255,240,220]);
 const jaw=()=>{g.beginPath();g.moveTo(F.jl,ny-2);g.quadraticCurveTo(F.jl+(F.prof?0:w*.01),chinY-2,(F.jl+F.jr)/2+(F.prof?w*.1:0),chinY+1.5);g.quadraticCurveTo(F.jr,chinY-2,F.jr,ny-2)};
 if(FH==='sombra'){g.save();jaw();g.quadraticCurveTo(F.jr-w*.04,my-3,F.mouth,my-4.5);g.quadraticCurveTo(F.jl+w*.04,my-3,F.jl,ny-2);g.clip();
  g.fillStyle=HC;g.globalAlpha=.16;g.fillRect(x0,ny-4,w,chinY-ny+8);g.globalAlpha=.55;for(let k=0;k<140;k++){const r1=((k*73)%97)/97,r2=((k*41)%89)/89;g.fillRect(F.jl+(F.jr-F.jl)*r1,ny-2+(chinY-ny+4)*r2,.55,.55)}g.restore()}
 if(FH==='barba'){g.save();g.fillStyle=HC;jaw();g.quadraticCurveTo(F.jr-w*.05,my-1,F.mouth+w*.06,my+2.2);g.quadraticCurveTo(F.mouth,my+3.4,F.mouth-w*.06,my+2.2);g.quadraticCurveTo(F.jl+w*.05,my-1,F.jl,ny-2);g.fill();
  g.clip();g.strokeStyle=HL;g.globalAlpha=.22;g.lineWidth=.6;for(let k=0;k<22;k++){const xx=F.jl+(F.jr-F.jl)*(k/21);g.beginPath();g.moveTo(xx,ny+2+((k*7)%5));g.lineTo(xx+(xx<F.mouth?1:-1)*1.2,chinY-1-((k*3)%4));g.stroke()}g.restore();
  g.strokeStyle=shade(hairC,.5);g.lineWidth=.9;jaw();g.stroke()}
 // ojos
 const eye=(x,s,side)=>{const rx=w*.066*s,ry=w*(fem?.08:.068)*E.op,dx=F.prof*rx*.25;
  g.save();g.beginPath();g.ellipse(x,ey,rx,ry,0,0,7);g.fillStyle='#fbf6ee';g.fill();g.clip();
  const ir=E.small?.5:.74;g.fillStyle=o.eyes||'#4a3020';g.beginPath();g.ellipse(x+dx,ey+ry*.1,rx*ir,ry*ir*1.05,0,0,7);g.fill();
  g.fillStyle=shade(o.eyes||'#4a3020',.55);g.beginPath();g.ellipse(x+dx,ey-ry*.25,rx*ir,ry*ir*.5,0,Math.PI,0);g.fill();
  g.fillStyle='#120c0e';g.beginPath();g.ellipse(x+dx,ey+ry*.14,rx*ir*.45,ry*ir*.5,0,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(x+dx-rx*.25,ey-ry*.22,Math.max(.8,rx*.2),0,7);g.fill();
  // párpado de arriba (malote, triste, enfadado) y de abajo (sonrisa)
  const tl=E.tilt*side;if(E.lid>0){g.fillStyle=skin;g.beginPath();g.moveTo(x-rx*1.2,ey-ry*1.2);g.lineTo(x+rx*1.2,ey-ry*1.2);g.lineTo(x+rx*1.2,ey-ry+2*ry*E.lid+tl*ry);g.lineTo(x-rx*1.2,ey-ry+2*ry*E.lid-tl*ry);g.fill()}
  if(E.low>0){g.fillStyle=skin;g.beginPath();g.ellipse(x,ey+ry*(1.75-E.low*1.6),rx*1.3,ry,0,0,7);g.fill()}
  g.restore();
  // contorno: línea gruesa arriba siguiendo el párpado, fina abajo
  g.strokeStyle=ink;g.lineWidth=(fem?2.1:1.7)+(liner?.9:0);
  if(E.lid>0){g.beginPath();g.moveTo(x-rx,ey-ry+2*ry*E.lid-tl*ry);g.lineTo(x+rx,ey-ry+2*ry*E.lid+tl*ry);g.stroke()}
  else{g.beginPath();g.ellipse(x,ey,rx*1.02,ry*1.02,0,Math.PI*1.05,Math.PI*1.95);g.stroke()}
  if(fem||liner){g.lineWidth=1.4;const ex=side>0?x+rx:x-rx;g.beginPath();g.moveTo(ex,ey-ry*.35);g.lineTo(ex+side*rx*.45,ey-ry*.75);g.stroke()}
  if(liner){g.fillStyle='rgba(120,60,110,.35)';g.beginPath();g.ellipse(x,ey-ry*1.05,rx*1.05,ry*.4,0,Math.PI,0);g.fill()}
  g.lineWidth=.8;g.globalAlpha=.55;g.beginPath();g.ellipse(x,ey,rx*.9,ry*.95,0,Math.PI*.25,Math.PI*.75);g.stroke();g.globalAlpha=1};
 if(!only)for(const[x,s_,side]of F.eyes)eye(x,s_,side);
 // cejas
 const BT={finas:1.2,gruesas:2.8,rectas:2.2,arqueadas:1.8,cortada:2.8}[o.brow]||(fem?1.6:2.6);
 const brow=(x,s_,side)=>{const bw=w*.085*s_,by=ey-h*.13-E.bUp*.6,inner=x-side*bw,outer=x+side*bw,arc=o.brow==='arqueadas'?3:o.brow==='rectas'?.4:1.6;
  g.strokeStyle=shade(hairC,.3);g.lineWidth=BT*(s_<.8?.85:1);g.beginPath();g.moveTo(inner,by+E.bIn*.55);g.quadraticCurveTo(x,by-arc-E.bIn*.1,outer,by+(o.brow==='arqueadas'?1:.4)-E.bIn*.15);g.stroke();
  if(o.brow==='cortada'&&side>0){g.strokeStyle=skin;g.lineWidth=1.6;g.beginPath();g.moveTo(x+bw*.15,by-3);g.lineTo(x+bw*.35,by+3);g.stroke()}};
 if(!only)for(const[x,s_,side]of F.eyes)brow(x,s_,side);
 // nariz
 const N=o.nose||'boton',nx=F.nose;if(!only){g.strokeStyle=shade(skin,.45);g.lineWidth=1.2;g.beginPath();
 if(F.prof<1){if(N==='recta'||N==='aguilena'){g.moveTo(nx+w*.012,ey+h*.02);g.quadraticCurveTo(nx+(N==='aguilena'?w*.04:w*.022),ny-h*.02,nx+w*.01,ny+h*.02)}
  if(N==='ancha'){g.moveTo(nx-w*.05,ny+h*.015);g.quadraticCurveTo(nx,ny+h*.045,nx+w*.05,ny+h*.015)}
  else if(N==='respingona'){g.moveTo(nx-w*.02,ny+h*.01);g.quadraticCurveTo(nx+w*.015,ny+h*.04,nx+w*.03,ny-h*.005)}
  else{g.moveTo(nx-w*.022,ny+h*.02);g.quadraticCurveTo(nx,ny+h*.04,nx+w*.022,ny+h*.02)}g.stroke();
  g.fillStyle=shade(skin,.4);for(const k of F.prof?[1]:[-1,1]){g.beginPath();g.ellipse(nx+k*w*(N==='ancha'?.034:.018),ny+h*.025,w*.009,h*.006,0,0,7);g.fill()}}
 else{g.strokeStyle=shade(skin,.45);g.moveTo(nx-w*.04,ny+h*.03);g.lineTo(nx-w*.01,ny+h*.035);g.stroke()}
 }
 // boca
 const mx=F.mouth,mw=w*.085*F.ms,lc=lips?'#b8344a':'#6a2a2c';g.strokeStyle=lc;g.lineWidth=lips?2.4:1.6;g.beginPath();
 const off=F.prof?w*.02:0;if(!only){
 if(E.m==='smile'){g.moveTo(mx-mw,my-h*.01);g.quadraticCurveTo(mx+off,my+h*.045,mx+mw,my-h*.01);g.stroke();if(F.prof<1){g.fillStyle='#7a2a32';g.beginPath();g.moveTo(mx-mw*.7,my);g.quadraticCurveTo(mx,my+h*.04,mx+mw*.7,my);g.fill()}}
 else if(E.m==='smirk'){g.moveTo(mx-mw,my+h*.006);g.quadraticCurveTo(mx,my+h*.012,mx+mw,my-h*.018);g.stroke()}
 else if(E.m==='sad'){g.moveTo(mx-mw*.85,my+h*.018);g.quadraticCurveTo(mx,my-h*.012,mx+mw*.85,my+h*.018);g.stroke()}
 else if(E.m==='frown'){g.moveTo(mx-mw,my+h*.012);g.quadraticCurveTo(mx,my-h*.004,mx+mw,my+h*.012);g.stroke()}
 else if(E.m==='o'){g.fillStyle='#4a1a22';g.beginPath();g.ellipse(mx,my+h*.01,mw*.35,h*.026,0,0,7);g.fill();g.stroke()}
 else{g.moveTo(mx-mw*.8,my);g.quadraticCurveTo(mx,my+h*.006,mx+mw*.8,my);g.stroke()}
 }
 if(lips&&E.m!=='o'&&F.prof<1){g.fillStyle='rgba(184,52,74,.55)';g.beginPath();g.ellipse(mx,my+h*.012,mw*.55,h*.012,0,0,7);g.fill()}
 // bigote / perilla (encima de la boca)
 const stache=()=>{const y=my-3.2,mwb=mw*1.25;g.fillStyle=HC;g.beginPath();g.moveTo(mx-mwb,y+2.2);g.bezierCurveTo(mx-mwb*.8,y-1.5,mx-mwb*.25,y-2.4,mx,y-1);g.bezierCurveTo(mx+mwb*.25,y-2.4,mx+mwb*.8,y-1.5,mx+mwb,y+2.2);
  g.bezierCurveTo(mx+mwb*.5,y+.6,mx+mwb*.2,y+1,mx,y+1.2);g.bezierCurveTo(mx-mwb*.2,y+1,mx-mwb*.5,y+.6,mx-mwb,y+2.2);g.fill();
  g.strokeStyle=HL;g.globalAlpha=.3;g.lineWidth=.5;for(let k=-3;k<=3;k++){if(!k)continue;g.beginPath();g.moveTo(mx+k*mwb/4,y-1);g.lineTo(mx+k*mwb/3.3,y+1.2);g.stroke()}g.globalAlpha=1};
 if(FH==='bigote'||FH==='perilla'||FH==='barba')stache();
 if(FH==='perilla'){g.fillStyle=HC;g.beginPath();g.moveTo(mx-mw*.5,my+2.6);g.quadraticCurveTo(mx,my+1.8,mx+mw*.5,my+2.6);g.quadraticCurveTo(mx+mw*.45,chinY-1,mx,chinY+1.5);g.quadraticCurveTo(mx-mw*.45,chinY-1,mx-mw*.5,my+2.6);g.fill()}
 // marcas
 const M_=o._gx&&o._gx.includes('mark_'+o.mark)?'ninguna':(o.mark||'ninguna');
 if(M_==='pecas'){g.fillStyle=shade(skin,.3,[120,50,30]);g.globalAlpha=.85;const pts=[[-2,0],[0,-1.2],[2,.4],[-1,1.6],[1.2,2],[3,-.8],[-3,1]];for(const cx of F.cheeks)for(const[a_,b_]of pts){g.beginPath();g.arc(cx+a_*1.5,ny-1+b_*1.4,.6,0,7);g.fill()}
  for(let k=0;k<3;k++){g.beginPath();g.arc(F.nose+(k-1)*2.2,ny-3,.5,0,7);g.fill()}g.globalAlpha=1}
 if(M_==='lunar'){g.fillStyle='#4a2a1e';g.beginPath();g.arc(mx+mw*1.05,my-1.6,.65,0,7);g.fill()}
 if(M_==='tirita'){const cx=F.cheeks[F.cheeks.length-1];g.save();g.translate(cx,ny);g.rotate(-.5);g.fillStyle='#f0d2a8';g.strokeStyle='#8a6a4a';g.lineWidth=.9;g.beginPath();g.roundRect(-w*.07,-h*.02,w*.14,h*.04,2);g.fill();g.stroke();
  g.fillStyle='#e0b890';g.fillRect(-w*.025,-h*.02,w*.05,h*.04);g.restore()}
 // cicatrices
 const sc=o.scar||'ninguna';if(sc!=='ninguna'&&!(o._gx&&o._gx.includes('scar_'+sc))){const col=shade(shade(skin,.25),.3,[150,50,60]);g.strokeStyle=col;g.lineWidth=1.15;g.globalAlpha=.85;
  const ln=(ax,ay,bx,by)=>{g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()},R_=F.eyes[F.eyes.length-1][0],ch=F.cheeks[F.cheeks.length-1];
  if(sc==='ceja')ln(R_+w*.03,ey-11,R_+w*.015,ey-4);
  if(sc==='frente')ln(F.c-w*.08,y0+h*.18,F.c+w*.06,y0+h*.3);
  if(sc==='mejilla')ln(ch-w*.05,ey+5,ch+w*.03,ey+15);
  if(sc==='nariz')ln(F.nose-w*.08,ny-4,F.nose+w*.08,ny-2);
  if(sc==='labio')ln(mx+mw*.35,my-2.2,mx+mw*.28,my+1.8);
  if(sc==='puntos'){ln(ch-w*.06,ey+6,ch+w*.05,ey+14);g.lineWidth=.9;for(let k=0;k<4;k++){const t=k/3,px=ch-w*.06+w*.11*t,py=ey+6+8*t;ln(px-1.5,py+2,px+1.5,py-2)}}
  if(sc==='equis'){ln(ch-w*.045,ey+6,ch+w*.045,ey+14);ln(ch+w*.045,ey+6,ch-w*.045,ey+14)}
  if(sc==='garra')for(let k=0;k<3;k++)ln(ch-w*.06+k*w*.035,ey+4,ch-w*.02+k*w*.035,ey+15)}g.globalAlpha=1;}

/* ---- retoques sobre la cara de Gemini ---- */
// cejas: la forma de cada expresión, cambiada según el tipo elegido
const BB=new WeakMap();function bbox(c){let r=BB.get(c);if(r)return r;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>30){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}r=[x0,y0,x1,y1];BB.set(c,r);return r}
function browG(g,M,i,ex,type,hair){const k='brow_'+ex,m=M[k],im=IM[k+'_'+i];if(!m||!im||!im.width)return;
 const W=im.width,H=im.height,t=type||'gruesas',P=4;
 // forma de la ceja rellena con el color del pelo (más oscuro)
 const sh=document.createElement('canvas');sh.width=W;sh.height=H;const q=sh.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-in';q.fillStyle=shade(hair||'#3a2418',.35);q.fillRect(0,0,W,H);
 const bb=bbox(sh),bcy=(bb[1]+bb[3])/2;
 const c=document.createElement('canvas');c.width=W+P*2;c.height=H+P*2;const x=c.getContext('2d');
 const sy={finas:.8,gruesas:1,rectas:.6,arqueadas:1.2,cortada:1}[t]||1,dy={arqueadas:-1,rectas:.5}[t]||0;
 const thick={finas:[[0,0],[0,.4]],rectas:[[0,0],[0,.6],[0,-.6]],arqueadas:[[0,0],[0,.6]],gruesas:[[0,0],[0,.6],[0,-.4],[.3,0]],cortada:[[0,0],[0,.6],[0,-.4],[.3,0]]}[t]||[[0,0],[0,.6]];
 x.translate(P+W/2,P+bcy+dy);x.scale(1,sy);for(const[ox,oy]of thick)x.drawImage(sh,-W/2+ox,-bcy+oy);x.setTransform(1,0,0,1,0,0);
 if(t==='cortada'){const e=M['eyes_'+ex];if(e&&e.length){const r=e.reduce((a,b)=>b[0]>a[0]?b:a),lx=r[0]-m[0]+P;x.globalCompositeOperation='destination-out';x.lineWidth=1.8;x.beginPath();x.moveTo(lx+r[2]*.15,0);x.lineTo(lx+r[2]*.4,H+P*2);x.stroke()}}
 g.drawImage(c,m[0]-P,m[1]-P)}
// maquillaje de ojos (sombra y raya) usando la posición real de los ojos
function eyeMk(g,M,ex,o){const mk=o.makeup||'no',e=M['eyes_'+ex];if(!e||!(mk==='ojos'||mk==='todo'))return;
 for(const[x,y,rx,ry]of e){const gr=g.createRadialGradient(x,y-ry*.5,1,x,y-ry*.5,rx*1.2);gr.addColorStop(0,'rgba(110,50,100,.24)');gr.addColorStop(1,'rgba(110,50,100,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y-ry*.6,rx*1.05,ry*.55,0,0,7);g.fill();
  g.strokeStyle='rgba(18,12,14,.75)';g.lineWidth=.9;g.beginPath();g.ellipse(x,y,rx*.98,ry*.92,0,Math.PI*1.12,Math.PI*1.9);g.stroke()}}
// nariz: pequeños trazos según el tipo, encima de la nariz suave de Gemini
function noseMk(g,M,ex,o,v){const e=M['eyes_'+ex],N=o.nose||'boton';if(!e||!e.length||N==='boton')return;
 const sk=o.skin||'#c58c5c',col=shade(sk,.45);let x,y,ry=e[0][3];
 if(e.length>1){x=(e[0][0]+e[1][0])/2+(v===1?(e[1][0]-e[0][0])*.35:0);y=e[0][1]+ry*2.3}else{x=e[0][0]+e[0][2]*1.4;y=e[0][1]+ry*2.3}
 g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.1;g.lineCap='round';g.beginPath();
 if(N==='recta'||N==='aguilena'){g.moveTo(x+.5,y-ry*1.6);g.quadraticCurveTo(x+(N==='aguilena'?2.6:1.2),y-ry*.6,x+.8,y+ry*.2);g.stroke()}
 if(N==='ancha'){g.beginPath();g.moveTo(x-3.4,y+ry*.1);g.quadraticCurveTo(x,y+ry*.7,x+3.4,y+ry*.1);g.stroke();for(const k of[-1,1]){g.beginPath();g.ellipse(x+k*2.1,y+ry*.25,.8,.55,0,0,7);g.fill()}}
 if(N==='respingona'){g.beginPath();g.moveTo(x-1.2,y+ry*.15);g.quadraticCurveTo(x+1,y+ry*.55,x+2.2,y-ry*.2);g.stroke()}}
// gafas centradas en los ojos de verdad
function glassesE(g,o,v,e){const gl=o.glasses||'no';if(gl==='no'||o.masked||!e.length)return;
 g.save();g.lineWidth=1.5;g.strokeStyle=gl==='visor'?'#2de2e6':'#1a1416';g.lineJoin='round';
 if(gl==='visor'){const a=Math.min(...e.map(q=>q[0]-q[2]))-3,b=Math.max(...e.map(q=>q[0]+q[2]))+3,y=e[0][1];g.fillStyle='rgba(45,226,230,.55)';g.beginPath();g.roundRect(a,y-e[0][3]*1.2,b-a,e[0][3]*2.3,4);g.fill();g.stroke();g.restore();return}
 for(const[x,y,rx,ry]of e){const R=Math.max(rx,ry)*1.08;g.fillStyle=gl==='sol'?'rgba(15,12,14,.88)':'rgba(220,235,245,.16)';g.beginPath();
  if(gl==='cuadradas')g.roundRect(x-R*1.05,y-R*.85,R*2.1,R*1.7,2);else g.ellipse(x,y,R*1.02,R*.92,0,0,7);g.fill();g.stroke()}
 if(e.length===2){const[a,b]=e[0][0]<e[1][0]?[e[0],e[1]]:[e[1],e[0]],Ra=Math.max(a[2],a[3])*1.08,Rb=Math.max(b[2],b[3])*1.08;g.beginPath();g.moveTo(a[0]+Ra,a[1]-1);g.quadraticCurveTo((a[0]+b[0])/2,a[1]-3,b[0]-Rb,b[1]-1);g.stroke()}
 g.restore()}
/* gafas: van por encima del pelo */
function glasses(g,o,v,hd){const gl=o.glasses||'no';if(gl==='no'||o.masked)return;const[x0,y0,x1,y1]=hd,w=x1-x0,h=y1-y0,ey=y0+h*.5;
 const eyes=v===0?[[(x0+x1)/2-w*.125,1],[(x0+x1)/2+w*.125,1]]:v===1?[[x0+w*.53,.74],[x0+w*.76,1]]:[[x1-w*.17,.55]];
 g.lineWidth=1.6;g.strokeStyle=gl==='visor'?'#2de2e6':'#1a1416';
 if(gl==='visor'){const a=eyes[0][0]-w*.1,b=eyes[eyes.length-1][0]+w*.1;g.fillStyle='rgba(45,226,230,.55)';g.beginPath();g.roundRect(a,ey-h*.06,b-a,h*.1,4);g.fill();g.stroke();
  g.strokeStyle='rgba(255,255,255,.7)';g.beginPath();g.moveTo(a+3,ey-h*.03);g.lineTo(b-6,ey-h*.03);g.stroke();return}
 for(const[x,s_]of eyes){const rx=w*.095*s_,ry=h*.065;g.fillStyle=gl==='sol'?'rgba(15,12,14,.88)':'rgba(220,235,245,.18)';g.beginPath();
  if(gl==='cuadradas')g.roundRect(x-rx,ey-ry,rx*2,ry*2,2);else g.ellipse(x,ey,rx,ry*1.05,0,0,7);g.fill();g.stroke()}
 if(eyes.length===2){g.beginPath();g.moveTo(eyes[0][0]+w*.095*eyes[0][1],ey-h*.01);g.quadraticCurveTo((eyes[0][0]+eyes[1][0])/2,ey-h*.04,eyes[1][0]-w*.095*eyes[1][1],ey-h*.01);g.stroke()}
 const ex=eyes[eyes.length-1][0]+w*.095*eyes[eyes.length-1][1];g.beginPath();g.moveTo(ex,ey-h*.01);g.lineTo(v===2?x1-w*.45:ex+w*.06,ey-h*.03);g.stroke()}
const mix=(c,t)=>{const a=hx(c);return'#'+a.map(v=>Math.round(v*(1-t)).toString(16).padStart(2,'0')).join('')};
/* ---- dibujo ----
   Se compone el personaje entero en un lienzo (capas teñidas + cara) y se guarda;
   al pintarlo se agranda un poco la cabeza para el aire semichibi. */
/* expresiones que aún no tienen dibujo propio usan la más parecida */
const FACE_OF={enfadado:'malote',sorprendido:'tranquilo',serio:'tranquilo',burlon:'malote'};
const HEADK=1.2,SC=1.06,CC=new Map();
function compose(o,i,v,lv){const key=[i,lv,o.build,o.sex,o.skin,o.top,o.topC,o.legs,o.legsC,o.style,o.hair,o.eyes,o.expr,o.brow,o.nose,o.facial,o.makeup,o.mark,o.scar,o.glasses,o.masked?1:0].join('|');let r=CC.get(key);if(r)return r;
 if(lv>0){const b=compose(o,i,v,lv-1);if(!b)return null;const c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.cv.width/2));c.height=Math.max(1,Math.round(b.cv.height/2));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b.cv,0,0,c.width,c.height);r={...b,cv:c,f:b.f*2};CC.set(key,r);return r}
 const M=D.meta[i];let mx=1e9,my=1e9,Mx=-1e9,My=-1e9;
 for(const[k,m]of Object.entries(M)){if(k==='head'||k==='chin'||k.startsWith('eyes_'))continue;const im=IM[k+'_'+i];if(!im||!im.width)return null;mx=Math.min(mx,m[0]);my=Math.min(my,m[1]);Mx=Math.max(Mx,m[0]+im.width);My=Math.max(My,m[1]+im.height)}
 const c=document.createElement('canvas');c.width=Math.ceil(Mx-mx)+2;c.height=Math.ceil(My-my)+2;const g=c.getContext('2d');g.translate(-mx,-my);
 const put=(k,col)=>{const m=M[k];if(!m)return;const t=tinted(k+'_'+i,col,0);if(t)g.drawImage(t,m[0],m[1])};
 const top=o.top&&!['none','nada'].includes(o.top),legs=o.legs&&!['none','nada'].includes(o.legs),hair=o.style!=='calvo'&&!(o.style==='rapado'&&!M['pelo_rapado']),mf=i===5||i===6;
 put('bodyskin',o.skin||'#c58c5c');put('bodyrest');if(!legs)put('bodyuwbot');if(!top)put('bodyuwtop');
 if(legs)put('cargo',o.legsC||'#5b6b3a');if(top)put('sudadera',o.topC||'#2a2a2e');
 const fx0=FACE_OF[o.expr]||o.expr,gm0=M['eyes_'+fx0]?fx0:M['eyes_tranquilo']?'tranquilo':null,eyY=gm0?M['eyes_'+gm0][0][1]:null;
 const hd=mf?[-M.head[2],M.head[1],-M.head[0],M.head[3],M.chin,eyY]:[...M.head.slice(0,4),M.chin,eyY];
 const fx=FACE_OF[o.expr]||o.expr,gem=M['face_'+fx]?fx:M['face_tranquilo']?'tranquilo':null;
 if(v!==3&&!o.masked){if(gem){put('face_'+gem);put('nose_'+gem);put('iris_'+gem,o.eyes||'#4a3020');browG(g,M,i,gem,o.brow,o.hair);noseMk(g,M,gem,o,v)}
  /* marcas y cicatrices dibujadas por Gemini, si las hay */
  const gx=[];{const mk=o.makeup||'no',parts=mk==='todo'?['colorete','labios','ojos']:mk==='no'?[]:[mk];
   for(const p_ of parts){const k=p_==='colorete'?'mk_colorete':'mk_'+p_+'_'+gem;if(M['x_'+k]){put('x_'+k);gx.push('mk_'+p_)}}}
  for(const k of['scar_'+(o.scar||''),'mark_'+(o.mark||''),'facial_'+(o.facial||'')])if(M['x_'+k]){const hc=k.startsWith('facial_')?shade(o.hair||'#3a2418',.1):undefined;if(k==='facial_sombra')g.globalAlpha=.4;put('x_'+k,hc);g.globalAlpha=1;gx.push(k)}o={...o,_gx:gx};if(gem&&!gx.includes('mk_ojos'))eyeMk(g,M,gem,o);g.save();if(mf)g.scale(-1,1);face(g,o,v,hd,!!gem);g.restore()}
 if(o.masked){g.save();if(mf)g.scale(-1,1);const[x0,y0,x1,y1]=hd;g.fillStyle='#1d1f22';g.strokeStyle='#0c0d0e';g.lineWidth=2;g.beginPath();g.ellipse((x0+x1)/2,y0+(y1-y0)*.4,(x1-x0)/2+2,(y1-y0)*.43,0,0,7);g.fill();g.stroke();
  if(v!==3){const cx=v===0?(x0+x1)/2:v===1?x0+(x1-x0)*.62:x1-(x1-x0)*.22,ey=y0+(y1-y0)*.47;g.fillStyle=o.skin||'#c58c5c';g.beginPath();g.ellipse(cx,ey,(x1-x0)*(v===2?.14:.32),(y1-y0)*.08,0,0,7);g.fill();
   g.fillStyle='#120c0e';const ex=v===2?[cx+2]:[cx-(x1-x0)*.16,cx+(x1-x0)*.16];for(const x of ex){g.beginPath();g.arc(x,ey,2.6,0,7);g.fill()}}g.restore()}
 else if(hair)put(M['pelo_'+o.style]?'pelo_'+o.style:'coleta',o.hair||'#4a2c1c');
 if(v!==3){if(gem&&M['eyes_'+gem])glassesE(g,o,v,M['eyes_'+gem]);else{g.save();if(mf)g.scale(-1,1);glasses(g,o,v,hd);g.restore()}}
 // el cuello: la cabeza se corta un poco por debajo de la barbilla
 const neck=M.head[1]+(M.head[3]-M.head[1])*.86;r=warp({cv:c,ox:mx,oy:my,f:1,neck},o.build,v);CC.set(key,r);if(CC.size>160)CC.delete(CC.keys().next().value);return r}
/* complexión: se ensancha o estrecha el cuerpo por franjas (la cabeza no cambia) */
const feetK=(t,k)=>t>.9?k+(1-k)*(t-.9)/.1*.7:k;
const BUILDW={delgado:t=>feetK(t,.91),normal:t=>1,
 atletico:t=>t<.1?1+t/.1*.34:t<.38?1.34-(t-.1)/.28*.3:feetK(t,1.1),
 gordo:t=>t<.08?1+t/.08*.2:t<.5?1.2+Math.sin((t-.08)/.42*Math.PI)*.24:feetK(t,1.26)};
BUILDW['atlético']=BUILDW.atletico;
function warp(C,b,v){const fn=BUILDW[b];if(!fn||b==='normal')return C;const src=C.cv,W=src.width,H=src.height,neckY=Math.round(C.neck-C.oy);
 let mxk=1;for(let y=neckY;y<H;y+=2)mxk=Math.max(mxk,fn((y-neckY)/(H-neckY)));
 const pad=Math.ceil(W*(mxk-1)/2)+2,c=document.createElement('canvas');c.width=W+pad*2;c.height=H;const x=c.getContext('2d');
 const cx=-C.ox; // columna de los pies (x=0 del personaje)
 x.drawImage(src,0,0,W,neckY,pad,0,W,neckY);
 for(let y=neckY;y<H;y+=2){const k=fn((y-neckY)/(H-neckY)),h=Math.min(2,H-y);x.drawImage(src,0,y,W,h,pad+cx-cx*k,y,W*k,h)}
 return{...C,cv:c,ox:C.ox-pad}}
function draw(g,o,a,phase=0,moving=false){if(!ok())return false;
 const[v,fl]=viewOf(a),i=(o.sex==='h'?4:0)+v;if(!D.meta[i])return false;
 const flip=(i===5||i===6)?!fl:fl,t=g.getTransform(),px=Math.hypot(t.a,t.b)*U*SC,lv=px<.3?2:px<.6?1:0;
 const C=compose(o,i,v,lv);if(!C)return false;
 const ph=phase*Math.PI*2,bob=moving?-Math.abs(Math.sin(ph))*6:Math.sin(ph)*1.2,sway=moving?Math.sin(ph)*.04:0,breath=moving?1:1+Math.sin(ph)*.005;
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.rotate(sway);g.scale((flip?-U:U)*SC,U*SC*breath);g.translate(0,bob);
 const f=C.f,W=C.cv.width,Hh=C.cv.height,cut=Math.max(0,Math.min(Hh,Math.round((C.neck-C.oy)/f)));
 // cuerpo (del cuello a los pies)
 g.drawImage(C.cv,0,cut,W,Hh-cut,C.ox,C.oy+cut*f,W*f,(Hh-cut)*f);
 // cabeza agrandada desde el cuello (con un poco de solape para no dejar raya)
 g.save();g.translate(0,C.neck);g.scale(HEADK,HEADK);g.translate(0,-C.neck);g.drawImage(C.cv,0,0,W,cut+1,C.ox,C.oy,W*f,(cut+1)*f);g.restore();
 g.restore();return true}
window.CHARA2={ok,draw,viewOf,dirAng}})();
