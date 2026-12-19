/* BRECHA · Modo Golpe · arte vectorial del mundo con el mismo estilo que los personajes:
   contorno fino, tres tonos (base, sombra y brillo) y formas curvas.
   Cada pieza se compone en SVG y se rasteriza una vez en caché. */
(function(){
const OL='#2a1a1f',NEON='#2de2e6';
const hx=h=>{h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');
const TC=new Map();
const tone=c=>{let t=TC.get(c);if(t)return t;const a=hx(c);t={b:mix(a,a,0),s:mix(a,[40,18,52],.3),d:mix(a,[28,12,38],.52),h:mix(a,[255,246,228],.32)};TC.set(c,t);return t};
let uid=0;
const P=(d,f,w=2)=>`<path d="${d}" fill="${f}"${w?` stroke="${OL}" stroke-width="${w}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`;
const L=(d,c,w=1.5,op=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op<1?` opacity="${op}"`:''}/>`;
const RC=(x,y,w,h,f,r=0,sw=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${sw?` stroke="${OL}" stroke-width="${sw}"`:''}/>`;
const CI=(x,y,r,f,sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${sw?` stroke="${OL}" stroke-width="${sw}"`:''}/>`;
const clip=(shape,inner)=>{const id='a'+(++uid);return`<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${inner}</g>`};
/* caja en tres tonos vista desde arriba (cara superior) con frente visible abajo */
function box(x,y,w,h,c,{front=8,r=3,sw=2}={}){const T=tone(c);
 return RC(x,y+h-front,w,front,T.s,r,sw)+RC(x,y,w,h-front+1,T.b,r,sw)+L(`M${x+3} ${y+2.5} H${x+w-3}`,T.h,2,.8)+L(`M${x+w-2} ${y+4} V${y+h-front-2}`,T.s,2,.6)}

/* ===================== caché ===================== */
const CACHE=new Map();
function get(key,w,h,fn,res=2.5){let e=CACHE.get(key);if(e)return e;
 e={ok:false};CACHE.set(key,e);uid=0;
 const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w*res));cv.height=Math.max(1,Math.ceil(h*res));
 const img=new Image();e.p=new Promise(r=>{img.onload=()=>{cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);e.cv=cv;e.ok=true;r()};img.onerror=()=>r()});
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${cv.width}" height="${cv.height}">${fn()}</svg>`);
 return e}
function draw(g,key,x,y,w,h,fn,res){const e=get(key,w,h,fn,res);if(e.ok)g.drawImage(e.cv,x,y,w,h);return e.ok}

/* ===================== vegetación y mobiliario urbano ===================== */
const TREEC=[['#2f5e34','#244a29','#4f8a4a'],['#3f6e2e','#2e5424','#6a9a3e'],['#2a5a4a','#1f463a','#4a8a6a'],['#5a6e2a','#44561f','#8a9a3a']];
function blobTree(cx,cy,circ,G,shade=1){const cs=circ.map(([x,y,r])=>`<circle cx="${cx+x}" cy="${cy+y}" r="${r}"/>`).join('');
 return circ.map(([x,y,r])=>CI(cx+x,cy+y,r+1.2,OL,0)).join('')+circ.map(([x,y,r])=>CI(cx+x,cy+y,r,G[0],0)).join('')
  +clip(cs,circ.map(([x,y,r])=>CI(cx+x+r*.38,cy+y+r*.45,r*.85,G[1],0)).join('')+(shade?circ.map(([x,y,r])=>CI(cx+x-r*.35,cy+y-r*.42,r*.42,G[2],0)).join(''):''))}
function tree(v){const G=TREEC[v%4],c=[[0,4,13],[-10,6,9],[10,6,9],[-6,-6,10],[7,-7,10],[0,-12,8]];
 return P('M19 30 C19 38 18 42 16 46 L28 46 C26 42 25 38 25 30Z','#6a4a32',1.8)+L('M22 34 L22 44','#4a3222',1.4)+blobTree(22,24,c,G)+(v%5===0?[[-6,2],[6,-2],[0,8],[-2,-8]].map(([x,y])=>CI(22+x,24+y,2.2,'#e8442e',1)).join(''):'')}
function pine(v){const G=[['#24452a','#1a3420','#3a6a40'],['#2a4a34','#1e3826','#447a52']][v%2];let s=P('M19 38 L19 46 L25 46 L25 38Z','#5a3e2a',1.6);
 for(let k=0;k<3;k++){const r=17-k*4,yy=34-k*9;let d='';for(let i=0;i<=12;i++){const a=Math.PI*(1+i/12),rr=i%2?r*.78:r;d+=(i?'L':'M')+(22+Math.cos(a)*rr).toFixed(1)+' '+(yy+Math.sin(a)*rr*.85).toFixed(1)}
  d+=`L${22+r} ${yy+4} C${22+r*.5} ${yy+8} ${22-r*.5} ${yy+8} ${22-r} ${yy+4}Z`;s+=P(d,G[0],1.8)+`<path d="M22 ${yy-r*.8} L${22+r} ${yy+4} C${22+r*.5} ${yy+8} 24 ${yy+8} 22 ${yy+7}Z" fill="${G[1]}"/>`+L(`M${22-r*.6} ${yy} L22 ${yy-r*.6}`,G[2],2,.8)}
 return s}
function bush(v){const G=TREEC[v%4];return blobTree(14,13,[[0,2,8],[-7,4,6],[7,4,6],[-3,-4,6],[4,-4,6]],G)+(v%3===0?[[-5,0],[4,-2],[1,5]].map(([x,y])=>CI(14+x,13+y,1.8,v%2?'#f2a6b8':'#ffe07a',.8)).join(''):'')}
function rock(){return P('M4 16 C2 10 6 4 13 4 C20 3 25 8 24 14 C24 18 18 20 12 20 C7 20 5 19 4 16Z','#8a8678',1.8)+'<path d="M13 4 C20 3 25 8 24 14 C24 18 18 20 12 20 C18 16 20 10 13 4Z" fill="#6e6a60"/>'+L('M7 9 C9 6 12 5 15 5','#b8b4a6',2,.8)}
function lamp(){return`<ellipse cx="10" cy="44" rx="7" ry="2.6" fill="#000" opacity=".3"/>`+RC(6,40,8,4,'#2e3336',1.5,1.6)+RC(8.5,8,3,34,'#3e4549',1.5,1.6)+L('M10 9 C10 4 14 2 20 3','#3e4549',3)+L('M10 9 C10 4 14 2 20 3',OL,.8,.6)+P('M16 2 L26 2 C27 5 25 7 21 7 C17 7 15 5 16 2Z','#3e4549',1.6)+`<ellipse cx="21" cy="6.5" rx="4" ry="1.6" fill="#ffe7a0"/>`}
function bench(){return box(1,3,30,12,'#8a6a42',{front:4})+L('M4 6 H28 M4 9 H28',tone('#8a6a42').d,1,.7)+RC(3,14,3,4,'#2e3336',0,1.2)+RC(26,14,3,4,'#2e3336',0,1.2)}
function bin(){return`<ellipse cx="7" cy="5" rx="6" ry="3" fill="#3a5a3a" stroke="${OL}" stroke-width="1.6"/>`+P('M1 5 L2 15 C4 17 10 17 12 15 L13 5 C10 8 4 8 1 5Z','#2e4a30',1.6)+`<ellipse cx="7" cy="5" rx="4" ry="1.8" fill="#16241a"/>`+L('M4 9 L4.5 14 M7 10 V15 M10 9 L9.5 14','#4a6a4a',1,.8)}
function hydrant(){return P('M3 6 C3 2 11 2 11 6 L11 15 L3 15Z','#c8342a',1.6)+RC(1,7,12,3,'#a02820',1,1.2)+CI(7,4.5,1.6,'#e86a5a',0)+RC(2,15,10,2,'#6a1a14',0,1)}
function flowers(v){const c=['#e8442e','#ffc21a','#f2a6b8','#efebe2','#b05ac8'];let s='';for(let i=0;i<7;i++){const x=4+(i*7+v*3)%22,y=4+(i*5+v)%14;s+=L(`M${x} ${y+5} L${x} ${y+1}`,'#2f5e34',1.4)+CI(x,y,2.2,c[(i+v)%5],.9)}return s}

/* ===================== edificios ===================== */
const WALL={police:'#dfe4ec',store:'#e3d6bc',safe:'#b9ae98',garage:'#b0a48e',bank:'#dcd6c6',hosp:'#ece8e0',ferre:'#d8c49c',taller:'#a8a090',fence:'#9c968a',dealer:'#e8e2d6',bob:'#e8cc94',super:'#dce6d6'};
const AWN={police:'#2f4566',store:'#e8442e',dealer:'#2f4f7a',super:'#3a7a5a',bob:'#c8901a',ferre:'#8a6a2a',taller:'#4a5054',bank:'#2f4566',fence:'#7a6a3a'};
function building(b,T){const W=b.w*T,H=b.h*T,fh=34,rh=H-fh,R=tone(b.roof),hs=(b.x*31+b.y*17)%97,wc=WALL[b.kind]||['#c9bfa8','#c4a88a','#a8b4c0','#c8b0b8'][hs%4],Wt=tone(wc),door=b.kind?b.dx-b.x:-9;
 let s='';
 // tejado con pretil
 s+=RC(1,1,W-2,rh,R.b,2,2.4)+RC(7,7,W-14,rh-11,R.s,2,0)+`<path d="M7 7 H${W-7} V12 H12 V${rh-4} H7Z" fill="${R.d}" opacity=".6"/>`+L(`M3 3.2 H${W-3}`,R.h,2.4,.9)+L(`M3.2 4 V${rh-2}`,R.h,1.6,.6)+L(`M7 ${rh-4} H${W-7} V7`,R.h,1.4,.45);
 for(let y=20;y<rh-8;y+=14)s+=L(`M14 ${y} H${W-10}`,R.d,1,.25);
 for(let i=0;i<b.w*b.h*4;i++){const x=12+(i*37+hs*7)%(W-22),y=12+(i*23+hs*3)%Math.max(4,rh-20);s+=`<circle cx="${x}" cy="${y}" r=".9" fill="${i%2?R.h:R.d}" opacity=".5"/>`}
 // equipos del tejado
 const props=[];
 if(b.kind!=='garage'&&b.w>=3)props.push(['ac',W-34,12]);
 if(b.w>=5&&hs%2)props.push(['sky',16,14]);
 if(b.w>=6&&!b.kind)props.push(['tank',W/2,rh/2]);
 if(b.w>=6&&b.kind)props.push(['ac',W-62,12]);
 if(b.kind==='safe')props.push(['dish',22,rh-26]);
 if((!b.kind||b.kind==='home')&&b.w<=4)props.push(['chim',W-22,10]);
 if(b.kind==='super'||b.kind==='dealer')props.push(['solar',16,12]);
 props.push(['vent',W/2-20+(hs%30),rh-18]);
 for(const[k,x,y]of props){
  if(k==='ac')s+=box(x,y,24,22,'#a8b0b2',{front:6})+CI(x+12,y+8,6.5,'#7e868a',1.6)+L(`M${x+6} ${y+8} H${x+18} M${x+12} ${y+2} V${y+14}`,'#5a6064',1.2)+L(`M${x+3} ${y+19} H${x+21}`,'#6a7276',1,.8);
  if(k==='sky')s+=RC(x,y,30,20,'#5a6a72',2,2)+RC(x+3,y+3,24,14,'#8fc0d8',1,0)+L(`M${x+5} ${y+14} L${x+14} ${y+5}`,'#e8f6ff',2,.8)+L(`M${x+15} ${y+3} V${y+17}`,'#5a6a72',1.6);
  if(k==='tank')s+=`<ellipse cx="${x}" cy="${y+12}" rx="16" ry="6" fill="#000" opacity=".25"/>`+CI(x,y,15,'#8a9aa2',2)+clip(`<circle cx="${x}" cy="${y}" r="15"/>`,CI(x+6,y+6,13,'#6a7a82',0)+CI(x-6,y-6,5,'#c0ccd2',0))+CI(x,y,5,'#6a7a82',1.4);
  if(k==='dish')s+=`<ellipse cx="${x}" cy="${y}" rx="11" ry="9" fill="#d8d8d0" stroke="${OL}" stroke-width="1.8"/>`+`<ellipse cx="${x+2}" cy="${y+2}" rx="7" ry="5" fill="#b8b8ae"/>`+L(`M${x} ${y} L${x+8} ${y-8}`,OL,1.6)+CI(x+8,y-8,2,'#e8442e',1);
  if(k==='chim')s+=box(x,y,12,18,'#8a4a3a',{front:6})+RC(x-1,y-1,14,4,'#5a3a30',1,1.4);
  if(k==='solar')for(let i=0;i<3;i++)s+=RC(x+i*22,y,20,14,'#24406a',1,1.6)+L(`M${x+i*22+7} ${y} V${y+14} M${x+i*22+13} ${y} V${y+14} M${x+i*22} ${y+7} H${x+i*22+20}`,'#5a80b0',.8,.8);
  if(k==='vent')s+=CI(x,y,5,'#8a9194',1.6)+CI(x,y,2.4,'#2a2e30',0)+CI(x+16,y+4,4,'#8a9194',1.6)+CI(x+16,y+4,1.8,'#2a2e30',0)}
 if(b.kind==='police')s+=RC(W/2-30,rh/2-14,60,28,'#2f4566',4,2)+`<path d="M${W/2} ${rh/2-9} l9 4 v6 c0 6 -5 9 -9 11 c-4 -2 -9 -5 -9 -11 v-6z" fill="#ffc21a" stroke="#2a1a1f" stroke-width="1.6"/>`+RC(W/2-34,rh/2+18,12,8,'#e8442e',2,1.2)+RC(W/2+22,rh/2+18,12,8,'#3a7bd5',2,1.2);
 if(b.kind==='hosp')s+=CI(W/2,rh/2,16,'#f4f1ea',2)+RC(W/2-4,rh/2-11,8,22,'#e8442e',1,0)+RC(W/2-11,rh/2-4,22,8,'#e8442e',1,0);
 // fachada
 s+=RC(1,rh,W-2,fh-1,Wt.b,0,2.4)+`<rect x="2" y="${rh+1}" width="${W-4}" height="4" fill="${Wt.h}"/>`+L(`M2 ${rh+5} H${W-2}`,Wt.s,1.2)+`<rect x="2" y="${H-6}" width="${W-4}" height="5" fill="${Wt.d}"/>`+`<rect x="${W-12}" y="${rh+5}" width="10" height="${fh-11}" fill="${Wt.s}" opacity=".55"/>`;
 if(b.kind==='bank'||b.kind==='hosp')for(let i=0;i<=b.w;i++)s+=RC(Math.min(W-8,Math.max(2,i*T-3)),rh+5,6,fh-11,Wt.h,1,1.2);
 else if(hs%3===0)for(let y=rh+9;y<H-8;y+=6)for(let x=(y/6)%2?4:10;x<W-6;x+=14)s+=`<rect x="${x}" y="${y}" width="10" height="4" fill="${Wt.s}" opacity=".35"/>`;
 const disp=b.kind==='store'||b.kind==='dealer'||b.kind==='super'||b.kind==='ferre';
 for(let i=0;i<b.w;i++){const x=i*T;if(i===door)continue;
  if(b.kind==='garage'||b.kind==='taller'&&i!==door){}
  if(disp&&Math.abs(i-door)<=(b.kind==='dealer'?3:1)){s+=RC(x+3,rh+8,T-6,fh-14,'#2a3a44',1,1.8)+`<path d="M${x+5} ${H-8} L${x+T*.55} ${rh+10} L${x+T*.75} ${rh+10} L${x+9} ${H-8}Z" fill="#e8f6ff" opacity=".25"/>`;
   const ic=['#e8442e','#ffc21a','#3a7bd5','#45a84a','#efebe2'];for(let k=0;k<3;k++)s+=RC(x+7+k*8,H-15,6,7-(k%2)*2,ic[(i+k+hs)%5],1,1);continue}
  if(b.kind==='garage'||b.kind==='taller'){if(i>0&&i<b.w-1){s+=RC(x+2,rh+7,T-4,fh-10,'#6a7276',1,1.8);for(let y=rh+11;y<H-4;y+=4)s+=L(`M${x+4} ${y} H${x+T-4}`,'#4a5054',1.2)}else s+=RC(x+9,rh+9,T-18,12,'#2a4656',1,1.6);continue}
  const gx=x+8,gw=T-16;s+=RC(gx-1.5,rh+8,gw+3,15,'#efe9df',1.5,1.6)+RC(gx+1,rh+10,gw-2,11,'#34566a',0,0)+`<path d="M${gx+1} ${rh+19} L${gx+8} ${rh+10} L${gx+12} ${rh+10} L${gx+3} ${rh+21}Z" fill="#cfe8f4" opacity=".55"/>`+L(`M${gx+gw/2} ${rh+10} V${rh+21}`,'#efe9df',1.4);
  if((i+hs)%3===0)s+=`<path d="M${gx+1} ${rh+10} H${gx+gw*.45} C${gx+gw*.35} ${rh+15} ${gx+gw*.4} ${rh+19} ${gx+gw*.3} ${rh+21} H${gx+1}Z" fill="${['#e87aa8','#ffc21a','#7ab8e8'][(i+hs)%3]}" opacity=".85"/>`;
  s+=RC(gx-3,rh+23,gw+6,3,Wt.h,1,1.2);
  if((i*7+hs)%4===0)s+=RC(gx,rh+26,gw,4,'#6a4a32',1,1.2)+[2,7,12].map(k=>CI(gx+2+k*(gw-4)/12,rh+25,2,['#e8442e','#ffc21a','#f2a6b8'][k%3],.8)).join('')}
 if(b.kind&&b.kind!=='garage'){const x=door*T,dcol={store:'#7a2a2a',safe:'#5a3a24',bank:'#2f4566',hosp:'#3a7bd5',ferre:'#6b4a2a',taller:'#3a3f42',fence:'#4a4030',dealer:'#1b2a40',bob:'#8a5a1a',super:'#2a5a3a'}[b.kind]||'#5a3a24',D=tone(dcol);
  s+=RC(x+6,rh+5,T-12,fh-5,Wt.d,1,2)+RC(x+9,rh+8,T-18,fh-8,D.b,1,1.6)+RC(x+12,rh+11,T-24,10,'#6a9ab0',1,1.2)+`<rect x="${x+T-16}" y="${rh+12}" width="3" height="${fh-12}" fill="${D.s}"/>`+CI(x+T-15,rh+24,1.8,'#e0a82a',1);
  s+=RC(x+3,H-4,T-6,4,'#8a8a82',1,1.4)}
 if(AWN[b.kind]){const x0=Math.max(2,(door-(b.kind==='dealer'?2:1))*T+4),x1=Math.min(W-2,(door+(b.kind==='dealer'?3:2))*T-4),y0=rh-2,y1=rh+12,c=AWN[b.kind],n=Math.max(4,Math.round((x1-x0)/10));
  let d=`M${x0} ${y0} H${x1} L${x1+3} ${y1}`;for(let i=n;i>0;i--){const a=x0-3+(x1-x0+6)*i/n,bx=x0-3+(x1-x0+6)*(i-1)/n;d+=` Q${(a+bx)/2} ${y1+6} ${bx} ${y1}`}d+='Z';
  let st='';for(let i=0;i<n;i+=2)st+=`<rect x="${x0-3+(x1-x0+6)*i/n}" y="${y0-2}" width="${(x1-x0+6)/n}" height="20" fill="#f4efe6"/>`;
  s+=`<path d="${d}" fill="${c}"/>`+clip(`<path d="${d}"/>`,st+`<rect x="${x0-4}" y="${y0+8}" width="${x1-x0+8}" height="12" fill="#000" opacity=".18"/>`)+`<path d="${d}" fill="none" stroke="${OL}" stroke-width="2"/>`+L(`M${x0+2} ${y0+2} H${x1-2}`,'#fff',1.4,.5)}
 if(b.kind==='garage'){s+=RC(10,rh+6,W-20,fh-6,'#6a7276',1,2);for(let y=rh+10;y<H-2;y+=4)s+=L(`M12 ${y} H${W-12}`,'#4a5054',1.2);s+=RC(W/2-8,H-9,16,4,'#3a3f42',1,1)}
 if(b.kind==='garage'||b.kind==='fence'||b.kind==='taller')s+=`<g transform="translate(${b.kind==='garage'?14:W-58} ${rh+8}) scale(.75)">${graffiti(hs)}</g>`;
 return s}

/* ===================== coches (de frente a +x) ===================== */
const CARM={sedan:{r:9,ws:4,cab:20},brisa:{r:11,ws:3,cab:17},furgon:{r:5,ws:12,cab:0},tosco:{r:6,ws:5,cab:20},rayo:{r:12,ws:2,cab:14}};
function car(m,col,Lc,Wc){const hl=Lc/2,hw=Wc/2,C=tone(col),M=CARM[m]||CARM.sedan,ox=hl+6,oy=hw+7,X=x=>x+ox,Y=y=>y+oy,r=M.r;
 let s='';const big=m==='tosco',ww=big?14:12,wh=big?6:5;
 for(const[x,y]of[[-hl+6,-hw-wh+3],[hl-6-ww,-hw-wh+3],[-hl+6,hw-3],[hl-6-ww,hw-3]])s+=RC(X(x),Y(y),ww,wh,'#18191b',2,1.4)+L(`M${X(x+2)} ${Y(y+wh/2)} H${X(x+ww-2)}`,'#5a6064',1.2);
 const body=`M${X(-hl+r)} ${Y(-hw)} H${X(hl-r)} C${X(hl-r*.3)} ${Y(-hw)} ${X(hl)} ${Y(-hw+r*.3)} ${X(hl)} ${Y(-hw+r)} V${Y(hw-r)} C${X(hl)} ${Y(hw-r*.3)} ${X(hl-r*.3)} ${Y(hw)} ${X(hl-r)} ${Y(hw)} H${X(-hl+r)} C${X(-hl+r*.3)} ${Y(hw)} ${X(-hl)} ${Y(hw-r*.3)} ${X(-hl)} ${Y(hw-r)} V${Y(-hw+r)} C${X(-hl)} ${Y(-hw+r*.3)} ${X(-hl+r*.3)} ${Y(-hw)} ${X(-hl+r)} ${Y(-hw)}Z`;
 const mirx=m==='furgon'?hl-14:M.ws+2;
 s+=`<ellipse cx="${X(mirx)}" cy="${Y(-hw-2)}" rx="3" ry="2.2" fill="${C.s}" stroke="${OL}" stroke-width="1.2"/><ellipse cx="${X(mirx)}" cy="${Y(hw+2)}" rx="3" ry="2.2" fill="${C.s}" stroke="${OL}" stroke-width="1.2"/>`;
 s+=`<path d="${body}" fill="${C.b}"/>`+clip(`<path d="${body}"/>`,`<rect x="0" y="${Y(hw*.3)}" width="${Lc+12}" height="${hw}" fill="${C.s}"/><rect x="0" y="${Y(hw-3.5)}" width="${Lc+12}" height="6" fill="${C.d}"/><rect x="0" y="0" width="${Lc+12}" height="${Y(-hw*.55)}" fill="${C.h}" opacity=".7"/>`)+`<path d="${body}" fill="none" stroke="${OL}" stroke-width="2"/>`;
 const glass='#2c4656',gh='#8fb8cc';
 if(m==='furgon'){s+=P(`M${X(hl-16)} ${Y(-hw+3)} L${X(hl-7)} ${Y(-hw+5)} L${X(hl-7)} ${Y(hw-5)} L${X(hl-16)} ${Y(hw-3)}Z`,glass,1.4)+L(`M${X(hl-13)} ${Y(-hw+6)} L${X(hl-10)} ${Y(-2)}`,gh,1.8,.8);
  s+=RC(X(-hl+3),Y(-hw+3),Lc-21,Wc-6,C.h,3,1.6);for(let i=1;i<6;i++){const x=-hl+3+i*(Lc-21)/6;s+=L(`M${X(x)} ${Y(-hw+5)} V${Y(hw-5)}`,C.s,1.2)}}
 else{const fx=M.ws,cab=M.cab;
  s+=P(`M${X(fx+9)} ${Y(-hw+4)} C${X(fx+11)} ${Y(-2)} ${X(fx+11)} ${Y(2)} ${X(fx+9)} ${Y(hw-4)} L${X(fx)} ${Y(hw-6)} L${X(fx)} ${Y(-hw+6)}Z`,glass,1.4)+L(`M${X(fx+6)} ${Y(-hw+6)} L${X(fx+2)} ${Y(-3)}`,gh,1.8,.85);
  s+=RC(X(fx-cab),Y(-hw+5),cab,Wc-10,m==='rayo'?C.s:C.h,4,1.6)+L(`M${X(fx-cab+3)} ${Y(-hw+8)} H${X(fx-3)}`,'#fff',1.4,.45);
  s+=P(`M${X(fx-cab)} ${Y(-hw+6)} L${X(fx-cab-6)} ${Y(-hw+5)} L${X(fx-cab-6)} ${Y(hw-5)} L${X(fx-cab)} ${Y(hw-6)}Z`,glass,1.4);
  s+=RC(X(fx-cab+1),Y(-hw+1.6),cab-2,3,glass,1,1)+RC(X(fx-cab+1),Y(hw-4.6),cab-2,3,glass,1,1);
  s+=L(`M${X(fx-cab*.45)} ${Y(-hw+.8)} V${Y(-hw+4)} M${X(fx-cab*.45)} ${Y(hw-4)} V${Y(hw-.8)}`,OL,1.2,.8)}
 s+=L(`M${X(hl-13)} ${Y(-hw+4)} C${X(hl-7)} ${Y(-3)} ${X(hl-7)} ${Y(3)} ${X(hl-13)} ${Y(hw-4)}`,C.d,1.2,.6);
 if(m==='rayo')s+=RC(X(-hl),Y(-3.5),Lc,2.6,'#f4f1ea',0,0)+RC(X(-hl),Y(1),Lc,2.6,'#f4f1ea',0,0)+RC(X(-hl-2),Y(-hw+1),5,Wc-2,'#141617',1.5,1.4)+L(`M${X(hl-18)} ${Y(-hw+5)} l4 2 M${X(hl-18)} ${Y(hw-5)} l4 -2`,OL,1.4);
 if(m==='tosco')s+=CI(X(-hl-3),Y(0),6.5,'#18191b',1.6)+CI(X(-hl-3),Y(0),3,'#5a6064',1)+L(`M${X(-hl+8)} ${Y(-hw+6)} H${X(0)} M${X(-hl+8)} ${Y(hw-6)} H${X(0)}`,'#2a2e30',2)+RC(X(hl-1),Y(-hw+4),4,Wc-8,'#2a2e30',1,1.4);
 if(m==='brisa')s+=CI(X(-hl+10),Y(-3),3,C.h,0);
 s+=RC(X(hl-4.5),Y(-hw+3),4,6.5,'#fff6c2',1.6,1.2)+RC(X(hl-4.5),Y(hw-9.5),4,6.5,'#fff6c2',1.6,1.2)+RC(X(-hl+.5),Y(-hw+3),3,5.5,'#e8442e',1,1.2)+RC(X(-hl+.5),Y(hw-8.5),3,5.5,'#e8442e',1,1.2);
 return s}

/* ===================== muebles del escondite (vista cenital 3/4) ===================== */
const FN={
 alfombra:(W,H)=>RC(5,5,W-10,H-10,'#7a2a2a',6,2)+RC(11,11,W-22,H-22,'none',4,0)+L(`M13 13 H${W-13} V${H-13} H13Z`,'#ffc21a',2)+L(`M20 20 H${W-20} V${H-20} H20Z`,'#e2a63a',1.4,.7)+`<path d="M${W/2} 24 L${W/2+16} ${H/2} L${W/2} ${H-24} L${W/2-16} ${H/2}Z" fill="#a83a2a" stroke="#ffc21a" stroke-width="1.4"/>`+[...Array(9)].map((_,i)=>L(`M${8+i*(W-16)/8} 5 V1 M${8+i*(W-16)/8} ${H-5} V${H-1}`,'#e2c27a',1.4)).join(''),
 redonda:(W,H)=>`<ellipse cx="${W/2}" cy="${H/2}" rx="${W/2-5}" ry="${H/2-5}" fill="#2f4f7a" stroke="${OL}" stroke-width="2"/>`+[12,22,30].map(k=>`<ellipse cx="${W/2}" cy="${H/2}" rx="${W/2-k}" ry="${H/2-k}" fill="none" stroke="${k===22?'#7ab8e8':'#e2c27a'}" stroke-width="2"/>`).join(''),
 sofa:(W,H)=>box(3,4,W-6,H-6,'#3a6a5a',{front:8,r:6})+box(3,4,W-6,13,'#2e564a',{front:5,r:5})+box(3,4,11,H-6,'#2e564a',{front:8,r:5})+box(W-14,4,11,H-6,'#2e564a',{front:8,r:5})+[0,1,2].map(k=>RC(15+k*(W-30)/3,18,(W-30)/3-2,H-28,'#4a7e6c',5,1.6)).join('')+CI(26,26,3,'#e2c27a',1)+CI(W-26,26,3,'#e87aa8',1),
 sillon:(W,H)=>box(5,5,W-10,H-10,'#8a4a2a',{front:8,r:6})+box(5,5,W-10,11,'#6b3a20',{front:4,r:5})+box(5,5,8,H-10,'#6b3a20',{front:8,r:4})+box(W-13,5,8,H-10,'#6b3a20',{front:8,r:4})+RC(14,17,W-28,H-28,'#a05a32',5,1.6),
 puf:(W,H)=>`<ellipse cx="${W/2}" cy="${H/2+4}" rx="${W/2-9}" ry="${H/2-11}" fill="#b05a88" stroke="${OL}" stroke-width="2"/><ellipse cx="${W/2}" cy="${H/2-1}" rx="${W/2-9}" ry="${H/2-13}" fill="#e87aa8" stroke="${OL}" stroke-width="2"/>`+CI(W/2,H/2-1,3,'#b05a88',1)+L(`M${W/2-10} ${H/2-8} C${W/2-6} ${H/2-11} ${W/2} ${H/2-12} ${W/2+4} ${H/2-11}`,'#f8c0d8',2.4),
 mesa:(W,H)=>box(6,9,W-12,H-16,'#8a6a42',{front:6,r:3})+RC(14,14,16,11,'#efebe2',1.5,1.4)+L('M16 17 H28 M16 20 H25','#8a8478',1)+CI(W-24,H/2-2,5.5,'#efebe2',1.4)+CI(W-24,H/2-2,3,'#6a3a20',0),
 tele:(W,H)=>box(4,H-24,W-8,20,'#4a3c32',{front:7,r:2})+RC(W/2-16,H-17,10,4,'#2a201a',1,1)+RC(W/2+6,H-17,10,4,'#2a201a',1,1)+RC(10,4,W-20,22,'#141617',2,2)+RC(13,7,W-26,16,'#2a4a7a',1,0)+`<path d="M15 21 L28 8 L36 8 L23 21Z" fill="#8ab8e8" opacity=".4"/>`+RC(W/2-4,26,8,4,'#2a2e30',1,1.2),
 estanteria:(W,H)=>{const cl=['#b8342a','#3a7bd5','#ffc21a','#45a84a','#efebe2','#7a3a8a'],bw=(W-16)/10;return box(3,3,W-6,H-10,'#6b4f3a',{front:6,r:2})+[...Array(10)].map((_,k)=>RC(8+k*bw,8+(k%3)*2,bw-1.5,H-24-(k%3)*2,cl[k%6],1,1.2)).join('')+L(`M6 ${H-15} H${W-6}`,'#4a3424',2)},
 lampara:(W,H)=>`<ellipse cx="${W/2}" cy="${H/2+12}" rx="9" ry="3.5" fill="#2a2e30" stroke="${OL}" stroke-width="1.6"/>`+RC(W/2-1.5,H/2-6,3,18,'#4a5054',1,1.2)+P(`M${W/2-14} ${H/2-4} L${W/2-9} ${H/2-18} L${W/2+9} ${H/2-18} L${W/2+14} ${H/2-4}Z`,'#f4e2b0',2)+`<path d="M${W/2+4} ${H/2-18} L${W/2+9} ${H/2-18} L${W/2+14} ${H/2-4} L${W/2+6} ${H/2-4}Z" fill="#d8c08a"/>`,
 planta:(W,H)=>P(`M${W/2-11} ${H/2+2} L${W/2+11} ${H/2+2} L${W/2+8} ${H/2+18} L${W/2-8} ${H/2+18}Z`,'#a0583a',2)+RC(W/2-12,H/2,24,5,'#c06a44',2,1.6)+blobTree(W/2,H/2-6,[[0,0,9],[-8,2,6],[8,2,6],[-4,-7,6],[5,-7,6]],TREEC[0]),
 nevera:(W,H)=>box(7,3,W-14,H-6,'#e8ecee',{front:9,r:4})+L(`M9 ${H*.4} H${W-9}`,'#b8c0c4',1.6)+RC(W-15,10,3,10,'#8a9194',1,1)+RC(W-15,H*.4+4,3,8,'#8a9194',1,1)+RC(11,8,8,6,'#ffc21a',1,1)+CI(23,11,2.4,'#e8442e',1),
 acuario:(W,H)=>box(4,6,W-8,H-10,'#2a5a7a',{front:8,r:3})+RC(8,9,W-16,H-24,'#3ab0c8',2,1.4)+`<path d="M8 ${H-20} C${W*.3} ${H-24} ${W*.6} ${H-18} ${W-8} ${H-22} V${H-15} H8Z" fill="#d8c08a"/>`+[[.3,.38],[.62,.55],[.8,.32]].map(([a,b2],i)=>`<path d="M${W*a-6} ${H*b2} C${W*a-2} ${H*b2-5} ${W*a+4} ${H*b2-4} ${W*a+6} ${H*b2} C${W*a+4} ${H*b2+4} ${W*a-2} ${H*b2+5} ${W*a-6} ${H*b2}Z M${W*a-6} ${H*b2} l-4 -3 v6z" fill="${['#f28c28','#ffc21a','#e87aa8'][i]}" stroke="${OL}" stroke-width="1"/>`).join('')+L(`M14 ${H-18} C12 ${H-26} 16 ${H-30} 14 ${H-36} M${W-22} ${H-18} C${W-24} ${H-28} ${W-20} ${H-32} ${W-22} ${H-38}`,'#45a84a',2.4)+[...Array(4)].map((_,i)=>CI(W*.45+i*3,14+i*5,1.4,'#e8f6ff',.6)).join(''),
 recreativa:(W,H)=>box(5,3,W-10,H-6,'#7a3a8a',{front:10,r:3})+RC(9,6,W-18,16,'#141617',2,1.6)+RC(11,8,W-22,12,'#45a84a',1,0)+L(`M14 16 L18 12 L22 15 L26 10`,'#c8ff8a',1.4)+RC(9,24,W-18,10,'#5a2a6a',1,1.2)+CI(16,29,3.4,'#e8442e',1.2)+CI(W-16,29,3.4,'#ffc21a',1.2)+RC(W/2-1,25,2,6,'#141617',1,0)+CI(W/2,25,2.4,'#e8442e',.8),
 mesita:(W,H)=>box(8,8,W-16,H-14,'#8a6a42',{front:7,r:3})+RC(W/2-3,H-13,6,2.5,'#e0a82a',1,.8)+`<ellipse cx="${W/2}" cy="${H/2-2}" rx="7" ry="6" fill="#f4e2b0" stroke="${OL}" stroke-width="1.6"/>`,
 comoda:(W,H)=>box(4,6,W-8,H-10,'#7a5a3a',{front:12,r:3})+L(`M${W/2} ${H-16} V${H-5}`,OL,1.2)+RC(W/2-12,H-12,6,3,'#e0a82a',1,1)+RC(W/2+6,H-12,6,3,'#e0a82a',1,1)+RC(12,10,16,10,'#efebe2',1,1.2)+CI(W-18,15,4,'#3e7a44',1.2),
 toallero:(W,H)=>RC(6,8,W-12,5,'#a8b0b2',2,1.6)+P(`M11 12 H${W-11} V${H-10} C${W-14} ${H-6} 14 ${H-6} 11 ${H-10}Z`,'#3ab0c8',1.8)+L(`M11 ${H-16} H${W-11} M11 ${H-13} H${W-11}`,'#f4f1ea',1.6),
 alfombrilla:(W,H)=>RC(6,10,W-12,H-20,'#e87aa8',8,1.8)+RC(10,14,W-20,H-28,'none',6,0)+L(`M12 16 H${W-12} V${H-16} H12Z`,'#fff',1.4,.8),
 pesas:(W,H)=>box(14,14,W-28,H-26,'#2a2e30',{front:5,r:3})+RC(4,6,8,H-12,'#6d7376',2,1.6)+RC(W-12,6,8,H-12,'#6d7376',2,1.6)+RC(10,H/2-2,W-20,4,'#cfd6d8',1,1.2),
 diana:(W,H)=>CI(W/2,H/2,16,'#1b1d1e',2)+CI(W/2,H/2,13,'#efebe2',1)+CI(W/2,H/2,9,'#e8442e',1)+CI(W/2,H/2,5,'#efebe2',1)+CI(W/2,H/2,2.2,'#45a84a',.8)+L(`M${W/2+3} ${H/2-2} l8 -6`,'#ffc21a',1.6),
 comedor:(W,H)=>box(8,8,W-16,H-16,'#8a6a42',{front:7,r:6})+L(`M14 ${H/2-3} H${W-14}`,'#6a4a2a',1,.6)+CI(W/2,H/2-4,11,'#efebe2',1.6)+CI(W/2,H/2-4,6,'#45a84a',0)+CI(W/2-3,H/2-7,2,'#e8442e',0)+CI(22,22,6,'#efebe2',1.2)+CI(W-22,H-30,6,'#efebe2',1.2),
 silla:(W,H)=>box(12,10,W-24,H-20,'#6b4f3a',{front:5,r:3})+box(12,8,W-24,6,'#4a3424',{front:2,r:2})+RC(16,16,W-32,H-32,'#8a6a42',2,1.2),
 isla:(W,H)=>box(4,6,W-8,H-10,'#d8d4ca',{front:10,r:3})+RC(10,11,18,12,'#a8b0b2',2,1.4)+RC(12,13,14,8,'#7ab8e8',1,0)+CI(W-22,17,5.5,'#e0a82a',1.4)+RC(W/2-6,13,14,9,'#a8682a',2,1.2)};
/* piezas fijas del escondite */
const FIX={
 cama:(W,H)=>box(2,2,W-4,H-4,'#4a3424',{front:8,r:4})+RC(5,26,W-10,H-38,'#2f4f7a',5,1.8)+clip(`<rect x="5" y="26" width="${W-10}" height="${H-38}" rx="5"/>`,[0,1,2,3,4].map(k=>RC(5,34+k*12,W-10,3,'#24405f',0,0)).join('')+`<rect x="${W-26}" y="26" width="24" height="${H}" fill="#24405f" opacity=".5"/>`)+RC(12,7,(W-28)/2,16,'#efebe2',6,1.6)+RC(16+(W-28)/2,7,(W-28)/2,16,'#efebe2',6,1.6)+P(`M5 30 C${W/2} 38 ${W/2} 22 ${W-5} 30`,'none',0)+L(`M7 30 C${W*.4} 36 ${W*.6} 24 ${W-7} 30`,'#7ab8e8',2,.6),
 colchon:(W,H)=>RC(3,9,W-6,H-14,'#8a9194',6,2)+RC(8,13,24,H-22,'#efebe2',6,1.6)+P(`M34 12 H${W-6} V${H-6} H38 C34 ${H-10} 36 18 34 12Z`,'#6b7a5a',1.6)+L(`M40 18 C50 22 60 20 ${W-10} 24`,'#8a9a72',1.6,.7),
 escritorio:(W,H,n)=>box(2,3,W-4,H-7,'#4a3c32',{front:9,r:2})+RC(18,4,W-36,24,'#141617',2,2)+RC(21,7,W-42,17,n?'#2a5ab5':'#2a7a4a',1,0)+L(`M24 12 H${W/2} M24 16 H${W/2+10} M24 20 H${W/2-6}`,'#c8ffd8',1.2,.7)+RC(W/2-4,28,8,4,'#2a2e30',1,1)+RC(26,32,W-52,6,'#2a2e30',1.5,1.2)+`<ellipse cx="${W-22}" cy="35" rx="4" ry="5" fill="#2a2e30" stroke="${OL}" stroke-width="1.2"/>`+CI(14,14,5,'#efebe2',1.4)+CI(14,14,3,'#6a3a20',0),
 silla_pc:(W,H)=>CI(W/2,H/2+6,10,'#2a2e30',1.8)+CI(W/2,H/2+4,7,'#3e4549',0),
 armario:(W,H)=>box(2,2,W-6,H-4,'#5a3e2a',{front:10,r:2})+RC(6,6,W-14,H/2-10,'#7a5a3a',1,1.4)+RC(6,H/2,W-14,H/2-16,'#7a5a3a',1,1.4)+RC(W-14,H/2-12,3,8,'#e0a82a',1,1)+RC(W-14,H/2+3,3,8,'#e0a82a',1,1)+L(`M9 10 L${W-13} ${H/2-8}`,'#9a7a52',1.4,.6),
 mesa_craft:(W,H)=>box(3,6,W-6,H-9,'#7a5a3a',{front:9,r:2})+L(`M5 ${H/2} H${W-5}`,'#5a3e2a',1,.6)+RC(10,11,26,6,'#8a9194',1,1.2)+RC(34,11,10,6,'#3a2a20',1,1.2)+RC(12,22,16,5,'#6d7376',1,1)+RC(18,18,4,13,'#6d7376',1,1)+box(50,10,14,22,'#3a3f42',{front:4,r:2})+RC(70,14,18,12,'#8a6a42',2,1.2)+L('M73 18 H85 M73 22 H82','#5a3e2a',1.2),
 botiquin:(W,H)=>box(8,2,W-16,H-18,'#efebe2',{front:6,r:3})+RC(W/2-3,7,6,16,'#e8442e',1,0)+RC(W/2-8,12,16,6,'#e8442e',1,0),
 lavabo:(W,H)=>`<path d="M6 6 H${W-6} V${H-16} C${W-6} ${H-8} 6 ${H-8} 6 ${H-16}Z" fill="#f4f6f7" stroke="${OL}" stroke-width="2"/>`+`<ellipse cx="${W/2}" cy="${H/2-1}" rx="13" ry="9" fill="#bcd8e4" stroke="${OL}" stroke-width="1.4"/>`+RC(W/2-2,4,4,10,'#8a9194',1,1.2)+L(`M${W/2-6} ${H/2-4} C${W/2-2} ${H/2-7} ${W/2+3} ${H/2-7} ${W/2+6} ${H/2-5}`,'#fff',1.6,.8),
 vater:(W,H)=>box(10,3,W-20,13,'#f4f6f7',{front:4,r:3})+`<ellipse cx="${W/2}" cy="${H/2+6}" rx="12" ry="14" fill="#f4f6f7" stroke="${OL}" stroke-width="2"/><ellipse cx="${W/2}" cy="${H/2+7}" rx="7" ry="9" fill="#bcd8e4"/>`,
 banera:(W,H)=>RC(3,4,W-6,H-8,'#f4f6f7',14,2)+RC(10,10,W-20,H-20,'#7ab8e8',10,1.4)+L(`M20 16 C40 12 60 18 80 14`,'#d8f0ff',2,.8)+RC(5,H/2-3,8,6,'#8a9194',1,1.2)+CI(W-30,H/2,4,'#ffc21a',1),
 fogones:(W,H)=>box(3,3,W-6,H-8,'#2a2e30',{front:8,r:2})+[[14,13],[34,13],[14,27],[34,27]].map(([a,b2])=>CI(a,b2,6,'#3e4549',1.4)+CI(a,b2,3,'#e8442e',0)).join(''),
 fregadero:(W,H)=>box(3,3,W-6,H-8,'#cfd6d8',{front:8,r:2})+RC(10,10,W-20,H-26,'#7ab8e8',3,1.4)+RC(W/2-2,4,4,9,'#8a9194',1,1.2),
 escape:()=>''};

/* ===================== tiendas: expositores y mostrador ===================== */
function shelf(col,empty,kind){const c=empty?'#3d4345':col;
 if(kind==='K')return box(8,6,32,26,'#1e2224',{front:6})+RC(12,10,24,10,empty?'#3d4345':'#45a84a',1,1.2)+L('M14 15 H24','#c8ff8a',1.2,empty?0:.9)+RC(14,26,20,4,'#3a3f42',1,1);
 return box(3,5,42,38,'#3a3226',{front:7,r:2})+RC(6,8,36,24,empty?'#262a2c':'#5a6a72',1,1.4)+(empty?'':[0,1,2].map(i=>RC(9+i*11,12+(i%2)*3,9,14-(i%2)*3,c,2,1.2)+L(`M${10+i*11} ${14+(i%2)*3} h4`,'#fff',1.2,.6)).join(''))+`<path d="M8 30 L20 9 L26 9 L14 30Z" fill="#e8f6ff" opacity=".18"/>`}
const counter=()=>box(0,4,48,40,'#6d5640',{front:10,r:0})+L('M2 8 H46','#8a7058',2.4,.9)+L('M0 22 H48','#5a4632',1,.4);
const register=()=>box(10,4,28,26,'#2a2e30',{front:6})+RC(13,7,22,9,'#45a84a',1,1)+L('M15 11 H28','#c8ff8a',1.4)+RC(14,20,20,4,'#3e4549',1,1);
const rack=()=>box(4,6,40,36,'#2a2e30',{front:6})+RC(8,10,32,6,'#3d4345',1,1)+RC(8,20,32,6,'#3d4345',1,1);

window.ART={get,draw,tone,tree,pine,bush,rock,lamp,bench,bin,hydrant,flowers,building,car,FN,FIX,shelf,counter,register,rack,
 ready:keys=>Promise.all(keys.map(k=>(CACHE.get(k)||{}).p).filter(Boolean))};

/* ===================== playa, calle y decoración ===================== */
function palm(v){const G=TREEC[(v+1)%4];let s=P('M22 52 C20 40 22 28 28 18 L32 19 C27 30 26 42 28 52Z','#8a6a42',1.6)+L('M23 46 L27 45 M23 40 L27 39 M24 34 L28 33 M25 28 L29 27','#5a4228',1.2);
 for(const[a,l]of[[-150,26],[-110,22],[-60,26],[-20,24],[-180,20],[20,18]]){const r=a*Math.PI/180,x2=30+Math.cos(r)*l,y2=18+Math.sin(r)*l*.7+8,mx=30+Math.cos(r)*l*.5,my=18+Math.sin(r)*l*.4-6;
  s+=P(`M30 18 Q${mx} ${my-4} ${x2} ${y2} Q${mx+2} ${my+4} 30 20Z`,G[0],1.6)+L(`M30 19 Q${mx} ${my} ${x2} ${y2}`,G[2],1.2,.8)}
 return s+CI(29,20,3.2,'#6a4a2a',1.2)+CI(33,21,3,'#6a4a2a',1.2)}
function umbrella(v){const c=['#e8442e','#3a7bd5','#ffc21a','#45a84a'][v%4];let s=`<ellipse cx="22" cy="40" rx="16" ry="5" fill="#000" opacity=".22"/>`+RC(21,22,2,18,'#efe9df',1,1.2);
 let d='M2 22 C4 8 40 8 42 22';for(let i=0;i<6;i++)d+=` Q${42-i*6.7-3.3} ${25} ${42-(i+1)*6.7} 22`;s+=`<path d="${d}Z" fill="${c}" stroke="${OL}" stroke-width="1.8"/>`;
 for(let i=0;i<6;i+=2)s+=`<path d="M22 10 L${2+i*6.7} 22 L${2+(i+1)*6.7} 22Z" fill="#f4efe6" opacity=".9"/>`;return s+L('M10 14 C16 10 22 9 28 10','#fff',1.6,.6)}
function towel(v){const c=['#e87aa8','#3ab0c8','#ffc21a','#b05ac8'][v%4];return RC(2,2,18,30,c,2,1.6)+[8,14,20,26].map(y=>L(`M3 ${y} H19`,'#f4efe6',2,.9)).join('')}
function manhole(){return CI(9,9,8,'#3a3d40',1.6)+CI(9,9,6,'#2c2f31',0)+L('M4 7 H14 M4 11 H14 M7 4 V14 M11 4 V14','#45494c',1.2)}
function graffiti(v){const c=[['#e8442e','#ffc21a'],['#2de2e6','#ff3d8b'],['#45a84a','#efebe2'],['#b05ac8','#ffc21a']][v%4];
 return`<path d="M4 18 C6 6 14 4 18 12 C20 4 28 4 30 12 C32 6 40 6 42 14 C44 22 36 26 30 20 C26 26 16 26 12 20 C8 24 2 24 4 18Z" fill="${c[0]}" stroke="${OL}" stroke-width="1.6"/>`+L('M10 14 C14 10 18 14 22 12 C26 10 30 14 36 12',c[1],2.2)+CI(40,6,2,c[1],0)+CI(44,10,1.4,c[0],0)}
function neonSign(t,c){const w=t.length*9+16;return`<rect x="1" y="1" width="${w-2}" height="20" rx="5" fill="#141217" stroke="${OL}" stroke-width="2"/><text x="${w/2}" y="15.5" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" fill="none" stroke="${c}" stroke-width="3" opacity=".35">${t}</text><text x="${w/2}" y="15.5" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff" stroke="${c}" stroke-width="1">${t}</text>`}
function poster(v){const c=[['#e8442e','#ffc21a'],['#2a4a7a','#2de2e6'],['#3e6b3a','#efebe2'],['#7a3a8a','#ff3d8b']][v%4];return RC(1,1,20,26,c[0],1,1.6)+CI(11,11,5,c[1],1)+L('M5 20 H17 M5 23 H13',c[1],1.6)}
function mannequin(top,legs){return`<ellipse cx="14" cy="44" rx="10" ry="3" fill="#000" opacity=".3"/>`+RC(12,36,4,8,'#8a9194',1,1)+P('M5 20 C5 14 23 14 23 20 L22 34 L6 34Z',top,1.6)+P('M6 30 L22 30 L21 38 L7 38Z',legs,1.4)+CI(14,10,5.5,'#d8d0c4',1.6)}
function salonChair(){return`<ellipse cx="22" cy="42" rx="12" ry="4" fill="#000" opacity=".3"/>`+RC(19,30,6,10,'#8a9194',1,1.4)+box(8,10,28,22,'#1b1d1e',{front:6,r:6})+RC(12,13,20,12,'#2a2e30',4,0)+RC(6,14,5,14,'#3a3f42',2,1.2)+RC(33,14,5,14,'#3a3f42',2,1.2)}
function mirror(){return RC(6,2,32,22,'#c8a060',4,2)+RC(9,5,26,16,'#bcd8e4',2,0)+`<path d="M12 18 L22 6 L27 6 L17 18Z" fill="#fff" opacity=".5"/>`+[10,18,26,34].map(x=>CI(x,3,1.6,'#fff6c2',.6)).join('')}
function plantTall(){return P('M10 28 L26 28 L24 44 L12 44Z','#3a3f42',1.6)+blobTree(18,16,[[0,4,8],[-7,6,6],[7,6,6],[-4,-4,6],[4,-6,6],[0,-10,5]],TREEC[0])}
function screenWall(c){return RC(2,2,40,24,'#141617',2,2)+RC(5,5,34,18,c,1,0)+L('M8 18 L16 10 L22 14 L30 7 L36 12','#fff',1.4,.7)}
Object.assign(window.ART,{palm,umbrella,towel,manhole,graffiti,neonSign,poster,mannequin,salonChair,mirror,plantTall,screenWall});

/* solar vacío y vallado (antes de construir el garaje) */
function lot(W,H){let s=`<rect x="2" y="2" width="${W-4}" height="${H-4}" fill="#8a7a5a"/>`;
 for(let i=0;i<9;i++)s+=`<ellipse cx="${10+(i*37)%(W-20)}" cy="${12+(i*53)%(H-24)}" rx="${10+(i*7)%14}" ry="${6+(i*5)%8}" fill="${i%2?'#7a6a4c':'#9a8a66'}" opacity=".7"/>`;
 for(let i=0;i<40;i++)s+=`<circle cx="${6+(i*29)%(W-12)}" cy="${6+(i*17)%(H-12)}" r="${i%3?1:1.6}" fill="${i%2?'#5a4e3a':'#b8a882'}"/>`;
 for(const[x,y]of[[20,24],[W-30,40],[40,H-30],[W-40,H-26],[W/2,H/2]])s+=L(`M${x} ${y} l-3 -7 M${x} ${y} l0 -8 M${x} ${y} l3 -7`,'#4a6a32',1.8);
 s+=`<g transform="translate(${W-44} ${H/2-6}) scale(.8)">${rock()}</g>`;
 // valla
 const post=(x,y)=>RC(x-2,y-6,4,9,'#6a5038',1,1.2);let f='';
 for(let x=4;x<=W-4;x+=14){f+=post(x,6)+post(x,H-6)}for(let y=6;y<=H-6;y+=14){f+=post(4,y)+post(W-4,y)}
 const wire=`M4 4 H${W-4} V${H-6} H4 Z`;
 return s+L(wire,'#2a1a1f',3)+L(wire,'#b8b4a6',1.4)+L(`M4 8 H${W-4} M4 ${H-2} H${W-4}`,'#9a968a',1,.7)+f}
Object.assign(window.ART,{lot});

/* crucero atracado, visto desde arriba (proa a la derecha) */
function ship(W,H){const hull=`M14 ${H*.2} C40 6 ${W*.6} 4 ${W-90} 6 C${W-40} 8 ${W-8} ${H*.35} ${W-4} ${H/2} C${W-8} ${H*.65} ${W-40} ${H-8} ${W-90} ${H-6} C${W*.6} ${H-4} 40 ${H-6} 14 ${H*.8} C6 ${H*.6} 6 ${H*.4} 14 ${H*.2}Z`;
 let s=`<path d="${hull}" fill="#000" opacity=".25" transform="translate(8 10)"/>`+`<path d="${hull}" fill="#f4f1ea" stroke="${OL}" stroke-width="3"/>`
  +clip(`<path d="${hull}"/>`,`<rect x="0" y="${H*.62}" width="${W}" height="${H}" fill="#d8d4ca"/><rect x="0" y="${H-24}" width="${W}" height="30" fill="#2f4f7a"/><rect x="0" y="${H-30}" width="${W}" height="6" fill="#e8442e"/><rect x="0" y="0" width="${W}" height="16" fill="#2f4f7a"/><rect x="0" y="16" width="${W}" height="4" fill="#e8442e"/>`);
 s+=`<path d="${hull}" fill="none" stroke="${OL}" stroke-width="3"/>`;
 // cubierta de madera
 const dk=`M60 34 H${W-150} C${W-110} 36 ${W-80} 60 ${W-76} ${H/2} C${W-80} ${H-60} ${W-110} ${H-36} ${W-150} ${H-34} H60Z`;
 s+=`<path d="${dk}" fill="#b8905a" stroke="${OL}" stroke-width="2"/>`+clip(`<path d="${dk}"/>`,[...Array(Math.ceil(H/8))].map((_,i)=>L(`M40 ${30+i*8} H${W-60}`,'#8a6a42',1,.6)).join(''));
 // superestructura blanca por bloques
 const blk=(x,y,w,h)=>box(x,y,w,h,'#efebe2',{front:8,r:6})+[...Array(Math.floor((w-16)/14))].map((_,i)=>RC(x+10+i*14,y+h-17,8,6,'#2c4656',1,0)).join('');
 s+=blk(90,48,W*.42,H-100)+blk(110,62,W*.32,H-128);
 // piscina
 s+=RC(W*.56,H/2-22,70,44,'#3ab0c8',10,2)+L(`M${W*.56+10} ${H/2-8} C${W*.56+30} ${H/2-14} ${W*.56+50} ${H/2-2} ${W*.56+62} ${H/2-8}`,'#bfeaf4',2,.8);
 for(let i=0;i<4;i++)s+=RC(W*.56+i*18,H/2+30,12,22,['#e8442e','#ffc21a','#3a7bd5','#45a84a'][i],3,1.4);
 // chimenea, puente de mando, botes salvavidas y antenas
 s+=`<ellipse cx="${W*.34}" cy="${H/2}" rx="30" ry="22" fill="#e8442e" stroke="${OL}" stroke-width="2.4"/><ellipse cx="${W*.34}" cy="${H/2}" rx="20" ry="14" fill="#1b1d1e"/><path d="M${W*.34-30} ${H/2-6} H${W*.34+30}" stroke="#2f4f7a" stroke-width="6"/>`;
 s+=box(W-210,H/2-40,70,80,'#efebe2',{front:10,r:8})+RC(W-150,H/2-34,10,68,'#2c4656',4,1.6);
 for(const x of[120,180,240,300,W-260])for(const y of[22,H-38])s+=`<ellipse cx="${x}" cy="${y+8}" rx="20" ry="8" fill="#f28c28" stroke="${OL}" stroke-width="2"/><path d="M${x-14} ${y+8} H${x+14}" stroke="#a85a18" stroke-width="2"/>`;
 s+=CI(W-185,H/2,9,'#cfd6d8',1.8)+L(`M${W-185} ${H/2} L${W-160} ${H/2-24}`,OL,2)+CI(W-160,H/2-24,3,'#e8442e',1);
 s+=`<text x="${W*.5}" y="${H-10}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="15" fill="#f4f1ea" letter-spacing="3">CRUCERO ÁMBAR</text>`;
 return s}
function bunk(e){return box(4,4,40,38,'#6b4f3a',{front:6,r:3})+RC(8,8,32,24,e?'#5a5f62':'#2f4f7a',3,1.4)+RC(10,9,12,8,'#efebe2',3,1.2)+(e?'':RC(28,22,10,8,'#c8b070',1,1.2)+CI(33,26,1.6,'#2a1a1f',0))}
function consoleArt(e){return box(2,10,44,32,'#2a2e30',{front:8,r:3})+[0,1,2].map(i=>RC(5+i*14,4,12,12,e?'#1b1d1e':['#2a5ab5','#2a7a4a','#7a3a8a'][i],1.5,1.4)).join('')+RC(8,22,32,6,'#3e4549',1,1)+[0,1,2,3].map(i=>CI(12+i*8,34,2,e?'#3e4549':['#e8442e','#45a84a','#ffc21a','#3a7bd5'][i],0)).join('')}
function vault(e){return RC(3,3,42,42,'#5a6268',4,2.4)+CI(24,24,15,e?'#3a3f42':'#8a9194',2.4)+CI(24,24,6,'#cfd6d8',1.6)+[0,60,120,180,240,300].map(a=>{const r=a*Math.PI/180;return L(`M${24+Math.cos(r)*6} ${24+Math.sin(r)*6} L${24+Math.cos(r)*13} ${24+Math.sin(r)*13}`,OL,2.4)}).join('')+(e?L('M8 8 L40 40 M40 8 L8 40','#e8442e',3,.6):'')}
Object.assign(window.ART,{ship,bunk,console:consoleArt,vault});
/* farola tirada por un coche (caja 46×46, la base en 10,44 como la farola sana) */
function lampBroken(){return`<ellipse cx="22" cy="42" rx="18" ry="3" fill="#000" opacity=".28"/>`+RC(6,40,8,4,'#2e3336',1.5,1.6)+RC(8,36,4,6,'#3e4549',1.2,1.4)+
 P('M11 37 L40 30 L41 33 L12 40Z','#3e4549',1.6)+P('M38 27 L45 26 C46 30 44 33 41 33Z','#3e4549',1.6)+
 [[30,40],[34,43],[38,39],[26,44],[42,42]].map(([x,y],i)=>P(`M${x} ${y} l2.5 -2 l1.5 2.5Z`,i%2?'#ffe7a0':'#cfe8f0',.8)).join('')+L('M10 36 l-2 -3 M12 36 l2 -4','#ffc21a',1.2,.9)}
/* cuadro eléctrico y puerta de casa (interiores de los vecinos) */
function cuadro(W,H,bad){return box(8,4,W-16,H-14,'#cfd6d8',{front:5,r:2})+RC(12,8,W-24,H-26,'#2a2e30',1,1.2)+[0,1,2,3].map(i=>RC(14+i*5,12,3.5,8,bad&&i===2?'#e8442e':'#45a84a',.5,.8)).join('')+(bad?L(`M${W/2} ${H-12} l-4 6 l5 0 l-4 7`,'#ffc21a',1.6):'')}
function hdoor(W,H){return box(8,2,W-16,H-6,'#7a5a3a',{front:4,r:2})+RC(12,6,W-24,H-18,'#8a6a42',1,1.2)+CI(W-15,H/2,2.2,'#e0a82a',1)}
/* charco de agua visto desde arriba */
function puddle(W,H){return`<path d="M${W*.1} ${H*.5} C${W*.1} ${H*.15} ${W*.45} ${H*.08} ${W*.6} ${H*.2} C${W*.85} ${H*.1} ${W*.95} ${H*.45} ${W*.88} ${H*.62} C${W*.95} ${H*.9} ${W*.5} ${H*.95} ${W*.35} ${H*.82} C${W*.12} ${H*.92} ${W*.05} ${H*.7} ${W*.1} ${H*.5}Z" fill="#5aa8d8" opacity=".55" stroke="#2f6f9a" stroke-width="1.4" stroke-opacity=".5"/>`+L(`M${W*.3} ${H*.35} C${W*.4} ${H*.3} ${W*.5} ${H*.32} ${W*.6} ${H*.3}`,'#e8f6ff',1.6,.7)}
Object.assign(window.ART,{lampBroken,cuadro,hdoor,puddle});
})();

