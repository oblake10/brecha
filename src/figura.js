/* BRECHA · Modo Golpe · personajes vectoriales semichibi con cel shading.
   Cada personaje se compone en SVG por capas (cuerpo, cara, pelo, ropa, calzado y accesorios)
   y se rasteriza en caché por vista y fotograma. Misma API que antes:
   CHARA.draw(g,o,dir,phase,moving) con el origen en los pies y unas 150 unidades de alto;
   dir 0 frente, 1 espalda, 2 izquierda, 3 derecha. */
(function(){
const OL='#2a1a1f',NEON='#2de2e6';
const hx=h=>{h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');
const TC=new Map();
const tone=c=>{let t=TC.get(c);if(t)return t;const a=hx(c);t={b:mix(a,a,0),s:mix(a,[40,18,52],.3),d:mix(a,[28,12,38],.52),h:mix(a,[255,246,228],.32)};TC.set(c,t);return t};
let uid=0;
const P=(d,f,w=2.4)=>`<path d="${d}" fill="${f}"${w?` stroke="${OL}" stroke-width="${w}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`;
const L=(d,c,w=1.5,op=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op<1?` opacity="${op}"`:''}/>`;
const mir=s=>`<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
/* forma con tres tonos: base, sombra a la derecha y brillo a la izquierda */
function cel(d,c,{sx=176,hx=112,w=2.4,hl=.45}={}){const T=tone(c),id='k'+(++uid);
 return`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${T.b}"/><g clip-path="url(#${id})"><path d="M${sx} 0 C${sx-10} 160 ${sx+8} 320 ${sx-6} 520 H460 V0Z" fill="${T.s}"/>${hl?`<path d="M-160 0 H${hx} C${hx+5} 160 ${hx-4} 320 ${hx+3} 520 H-160Z" fill="${T.h}" opacity="${hl}"/>`:''}</g>${w?`<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"/>`:''}`}
const clipTo=(d,inner)=>{const id='q'+(++uid);return`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`};

/* ====================== cabeza ====================== */
const HEAD={f:'M101 131 C99 161 111 185 131 198 C141 205 159 205 169 198 C189 185 201 161 199 131 C199 88 178 64 150 64 C122 64 101 88 101 131Z',
 m:'M99 129 C98 158 106 179 123 194 C136 205 164 205 177 194 C194 179 202 158 201 129 C201 86 180 63 150 63 C120 63 99 86 99 129Z'};
const SIDEHEAD='M118 202 C110 200 104 194 103 186 C102 182 104 180 103 177 C100 175 99 172 102 170 C99 168 92 166 90 162 C88 158 94 150 99 144 C100 136 99 128 102 120 C108 92 126 66 156 66 C190 66 212 92 210 128 C209 152 200 170 186 182 C172 198 142 206 118 202Z';
const EXPR={tranquilo:{b:[0,0],dy:0},sonriente:{b:[-4,-4],dy:-2,low:1},malote:{b:[13,4],dy:3,lid:[146,147]},triste:{b:[-17,-17],dy:-1,lid:[150,143]},enfadado:{b:[20,20],dy:4,lid:[143,148]},sorprendido:{b:[-3,-3],dy:-7}};
const BROW={finas:'M108 124 C116 117 131 116 142 121 C131 120 118 122 110 128Z',gruesas:'M104 127 C112 117 133 116 145 124 L143 131 C131 125 115 126 106 134Z',
 rectas:'M105 123 C118 121 132 120 145 121 L144 128 C131 127 118 128 106 130Z',arqueadas:'M106 130 C111 115 132 111 145 121 C133 117 116 119 109 133Z',cortada:'M104 127 C112 117 133 116 145 124 L143 131 C131 125 115 126 106 134Z'};
const NOSE={boton:'M151 161 C155 168 154 173 147 174',respingona:'M149 159 C152 166 157 171 154 174 C151 176 148 175 146 173',recta:'M153 149 C153 160 157 167 156 172 C154 175 149 175 146 173',
 ancha:'M151 158 C153 164 160 167 158 172 C156 176 150 175 150 175 C150 175 144 176 142 172 C141 169 144 168 146 168',aguilena:'M149 148 C158 155 160 164 155 171 C153 175 148 175 145 172'};
const fem=o=>o.sex!=='h';
const markOf=o=>o.mark||(String(o.freckles)==='true'?'pecas':'ninguna');
const mk=o=>o.makeup||'no';

function faceFront(o){
 const f=fem(o),S=tone(o.skin),H=tone(o.hair),E=tone(o.eyes||'#4a3020'),ex=EXPR[o.expr]||EXPR.tranquilo,br=BROW[o.brow]||BROW[f?'finas':'gruesas'],id='e'+(++uid),M=mk(o);
 const eyeMk=M==='ojos'||M==='todo',sur=o.expr==='sorprendido';
 const sclera=f?'M108 151 C111 140 133 137 142 149 C136 159 115 161 108 151Z':'M108 154 C112 143 134 140 141 151 C135 159 115 161 108 154Z';
 const lid=f?'M106 151 C110 139 135 135 144 149':'M107 153 C111 142 134 139 143 151';
 const one=()=>{let cov='',ln='';
  if(ex.lid){const[lo,li]=ex.lid;cov=`<path d="M98 118 H152 V${li} C136 ${li-1.5} 117 ${lo-1.5} 98 ${lo}Z" fill="${S.s}"/>`;ln=L(`M106 ${lo} C117 ${lo-1.5} 134 ${li-1.5} 144 ${li}`,OL,3.4)}
  if(ex.low){cov+=`<path d="M98 166 C110 151 140 150 152 160 V170 H98Z" fill="${S.b}"/>`;ln+=L('M109 157 C117 152 133 151 141 155',OL,1.6,.7)}
  const pr=sur?2.6:(f?4.6:4),ir=sur?8.5:(f?10.5:9),cy=f?151:152;
  return`<clipPath id="${id}"><path d="${sclera}"/></clipPath>${eyeMk?`<path d="M104 150 C108 132 138 128 148 146 C138 138 112 140 104 150Z" fill="#7a4a8a" opacity=".45"/>`:''}<path d="${sclera}" fill="#fbf6ee"/>
  <g clip-path="url(#${id})"><circle cx="126" cy="${cy}" r="${ir}" fill="${E.b}"/><path d="M114 ${cy-5} h24 v-8 h-24z" fill="${E.d}"/><circle cx="126" cy="${cy+1}" r="${pr}" fill="#160d10"/><circle cx="121.5" cy="${cy-5}" r="${f?3.2:2.6}" fill="#fff"/><circle cx="130.5" cy="156" r="1.5" fill="#fff" opacity=".9"/>${cov}</g>
  ${L(lid,OL,ex.lid?1.8:(f?3.6:3))}${ln}${(f||eyeMk)&&!ex.lid?L('M109 147 C105 144 102 143 98 142',OL,eyeMk?3.4:2.6):''}${L(`M117 ${f?162:161} Q126 ${f?165:163} 135 160`,OL,1.1,.3)}`};
 const brow=r=>`<g transform="translate(0 ${ex.dy}) rotate(${r} 126 124)"><path d="${br}" fill="${H.d}" stroke="${H.d}" stroke-width=".8" stroke-linejoin="round"/>${o.brow==='cortada'?`<path d="M131 113 L125 137" stroke="${S.b}" stroke-width="3.2"/>`:''}</g>`;
 const blush=M==='colorete'||M==='todo'?.55:f?.32:.14;
 return`<ellipse cx="122" cy="174" rx="9" ry="5" fill="#ff7a92" opacity="${blush}"/><ellipse cx="178" cy="174" rx="9" ry="5" fill="#ff7a92" opacity="${blush}"/><g>${one()}</g>${mir(one())}${brow(ex.b[0])}${mir(brow(ex.b[1]))}
 ${L('M154 163 C158 168 157 173 152 175',S.s,4,.8)}${L(NOSE[o.nose]||NOSE.boton,'#8a4c3c',1.9)}`}
function mouthFront(o){const f=fem(o),R='#7a2230',M=mk(o),lips=M==='labios'||M==='todo';
 const m={tranquilo:lips?`<path d="M139 184 C145 180 156 180 162 184 C157 192 144 192 139 184Z" fill="#b8343e" stroke="${OL}" stroke-width="1.6"/>${L('M140 185 C147 187 154 187 161 185',OL,1.4)}`
   :f?L('M139 185 C146 190 155 190 162 184',OL,2.3)+L('M144 190 Q151 193 157 190','#b04050',1.4,.55):L('M140 186 C147 188 155 187 161 183',OL,2.3)+L('M160 183 l3 -2',OL,1.6),
  sonriente:`<path d="M137 181 C142 196 159 196 164 181 C155 184 146 184 137 181Z" fill="${R}" stroke="${lips?'#b8343e':OL}" stroke-width="2.1" stroke-linejoin="round"/><path d="M140 182.5 C147 185 155 185 161 182.5 L160 186 C153 188 147 188 141 186Z" fill="#fff"/>${L('M145 192 C149 194 153 194 157 192','#e06a7a',2.4)}`,
  malote:L('M140 188 C148 189 156 187 163 179',lips?'#b8343e':OL,lips?3.2:2.4)+L('M163 179 l3 -1.5 M161 184 c3 1 4 3 3 5',OL,1.5),
  triste:L('M140 190 C146 183 155 183 161 190',lips?'#b8343e':OL,lips?3.2:2.4),
  enfadado:`<path d="M139 186 C146 182 155 182 162 186 C160 193 141 193 139 186Z" fill="${R}" stroke="${OL}" stroke-width="2.1" stroke-linejoin="round"/><path d="M142 185 C148 183.5 153 183.5 159 185 L158 188 L143 188Z" fill="#fff"/>`,
  sorprendido:`<ellipse cx="151" cy="187" rx="6" ry="7.5" fill="${R}" stroke="${OL}" stroke-width="2.1"/><ellipse cx="151" cy="190" rx="3.4" ry="2.6" fill="#d8566a"/>`};
 return m[o.expr]||m.tranquilo}
function marksFront(o){const S=tone(o.skin);return{ninguna:'',
 pecas:[[118,168],[124,171],[114,172],[178,168],[184,171],[186,166],[121,175],[181,175]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.1" fill="#9a5a48" opacity=".7"/>`).join(''),
 tirita:`<g transform="rotate(-24 184 172)"><rect x="172" y="167" width="24" height="10" rx="4" fill="#e9c79a" stroke="${OL}" stroke-width="1.6"/><rect x="180" y="168.5" width="8" height="7" rx="1.5" fill="#d4ad7c"/></g>`,
 lunar:'<circle cx="170" cy="182" r="1.8" fill="#4a2a22"/>'}[markOf(o)]||''}
const SCAR=o=>o.scar||(o.mark==='cicatriz'?'ceja':'ninguna');
function scarFront(o){const S=tone(o.skin),c=mix(hx(S.d),[130,30,45],.35),h=S.h,sc=SCAR(o);
 const cut=(d,w=4)=>L(d,c,w)+L(d,h,1.2,.7);
 const st=(pts)=>pts.map(([x,y,a])=>`<path d="M${x-5} ${y} h10" transform="rotate(${a} ${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('');
 return{ninguna:'',ceja:cut('M171 113 L184 141')+L('M171 120 l7 -2 M174 127 l7 -2 M177 134 l7 -2',c,1.6),
  mejilla:cut('M174 156 C180 166 185 176 188 190'),
  nariz:cut('M134 156 C144 160 156 166 168 172'),
  labio:cut('M157 176 L161 197',2.8),
  frente:cut('M160 108 C164 116 168 124 170 132'),
  puntos:cut('M110 158 L124 190')+st([[113,165,-24],[116,172,-24],[119,179,-24],[122,186,-24]]),
  equis:cut('M110 164 L128 182')+cut('M128 164 L110 182'),
  garra:cut('M168 154 L190 172',2.6)+cut('M166 162 L190 182',2.6)+cut('M166 171 L186 188',2.6)}[sc]||''}
function scarSide(o){const S=tone(o.skin),c=mix(hx(S.d),[130,30,45],.35),sc=SCAR(o),cut=d=>L(d,c,3.6)+L(d,S.h,1.1,.6);
 return{ceja:cut('M110 122 L118 142'),mejilla:cut('M122 160 L134 182'),nariz:cut('M94 150 L104 160'),labio:cut('M108 176 L110 190'),frente:cut('M112 108 L118 122'),puntos:cut('M120 158 L132 186'),equis:cut('M118 164 L134 180')+cut('M134 164 L118 180'),garra:cut('M118 156 L138 172')+cut('M116 166 L138 182')}[sc]||''}
function beardFront(o){const H=tone(o.hair),F=o.facial||'no';if(F==='no')return'';
 const mou=`<path d="M136 180 C142 172 158 172 164 180 C159 183 153 181 150 180 C147 181 141 183 136 180Z" fill="${H.b}" stroke="${OL}" stroke-width="1.6"/>${L('M142 176 C146 174 154 174 158 176',H.h,1.2,.6)}`;
 if(F==='sombra')return`<path d="M103 160 C106 186 128 205 150 205 C172 205 194 186 197 160 C190 180 172 194 150 194 C128 194 110 180 103 160Z M136 180 C142 175 158 175 164 180 C158 182 142 182 136 180Z" fill="${H.b}" opacity=".32"/>`;
 if(F==='bigote')return mou;
 if(F==='perilla')return mou+`<path d="M141 193 C145 204 155 204 159 193 C156 197 144 197 141 193Z" fill="${H.b}" stroke="${OL}" stroke-width="1.6"/>`;
 return`<path d="M100 148 C100 188 122 214 150 214 C178 214 200 188 200 148 C196 168 188 180 176 186 C168 178 132 178 124 186 C112 180 104 168 100 148Z" fill="${H.b}" stroke="${OL}" stroke-width="2"/><path d="M196 160 C194 186 176 208 152 212 C174 204 188 186 196 160Z" fill="${H.s}"/>${L('M118 196 C124 200 130 202 136 203 M164 203 C170 202 176 200 182 196',H.h,1.3,.6)}`+mou}
function glassesFront(o){const g=o.glasses||'no';
 if(g==='visor')return`<path d="M100 141 C120 134 180 134 200 141 L198 158 C180 164 120 164 102 158Z" fill="${NEON}" opacity=".75" stroke="${OL}" stroke-width="2.2"/>${L('M106 146 L192 146','#e8ffff',2,.8)}<path d="M100 141 C120 134 180 134 200 141 L198 158 C180 164 120 164 102 158Z" fill="none" stroke="${NEON}" stroke-width="7" opacity=".25"/>`;
 if(g==='redondas')return`<circle cx="125" cy="151" r="16" fill="rgba(200,230,250,.18)" stroke="#2a2328" stroke-width="3.4"/><circle cx="175" cy="151" r="16" fill="rgba(200,230,250,.18)" stroke="#2a2328" stroke-width="3.4"/>${L('M141 149 Q150 143 159 149 M109 147 L100 142 M191 147 L200 142','#2a2328',3)}${L('M116 142 L122 139 M166 142 L172 139','#fff',2,.7)}`;
 if(g==='cuadradas')return`<rect x="107" y="139" width="36" height="25" rx="5" fill="rgba(200,230,250,.16)" stroke="#2a2328" stroke-width="3.6"/><rect x="157" y="139" width="36" height="25" rx="5" fill="rgba(200,230,250,.16)" stroke="#2a2328" stroke-width="3.6"/>${L('M143 148 Q150 144 157 148 M107 145 L99 141 M193 145 L201 141','#2a2328',3)}${L('M112 144 L120 144 M162 144 L170 144','#fff',2,.6)}`;
 if(g==='sol')return`<path d="M104 141 C118 137 140 137 146 142 C146 156 138 164 124 164 C110 164 104 154 104 141Z M196 141 C182 137 160 137 154 142 C154 156 162 164 176 164 C190 164 196 154 196 141Z" fill="#1b1d22" stroke="#111" stroke-width="2.6"/>${L('M146 143 Q150 140 154 143 M104 142 L98 140 M196 142 L202 140','#111',2.6)}${L('M112 145 C118 143 126 143 132 145 M162 145 C168 143 176 143 182 145','#8aa0b8',2,.7)}`;
 return''}

/* ====================== peinados ====================== */
const COVER='M94 150 C86 96 118 60 152 62 C190 62 216 98 206 150 C204 178 186 196 150 198 C114 196 96 178 94 150Z';
const SIDECAP='M98 132 C94 92 124 62 160 64 C196 66 216 96 212 136 C212 158 204 174 192 182 C190 164 184 152 176 144 C164 130 146 118 124 116 C112 116 104 122 98 132Z';
function curlBlob(cx,cy,rx,ry,n,a0,a1,bump){const pts=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,r=1+((i*7)%3)*.03;pts.push([cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r])}
 let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[x,y]=pts[i],mx=(a+x)/2,my=(b+y)/2;d+=` Q${(mx+(mx-cx)*bump).toFixed(1)} ${(my+(my-cy)*bump).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`}return d}
const braid=(x,y0,y1,H)=>{let s='';const n=Math.floor((y1-y0)/12);for(let k=0;k<n;k++){const y=y0+k*12,w=12-k*4/n;
  s+=`<path d="M${x} ${y} C${x-w-2} ${y+1} ${x-w} ${y+11} ${x+1} ${y+14} C${x+2} ${y+8} ${x+2} ${y+4} ${x} ${y}Z" fill="${H.b}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`
   +`<path d="M${x} ${y+6} C${x+w+2} ${y+7} ${x+w} ${y+17} ${x-1} ${y+20} C${x-2} ${y+14} ${x-2} ${y+10} ${x} ${y+6}Z" fill="${H.s}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`
   +L(`M${x-w*.5} ${y+4} C${x-w*.4} ${y+7} ${x-w*.2} ${y+9} ${x} ${y+10}`,H.h,1.3,.7)}
 const ye=y0+n*12+6;return s+`<rect x="${x-5}" y="${ye}" width="10" height="6" rx="2" fill="#c43c54" stroke="${OL}" stroke-width="1.4"/><path d="M${x-5} ${ye+6} C${x-8} ${ye+18} ${x+8} ${ye+18} ${x+5} ${ye+6}Z" fill="${H.b}" stroke="${OL}" stroke-width="1.6"/>`+L(`M${x} ${ye+8} L${x} ${ye+14}`,H.d,1.2)};
const PART='M96 148 C88 96 118 62 150 62 C182 62 212 96 204 148 C198 124 184 106 158 100 L150 90 L142 100 C116 106 102 124 96 148Z';
const HAIR={
 calvo:{f:()=>'',b:()=>'',bk:()=>'',sd:()=>''},
 rapado:{f:H=>`<path d="M99 138 C92 96 120 66 150 66 C180 66 208 96 201 138 C196 124 190 118 182 116 C160 112 140 112 118 116 C110 118 104 124 99 138Z" fill="${H.b}" opacity=".62"/>${L('M118 116 C140 111 160 111 182 116',H.d,1.4,.5)}`,b:()=>'',
  bk:H=>`<path d="${COVER}" fill="${H.b}" opacity=".62"/>`,sd:H=>`<path d="M100 128 C102 92 126 68 158 68 C192 70 210 96 208 132 C206 150 200 166 190 176 C186 158 178 146 168 140 C150 126 130 118 108 120Z" fill="${H.b}" opacity=".62"/>`},
 corto:{f:H=>P('M96 140 C88 94 118 62 152 62 C190 64 214 96 204 140 C201 126 196 116 188 110 C172 114 152 110 136 100 C130 110 118 114 106 117 C101 123 98 131 96 140Z',H.b)+`<path d="M204 140 C201 126 196 116 188 110 C196 100 204 92 200 80 C212 98 214 120 204 140Z" fill="${H.s}"/>`+L('M116 82 C130 72 160 70 178 80',H.h,4)+L('M136 100 C140 88 150 80 164 76 M120 106 C122 96 128 90 136 86',H.d,1.5),b:()=>''},
 despeinado:{f:H=>P('M96 144 C82 108 98 70 128 62 C122 54 124 46 132 42 C134 50 140 54 148 54 C148 44 156 36 166 36 C162 44 164 52 170 56 C178 50 188 50 194 56 C186 58 184 66 188 74 C206 86 214 112 204 144 C202 130 198 120 191 114 L189 128 C183 117 175 112 167 109 L166 123 C158 112 146 108 135 109 L137 124 C125 115 114 115 107 121 C102 127 99 136 96 144Z',H.b)
   +`<path d="M191 114 L189 128 C183 117 175 112 167 109 L166 123 C172 116 182 116 191 114Z" fill="${H.d}" opacity=".7"/><path d="M204 144 C202 130 198 120 191 114 C200 104 206 94 202 82 C214 100 214 124 204 144Z" fill="${H.s}"/>`+L('M114 76 C128 64 156 60 176 70',H.h,4)+L('M126 92 C124 84 126 76 132 70 M150 86 C150 76 154 66 160 60 M174 90 C176 82 182 76 188 74',H.d,1.6),b:()=>'',
  sdx:H=>P('M112 80 C112 64 122 52 132 48 C130 58 134 62 140 62 C140 50 148 42 158 40 C154 50 158 56 164 58 C170 50 180 48 188 52 C180 56 180 64 186 70Z',H.b,2)},
 flequillo:{b:H=>P('M90 136 C84 172 88 204 102 214 L198 214 C212 204 216 172 210 136Z',H.s),
  f:H=>P('M98 128 C92 160 96 192 106 208 L116 204 C110 182 108 150 110 126Z',H.b)+mir(P('M98 128 C92 160 96 192 106 208 L116 204 C110 182 108 150 110 126Z',H.s))+P('M98 136 C90 94 120 64 150 64 C180 64 210 94 202 136 C200 122 196 116 192 114 C188 122 182 124 178 118 C172 126 164 126 160 118 C154 126 146 126 140 118 C134 126 126 126 122 118 C116 124 110 122 106 114 C102 118 100 126 98 136Z',H.b)
   +L('M114 82 C130 72 162 70 182 80',H.h,4)+L('M122 118 L126 100 M140 118 L142 98 M160 118 L158 98 M178 118 L174 100',H.d,1.4,.7),
  bkx:H=>P('M90 140 C84 172 88 206 102 216 L198 216 C212 206 216 172 210 140 C206 92 184 62 150 62 C116 62 94 92 90 140Z',H.b)+L('M116 86 C132 72 168 72 184 86',H.h,4,.7)+L('M130 120 C134 160 136 190 138 212 M170 120 C166 160 164 190 162 212',H.d,1.4,.5),sdx:H=>P('M176 140 C196 150 208 180 204 214 L176 214 C176 190 172 160 166 146Z',H.b)+P('M98 132 C96 120 104 112 118 112 L120 132 C112 128 104 128 98 132Z',H.b,2)},
 rizado:{b:H=>{const d=curlBlob(150,134,70,64,17,Math.PI*.86,Math.PI*2.14,.24);return`<path d="${d} C188 214 112 214 ${(150+Math.cos(Math.PI*.86)*70).toFixed(1)} ${(134+Math.sin(Math.PI*.86)*64).toFixed(1)}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`},
  f:H=>{let p=P('M92 140 C88 92 120 66 150 66 C182 66 212 92 208 140 C200 120 176 112 150 112 C124 112 100 120 92 140Z',H.s);for(const[x,y]of[[106,118],[124,104],[146,100],[168,104],[188,116],[200,134],[100,136]])p+=`<path d="M${x-15} ${y+6} C${x-16} ${y-14} ${x+14} ${y-16} ${x+15} ${y+2} C${x+10} ${y-4} ${x-4} ${y-2} ${x-6} ${y+10} C${x-8} ${y+4} ${x-12} ${y+2} ${x-15} ${y+6}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`+L(`M${x-8} ${y-6} C${x-2} ${y-11} ${x+6} ${y-10} ${x+10} ${y-5}`,H.h,2.2);return p},
  bkx:H=>`<path d="${curlBlob(150,128,74,76,20,0,Math.PI*2,.22)}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>`,sdx:H=>`<path d="${curlBlob(162,112,58,52,16,0,Math.PI*2,.22)}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>`,sdcap:1},
 afro:{b:H=>`<path d="${curlBlob(150,118,92,86,24,0,Math.PI*2,.16)}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/><path d="${curlBlob(162,128,72,66,18,0,Math.PI*2,.14)}Z" fill="${H.s}" opacity=".55"/>`,
  f:H=>{let p=`<path d="M94 142 C88 96 116 60 150 60 C184 60 212 96 206 142 C200 126 188 116 176 114 C168 120 160 118 154 112 C148 118 138 120 130 114 C120 118 110 124 102 130 C99 134 96 138 94 142Z" fill="${H.b}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
   for(const[x,y]of[[108,124],[124,114],[142,110],[160,110],[178,114],[194,124]])p+=`<circle cx="${x}" cy="${y}" r="7.5" fill="${H.b}" stroke="${OL}" stroke-width="1.8"/>`+L(`M${x-4} ${y-3} C${x-1} ${y-6} ${x+3} ${y-5} ${x+5} ${y-2}`,H.h,1.6,.8);
   return p+`<path d="M206 142 C200 126 188 116 176 114 C184 104 196 98 200 90 C210 106 212 124 206 142Z" fill="${H.s}"/>`+L('M114 80 C130 68 160 66 180 74',H.h,4,.7)},
  bkx:H=>`<path d="${curlBlob(150,118,92,86,24,0,Math.PI*2,.16)}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>`,sdx:H=>`<path d="${curlBlob(166,110,80,76,22,0,Math.PI*2,.16)}Z" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>`,sdcap:1},
 media:{b:H=>P('M90 128 C80 170 84 212 98 230 C120 236 180 236 202 230 C216 212 220 170 210 128Z',H.s),
  f:H=>P('M104 112 C90 132 84 160 86 192 C88 210 92 222 100 232 C104 226 108 222 114 220 C110 200 110 178 112 156 C113 138 110 124 104 112Z',H.b)+L('M98 150 C94 176 96 200 102 222',H.d,1.4,.6)+mir(P('M104 112 C90 132 84 160 86 192 C88 210 92 222 100 232 C104 226 108 222 114 220 C110 200 110 178 112 156 C113 138 110 124 104 112Z',H.s)+L('M98 150 C94 176 96 200 102 222',H.d,1.4,.6))+P(PART,H.b)+L('M118 80 C130 70 146 68 148 70 M156 70 C166 70 178 74 184 82',H.h,3.6)+L('M150 92 C142 104 124 112 108 128',H.d,1.4,.7),
  bkx:H=>P('M90 132 C80 172 84 214 98 232 C120 238 180 238 202 232 C216 214 220 172 210 132 C204 90 186 62 150 62 C114 62 96 90 90 132Z',H.b)+L('M150 70 L150 228',H.d,1.4,.5),sdx:H=>P('M170 136 C196 140 212 180 206 230 L176 232 C178 200 172 166 162 146Z',H.b)},
 largo:{b:H=>P('M88 128 C76 190 80 260 92 304 C120 314 180 314 208 304 C220 260 224 190 212 128Z',H.s),
  f:H=>P('M104 112 C88 134 82 170 84 214 C86 252 92 282 104 304 C106 290 110 278 116 270 C112 240 110 206 111 172 C112 146 110 126 104 112Z',H.b)+L('M96 150 C90 190 92 240 100 290',H.d,1.4,.6)+L('M92 140 C88 160 87 180 88 200',H.h,2.4,.6)+mir(P('M104 112 C88 134 82 170 84 214 C86 252 92 282 104 304 C106 290 110 278 116 270 C112 240 110 206 111 172 C112 146 110 126 104 112Z',H.s)+L('M96 150 C90 190 92 240 100 290',H.d,1.4,.6))+P(PART,H.b)+L('M118 80 C130 70 146 68 148 70 M156 70 C166 70 178 74 184 82',H.h,3.6)+L('M100 170 C98 210 100 250 104 280',H.d,1.4,.6),
  bkx:H=>P('M88 132 C76 192 80 262 92 306 C120 316 180 316 208 306 C220 262 224 192 212 132 C206 88 186 62 150 62 C114 62 94 88 88 132Z',H.b)+L('M128 160 C126 210 128 260 130 300 M172 160 C174 210 172 260 170 300',H.d,1.4,.5),sdx:H=>P('M170 136 C200 144 214 210 208 300 L180 304 C182 250 176 180 162 146Z',H.b)},
 coleta:{b:H=>`<g>${P('M168 86 C214 66 250 106 238 158 C230 194 254 222 242 262 C234 288 214 296 204 304 C220 272 208 248 212 218 C216 186 204 160 194 142Z',H.b)}<path d="M232 170 C224 202 246 226 236 258 C230 274 222 284 212 292 C222 266 212 244 216 214 C218 196 226 184 232 170Z" fill="${H.s}"/>${L('M196 96 C220 88 236 104 234 128',H.h,3,.8)}</g>`,
  f:H=>P('M95 142 C86 96 118 62 154 64 C194 66 216 100 205 142 C199 124 190 110 176 104 C160 108 130 110 110 118 C103 124 99 132 95 142Z',H.b)+P('M170 76 C156 98 132 114 100 134 C112 130 124 129 133 125 C121 132 112 138 106 144 C124 134 150 124 164 108 C170 99 173 88 170 76Z',H.b,2.2)
   +`<path d="M164 108 C150 124 124 134 106 144 C118 134 140 122 156 106Z" fill="${H.s}"/>`+P('M174 80 C184 96 196 112 204 140 C196 124 186 114 175 110Z',H.s,2.2)+L('M118 86 C134 74 162 72 180 84',H.h,4)+L('M160 86 C150 102 134 114 118 122',H.h,2.6,.8)+P('M174 90 C178 84 186 84 188 90 C186 96 178 98 174 90Z','#c43c54',1.8),
  bkx:H=>P(COVER,H.b)+P('M138 100 C126 140 132 200 150 250 C168 200 174 140 162 100Z',H.b)+`<rect x="140" y="98" width="20" height="9" rx="3" fill="#c43c54" stroke="${OL}" stroke-width="1.6"/>`+L('M150 110 C146 150 148 200 150 240',H.d,1.4,.6),
  sdx:H=>P('M196 92 C230 96 244 140 236 196 C232 222 222 236 212 244 C218 210 218 160 202 120Z',H.b)+`<rect x="194" y="88" width="10" height="16" rx="3" transform="rotate(-20 199 96)" fill="#c43c54" stroke="${OL}" stroke-width="1.4"/>`},
 trenzas:{b:()=>'',f:H=>P(PART,H.b)+braid(106,150,292,H)+braid(194,150,292,H)+L('M118 80 C130 70 146 68 148 70 M156 70 C166 70 178 74 184 82',H.h,3.6),
  bkx:H=>P(COVER,H.b)+braid(126,180,300,H)+braid(174,180,300,H)+L('M150 66 L150 190',H.d,1.4,.6),sdx:H=>braid(186,170,296,H)},
 mono:{b:H=>`<circle cx="150" cy="54" r="26" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>${L('M132 50 C140 36 162 36 168 48 M136 62 C146 54 160 56 164 64',H.d,1.6,.8)}${L('M136 44 C142 38 150 36 156 38',H.h,3)}`,
  f:H=>P('M98 140 C92 96 120 66 150 66 C180 66 208 96 202 140 C194 118 176 106 150 106 C124 106 106 118 98 140Z',H.b)+L('M110 116 C120 96 136 84 150 82 M190 116 C180 96 164 84 150 82 M128 108 C134 92 142 86 150 84',H.d,1.4,.7)+L('M116 88 C128 76 146 72 160 74',H.h,3.4),
  bkx:H=>P(COVER,H.b)+`<circle cx="150" cy="62" r="26" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>`+L('M130 62 C140 50 160 50 170 62',H.d,1.6,.8),sdx:H=>`<circle cx="188" cy="72" r="24" fill="${H.b}" stroke="${OL}" stroke-width="2.4"/>`+L('M174 68 C180 58 194 58 200 66',H.d,1.6,.8)},
 cresta:{b:()=>'',f:H=>`<path d="M99 138 C92 96 120 66 150 66 C180 66 208 96 201 138 C190 120 170 114 150 114 C130 114 110 120 99 138Z" fill="${H.b}" opacity=".45"/>`+P('M136 116 C130 94 130 72 136 52 C140 60 144 62 146 54 C148 42 154 34 160 30 C160 42 162 50 166 52 C170 46 176 44 182 46 C172 60 168 86 164 116 C156 110 144 110 136 116Z',H.b)+`<path d="M160 30 C160 42 162 50 166 52 C170 46 176 44 182 46 C172 60 168 86 164 116 C160 112 156 110 152 110 C158 84 158 56 160 30Z" fill="${H.s}"/>`+L('M142 62 C140 78 140 94 142 108',H.h,2.6,.8),
  bkx:H=>`<path d="${COVER}" fill="${H.b}" opacity=".45"/>`+P('M138 60 C130 40 142 26 150 22 C158 26 170 40 162 60 L162 196 L138 196Z',H.b),sdx:H=>P('M104 98 C100 80 110 64 118 58 C118 68 122 72 128 70 C130 56 140 46 150 42 C150 54 154 60 160 60 C166 50 178 46 188 48 C180 58 182 70 190 76 C196 68 206 66 214 70 C204 80 206 96 210 108 C196 92 180 82 160 78 C140 76 120 84 104 98Z',H.b),sdthin:1}
};

/* ====================== ropa ====================== */
const TORSO={fit:'M90 236 C97 216 120 210 137 212 L163 212 C180 210 203 216 210 236 C215 264 209 296 211 332 L89 332 C91 296 85 264 90 236Z',
 loose:'M86 236 C93 214 120 208 137 212 L163 212 C180 208 207 214 214 236 C222 266 218 302 215 336 L85 336 C82 302 78 266 86 236Z',
 gordo:'M88 236 C95 216 120 210 137 212 L163 212 C180 210 205 216 212 236 C228 262 232 306 216 338 L84 338 C68 306 72 262 88 236Z'};
const ARM={long:'M92 238 C78 250 73 274 70 302 C68 316 68 326 70 334 L100 336 C100 318 102 298 105 280 C107 262 105 248 92 238Z',
 loose:'M90 238 C75 249 69 274 66 302 C64 318 64 328 66 336 L98 338 C98 320 100 300 103 280 C105 262 103 248 90 238Z',
 short:'M93 236 C80 243 75 258 72 279 L101 284 C103 266 106 250 93 236Z',puff:'M95 234 C78 238 72 256 74 272 C84 278 96 278 102 272 C104 256 104 244 95 234Z',
 skin:'M95 238 C83 248 77 270 74 298 C72 316 72 328 73 336 L98 337 C98 320 100 302 103 284 C105 266 105 250 95 238Z'};
const HANDP=(x,y,S)=>P(`M${x-12} ${y} C${x-15} ${y+12} ${x-8} ${y+22} ${x+1} ${y+21} C${x+10} ${y+20} ${x+13} ${y+10} ${x+10} ${y-1}Z`,S.b,2.2)+P(`M${x+6} ${y+3} C${x+14} ${y+4} ${x+15} ${y+12} ${x+9} ${y+15}Z`,S.s,1.8);
const plaid=(c,d)=>{const T=tone(c);let s='';for(let x=60;x<250;x+=22)s+=`<rect x="${x}" y="190" width="8" height="300" fill="${T.d}" opacity=".45"/><rect x="${x+12}" y="190" width="1.6" height="300" fill="${T.h}" opacity=".7"/>`;for(let y=200;y<480;y+=22)s+=`<rect x="40" y="${y}" width="230" height="8" fill="${T.d}" opacity=".4"/><rect x="40" y="${y+12}" width="230" height="1.6" fill="${T.h}" opacity=".6"/>`;return clipTo(d,s)};
const stripes=(c,d)=>{const T=tone(c);let s='';for(let y=214;y<480;y+=14)s+=`<rect x="40" y="${y}" width="230" height="6" fill="${T.h}" opacity=".9"/>`;return clipTo(d,s)};
const argyle=(c,d)=>{const T=tone(c);let s='';for(let y=226;y<400;y+=24)for(let x=86;x<220;x+=24)s+=`<path d="M${x} ${y} l12 -12 l12 12 l-12 12z" fill="${(x/24+y/24)%2<1?T.s:T.h}" opacity=".75"/>`;s+=L('M90 214 L210 334 M210 214 L90 334 M90 262 L162 334 M138 214 L210 286 M162 214 L90 286 M210 262 L138 334',T.d,1,.6);return clipTo(d,s)};
const floral=(c,d)=>{const T=tone(c);let s='';for(let y=220;y<480;y+=20)for(let x=60+(y%40?10:0);x<250;x+=22)s+=[0,72,144,216,288].map(a=>`<circle cx="${(x+Math.cos(a*Math.PI/180)*3).toFixed(1)}" cy="${(y+Math.sin(a*Math.PI/180)*3).toFixed(1)}" r="2.2" fill="${(x+y)%3?'#fff4e0':T.h}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="1.4" fill="#ffc21a"/>`;return clipTo(d,s)};
const quilt=(c,d)=>{const T=tone(c);let s='';for(let y=226;y<420;y+=16)s+=L(`M60 ${y} C110 ${y+5} 190 ${y+5} 240 ${y}`,T.d,1.6,.8)+L(`M60 ${y+5} C110 ${y+10} 190 ${y+10} 240 ${y+5}`,T.h,2,.5);return clipTo(d,s)};
function topInfo(k){return{camiseta:{t:'fit',a:'short',neck:'crew'},tirantes:{t:'tank',a:'skin'},vestido:{t:'fit',a:'puff',dress:'short'},largo:{t:'tank',a:'skin',dress:'long'},camisa:{t:'fit',a:'long',neck:'collar',cuff:1},
 sudadera:{t:'loose',a:'loose',neck:'hood',cuff:1},cuero:{t:'loose',a:'long',neck:'open',cuff:1,inner:'#2b2b30'},traje:{t:'loose',a:'long',neck:'suit',cuff:1,inner:'#f2efe8',hem:344},cuadros:{t:'fit',a:'long',neck:'collar',cuff:1,plaid:1},
 jersey:{t:'loose',a:'loose',neck:'rib',cuff:1,knit:1},tecnica:{t:'loose',a:'long',neck:'tech',cuff:1},abrigo:{t:'loose',a:'long',neck:'open',cuff:1,inner:'#2b2b30',coat:1},estampada:{t:'fit',a:'short',neck:'crew',print:1},rayas:{t:'fit',a:'short',neck:'crew',stripes:1},crop:{t:'fit',a:'short',neck:'crew',crop:1},polo:{t:'fit',a:'short',neck:'polo'},vaquera:{t:'loose',a:'long',neck:'open',cuff:1,inner:'#f2efe8',denim:1},bomber:{t:'loose',a:'loose',neck:'rib',cuff:1,zip:1,patch:1},plumas:{t:'loose',a:'loose',neck:'rib',cuff:1,zip:1,quilt:1},neon:{t:'loose',a:'long',neck:'tech',cuff:1,acc:'#ff3d8b'},chaleco:{t:'fit',a:'long',neck:'collar',cuff:1,vest:1,sleeve:'#a8d4f0'},cardigan:{t:'loose',a:'loose',neck:'open',cuff:1,inner:'#efe9df',knit:1,cardi:1},futbol:{t:'fit',a:'short',neck:'crew',sport:1},chandaltop:{t:'loose',a:'long',neck:'rib',cuff:1,zip:1,side:1},vestidoflores:{t:'fit',a:'puff',dress:'short',floral:1},vestidoneon:{t:'tank',a:'skin',dress:'short',acc:'#2de2e6'}}[k]||{t:'fit',a:'short',neck:'crew'}}
function shoeOf(o){const t=o.top,l=o.legs;if(t==='tecnica'||t==='neon'||t==='vestidoneon'||l==='techwear')return'boot';if(t==='chaleco'||t==='cardigan'||l==='plisada'||l==='cuadros')return'canvas';if(t==='futbol'||t==='chandaltop'||l==='chandal')return'sneaker';if(t==='traje'||l==='tela'||t==='largo'||t==='abrigo')return'dress';if(l==='vaquero'||t==='jersey'||t==='cuadros')return'canvas';return'sneaker'}
const SHOE={sneaker:(c)=>`${P('M98 436 C92 448 94 462 104 467 L146 467 C151 459 149 446 141 439 C130 431 106 430 98 436Z','#efe9df')}${P('M141 439 C150 446 152 459 146 467 L138 467 C141 456 138 447 131 442Z','#cfc6b8',0)}${P('M91 458 C91 469 98 474 107 474 L146 474 C152 472 154 465 152 458Z','#b9b0a2',2)}${L('M93 466 L152 465','#8a8174',1.4)}${P('M100 442 C106 438 118 436 128 438 L126 446 C116 446 106 448 100 452Z','#fffaf2',1.4)}${L('M108 448 Q122 454 136 446',c,2.6)}${L('M114 438 L120 446 M121 437 L127 445','#5a5048',1.5)}`,
 boot:()=>`${P('M101 418 L145 418 L147 440 C153 446 157 456 155 464 L95 468 C91 456 93 442 98 434Z','#2a2a30')}${P('M145 418 L147 440 C153 446 157 456 155 464 L146 465 C148 454 144 444 139 440 L139 418Z','#1d1d22',0)}${P('M91 460 L157 458 C158 466 156 472 150 474 L98 476 C92 474 90 468 91 460Z','#121215',2)}${L('M104 428 L136 428 M104 436 L136 436','#6a6f78',1.6)}${L('M96 452 L154 450',NEON,1.8)}`,
 canvas:(c)=>`${P('M100 430 C93 442 95 458 104 464 L150 464 C155 456 152 444 144 436 C132 428 108 426 100 430Z',c)}${P('M144 436 C152 444 155 456 150 464 L142 464 C144 452 142 444 136 438Z',tone(c).s,0)}${P('M94 454 C94 466 100 470 108 470 L150 470 C155 468 156 462 154 456Z','#f3eee6',2)}${P('M94 456 C93 446 98 440 106 438 C102 446 102 452 104 458Z','#f3eee6',1.6)}${L('M112 438 L126 446 M118 434 L130 442','#f3eee6',1.6)}`,
 dress:()=>`${P('M100 440 C94 452 96 464 106 467 L148 467 C153 461 151 450 144 444 C132 436 110 434 100 440Z','#3a2420')}${P('M144 444 C151 450 153 461 148 467 L141 467 C143 458 141 450 136 446Z','#2a1814',0)}${P('M94 462 L152 462 C152 468 150 471 146 471 L100 471 C96 471 94 468 94 462Z','#1a1010',1.8)}${L('M106 446 C114 442 124 442 130 444','#7a5a4a',2,.7)}`};
const SHOE_BACK=c=>`${P('M100 436 C95 448 97 462 106 466 L146 466 C152 458 150 446 144 438 C132 432 110 432 100 436Z',c)}${P('M94 460 L152 460 C152 468 150 472 146 472 L100 472 C96 472 94 468 94 460Z','#9a9286',2)}`;
const LEG={p:'M92 328 L149 328 L150 362 C150 394 146 420 142 434 L104 434 C97 408 91 380 92 328Z',slim:'M96 328 L149 328 L149 362 C148 394 145 420 141 434 L110 434 C104 408 97 380 96 328Z',
 skin:'M100 330 L146 330 C146 370 143 410 140 436 L110 436 C106 402 100 370 100 330Z',shorts:'M92 328 L149 328 L150 378 L102 380 C96 362 92 346 92 328Z'};

function legFront(o,back){const lg=o.legs,info=topInfo(o.top),C=tone(o.legsC||'#2f4566'),S=tone(o.skin),dress=!!info.dress,sh=shoeOf(o),sc=o.legsC||'#d8492e';
 let s='';const bare=dress||lg==='corto'||lg==='falda'||lg==='plisada'||lg==='bermudas';
 if(bare)s+=cel(LEG.skin,o.skin,{sx:132,hx:108})+(dress&&info.dress==='long'?'':L('M112 400 Q124 404 136 398',S.s,1.4,.7));
 if(!dress){
  if(lg==='corto')s+=cel(LEG.shorts,C.b,{sx:136,hx:100})+L('M96 364 L148 366',C.h,2,.6)+L('M146 336 L144 372',C.d,1.2,.7);
  else if(lg==='leggings')s+=cel(LEG.slim,C.b,{sx:134,hx:106,hl:.6})+L('M108 360 C110 390 114 410 118 430',C.h,2,.5);
  else if(lg==='cargo')s+=cel(LEG.p,C.b,{sx:136,hx:102})+(back?'':P('M93 364 L114 364 L116 394 L96 394 C94 384 93 374 93 364Z',C.s,1.8)+P('M92 360 L115 360 L115 369 L93 369Z',C.h,1.8))+L('M108 410 Q124 416 138 406',C.d,1.6)+P('M103 426 L143 426 L142 442 L106 442Z',C.s,2);
  else if(lg==='chandal')s+=cel(LEG.p,C.b,{sx:136,hx:102})+L('M95 340 C96 380 100 410 104 430','#f4f1ea',2.4)+L('M100 340 C101 380 105 410 109 430','#f4f1ea',2.4)+P('M103 424 L143 424 L142 440 L106 440Z',C.s,2)+L('M108 430 L139 430 M108 435 L139 435',C.d,1,.7);
  else if(lg==='tela')s+=cel(LEG.slim,C.b,{sx:134,hx:106})+L('M124 334 C125 370 126 400 126 432',C.h,1.6,.8)+L('M124 334 C125 370 126 400 126 432',C.d,.8,.6);
  else if(lg==='vaquero')s+=cel(LEG.p,C.b,{sx:136,hx:102})+(back?P('M102 336 L130 336 L128 360 L104 360Z',C.s,1.6):L('M100 336 C112 346 124 346 132 336',C.h,1.4,.8))+L('M128 330 C130 370 130 400 128 426',C.d,1.2,.8)+L('M131 330 C133 370 133 400 131 426','#e0a84a',1,.9)+P('M103 420 L144 420 L144 434 L104 434Z',C.h,2)+L('M105 427 L142 427',C.s,1);
  else if(lg==='roto')s+=cel(LEG.p,C.b,{sx:136,hx:102})+L('M128 330 C130 370 130 400 128 426',C.d,1.2,.8)+`<path d="M108 380 C114 374 128 374 134 381 C128 388 114 388 108 380Z" fill="${o.skin}" stroke="${OL}" stroke-width="1.4"/>`+L('M110 380 H132 M112 384 H130','#f4f1ea',1.2,.9)+`<path d="M114 352 l8 -2 l6 3" fill="none" stroke="#f4f1ea" stroke-width="1.2"/>`+P('M103 420 L144 420 L144 434 L104 434Z',C.h,2);
  else if(lg==='ancho')s+=cel('M88 328 L150 328 L152 362 C154 394 153 420 151 440 L97 440 C90 410 85 380 88 328Z',C.b,{sx:138,hx:100})+L('M126 332 C128 372 128 404 126 438',C.d,1.4,.7)+L('M100 436 C112 432 136 432 148 436',C.d,1.4,.7)+L('M98 340 C110 348 122 348 130 340',C.h,1.4,.7);
  else if(lg==='techwear')s+=cel('M90 326 L149 326 L151 360 C152 392 150 418 148 432 L100 432 C94 404 89 376 90 326Z',C.b,{sx:138,hx:102})+P('M95 380 C104 374 128 374 136 380 L134 398 C126 394 106 394 97 398Z',C.h,1.8)+L('M92 344 L92 420',NEON,2,.9)+L('M92 344 L92 420',NEON,6,.18)+P('M110 346 L134 340 L136 346 L112 352Z','#3a3f48',1.4)+`<rect x="120" y="340" width="7" height="8" rx="1.5" fill="#9aa4ac" stroke="${OL}" stroke-width="1.2"/>`;
  else if(lg==='cuadros')s+=cel(LEG.slim,C.b,{sx:134,hx:106})+plaid(o.legsC,LEG.slim);
  else if(lg==='bermudas')s+=cel('M92 328 L149 328 L150 396 L104 398 C97 380 92 350 92 328Z',C.b,{sx:136,hx:100})+(back?'':P('M94 360 L114 360 L114 384 L96 384Z',C.s,1.6))+L('M98 390 L148 390',C.d,1.2,.7);
  else if(lg==='falda'||lg==='faldalarga'||lg==='plisada'){}
  else s+=cel(LEG.p,C.b,{sx:136,hx:102});}
 return s+(back?SHOE_BACK(sh==='boot'?'#2a2a30':sh==='dress'?'#3a2420':sh==='canvas'?sc:'#efe9df'):SHOE[sh](sh==='canvas'?(o.legsC==='#f3eee6'?'#d8492e':o.legsC||'#d8492e'):'#d8492e'))}
function hips(o,back){const lg=o.legs,info=topInfo(o.top),C=tone(o.legsC||'#2f4566');let s='';
 if(info.dress)return'';
 if(lg==='falda')s+=cel('M92 326 L208 326 C216 346 224 366 228 384 C190 392 110 392 72 384 C76 366 84 346 92 326Z',C.b,{sx:184,hx:98})+L('M112 332 L102 386 M132 332 L128 389 M150 332 L150 390 M168 332 L172 389 M188 332 L198 386',C.d,1.4,.7);
 else if(lg==='plisada')s+=cel('M92 326 L208 326 C214 346 220 368 224 390 C190 398 110 398 76 390 C80 368 86 346 92 326Z',C.b,{sx:184,hx:98})+plaid(o.legsC,'M92 326 L208 326 C214 346 220 368 224 390 C190 398 110 398 76 390 C80 368 86 346 92 326Z')+L('M106 330 L94 392 M120 330 L114 394 M135 330 L132 396 M150 330 L150 396 M165 330 L168 396 M180 330 L186 394 M194 330 L206 392',C.d,1.4,.8);
 else if(lg==='faldalarga')s+=cel('M92 326 L208 326 C218 370 230 420 236 448 C190 458 110 458 64 448 C70 420 82 370 92 326Z',C.b,{sx:186,hx:96})+L('M120 336 C112 380 104 420 98 452 M150 336 L150 456 M180 336 C188 380 196 420 202 452',C.d,1.4,.6)+L('M98 440 C130 446 170 446 202 440',C.h,2,.5);
 else s+=P('M90 322 L210 322 L210 338 L90 338Z',C.s,2.2)+(lg==='chandal'||lg==='leggings'||lg==='techwear'?L('M94 330 L206 330',C.d,1.2,.6):`<rect x="140" y="324" width="20" height="12" rx="2" fill="#c8bfae" stroke="${OL}" stroke-width="1.4"/>`+L('M108 323 L108 337 M192 323 L192 337',C.d,1.4));
 return s}
function skirtTop(o){const info=topInfo(o.top),C=tone(o.topC||'#b8342a');if(!info.dress)return'';
 if(info.dress==='short')return cel('M92 296 L208 296 C220 330 232 370 238 398 C200 408 100 408 62 398 C68 370 80 330 92 296Z',C.b,{sx:190,hx:96})+(info.floral?floral(o.topC,'M92 296 L208 296 C220 330 232 370 238 398 C200 408 100 408 62 398 C68 370 80 330 92 296Z'):'')+(info.acc?L('M66 392 C110 400 190 400 234 392',info.acc,2.4)+L('M66 392 C110 400 190 400 234 392',info.acc,8,.25):'')+L('M112 302 C104 340 96 370 90 400 M150 304 L150 404 M188 302 C196 340 204 370 210 400',C.d,1.4,.6)+L('M66 392 C110 400 190 400 234 392',C.h,2,.5);
 return cel('M92 296 L208 296 C222 360 236 420 244 456 C200 468 100 468 56 456 C64 420 78 360 92 296Z',C.b,{sx:192,hx:94})+L('M116 304 C104 360 92 410 84 458 M150 304 L150 464 M184 304 C196 360 208 410 216 458',C.d,1.4,.6)}

function torsoFront(o,back){const info=topInfo(o.top),k=o.top,C=tone(o.topC||'#4a5054'),S=tone(o.skin),gordo=o.build==='gordo';
 let shape=gordo?TORSO.gordo:info.t==='loose'?TORSO.loose:TORSO.fit;let s='';
 if(info.dress){shape='M92 236 C99 216 120 210 137 212 L163 212 C180 210 201 216 208 236 C212 260 206 282 208 300 L92 300 C94 282 88 260 92 236Z'}
 if(info.t==='tank'){s+=cel(shape,o.skin,{sx:182,hx:110,hl:.3});
  const tank=info.dress?'M108 220 C112 216 120 216 124 218 C130 236 170 236 176 218 C180 216 188 216 192 220 C202 244 204 276 208 302 L92 302 C96 276 98 244 108 220Z':'M108 220 C112 216 120 216 124 218 C130 236 170 236 176 218 C180 216 188 216 192 220 C204 246 206 292 208 332 L92 332 C94 292 96 246 108 220Z';
  if(back)return s+cel('M108 220 C112 216 120 216 124 218 C130 228 170 228 176 218 C180 216 188 216 192 220 C204 246 206 292 208 332 L92 332 C94 292 96 246 108 220Z'.replace(/332/g,info.dress?'302':'332'),C.b,{sx:184,hx:110});
  return s+cel(tank,C.b,{sx:184,hx:110})+L('M124 220 C130 238 170 238 176 220',info.acc||C.d,2.4,.8)+(info.acc?L('M100 286 L200 286',info.acc,2.2)+L('M100 286 L200 286',info.acc,8,.2):L('M120 262 Q150 270 180 262',C.d,1.2,.4))}
 if(info.inner&&!back)s+=cel(TORSO.fit,info.inner,{sx:182,hx:110});
 if(info.neck==='hood'&&!back)s+=P('M110 232 C104 204 128 192 150 196 C172 192 196 204 190 232 C178 220 164 216 150 216 C136 216 122 220 110 232Z',C.s);
 const panels=info.inner&&!back;
 if(panels){const hem=info.coat?404:info.hem||336;
  const pl=`M86 236 C93 214 120 208 137 212 L${k==='traje'?'150 290 L150':'146 226 L142'} ${hem} L${info.coat?76:85} ${hem} C${info.coat?78:82} ${info.coat?340:302} 78 266 86 236Z`;
  s+=cel(pl,C.b,{sx:176,hx:104})+mir(cel(pl,C.b,{sx:118,hx:94,hl:0}));
  if(k==='traje')s+=`<path d="M134 212 L150 262 L166 212Z" fill="#f2efe8" stroke="${OL}" stroke-width="1.6"/>`+P('M134 212 L150 270 L138 276 L116 232 C122 220 128 214 134 212Z',C.s,2)+mir(P('M134 212 L150 270 L138 276 L116 232 C122 220 128 214 134 212Z',C.d,2))+`<circle cx="150" cy="302" r="3" fill="${C.d}" stroke="${OL}" stroke-width="1.2"/><circle cx="150" cy="322" r="3" fill="${C.d}" stroke="${OL}" stroke-width="1.2"/>`+L('M104 312 L128 310 M172 310 L196 312',C.d,1.8)+`<path d="M172 250 l8 -6 l6 6z" fill="#f2efe8" stroke="${OL}" stroke-width="1"/>`;
  else{s+=P('M137 212 L146 226 L128 268 L114 236 C122 222 130 214 137 212Z',C.h,2)+mir(P('M137 212 L146 226 L128 268 L114 236 C122 222 130 214 137 212Z',C.s,2));
   if(info.coat)s+=P('M80 312 L220 312 L220 326 L80 326Z',C.s,2)+`<rect x="138" y="310" width="18" height="18" rx="2" fill="none" stroke="#c8b070" stroke-width="2.6"/>`+L('M100 340 C98 360 96 380 92 400 M200 340 C202 360 204 380 208 400',C.d,1.4,.7)+`<circle cx="134" cy="290" r="3" fill="${C.d}" stroke="${OL}"/><circle cx="134" cy="350" r="3" fill="${C.d}" stroke="${OL}"/>`;
   else if(info.denim)s+=P('M85 320 L142 320 L142 336 L85 336Z',C.s,2)+mir(P('M85 320 L142 320 L142 336 L85 336Z',C.s,2))+P('M100 248 L128 248 L128 270 L114 274 L100 270Z',C.s,1.6)+mir(P('M100 248 L128 248 L128 270 L114 274 L100 270Z',C.s,1.6))+`<path d="M90 240 C88 270 88 300 90 318 M140 232 L138 318 M160 232 L162 318 M210 240 C212 270 212 300 210 318" fill="none" stroke="#e0a84a" stroke-width="1.2" stroke-dasharray="3 2"/>`+[100,108,192,200].map(x=>`<circle cx="${x}" cy="328" r="1.8" fill="#c8b070" stroke="${OL}" stroke-width=".8"/>`).join('')
   else if(info.cardi)s+=clipTo(TORSO.loose,[110,190].map(x=>L(`M${x} 214 L${x} 330`,C.d,6,.35)).join(''))+P('M85 320 L142 320 L142 336 L85 336Z',C.s,2)+mir(P('M85 320 L142 320 L142 336 L85 336Z',C.s,2))+[244,266,288,310].map(y=>`<circle cx="138" cy="${y}" r="2.6" fill="${C.h}" stroke="${OL}" stroke-width="1"/>`).join('')+L('M100 230 C96 262 96 290 98 312',C.h,2,.4)
   else s+=P('M85 320 L142 320 L142 336 L85 336Z',C.s,2)+mir(P('M85 320 L142 320 L142 336 L85 336Z',C.s,2))+L('M108 254 L128 246',`#c8c8d0`,2)+L('M100 240 C96 262 96 290 98 312','#fff',2.4,.22)}
  return s}
 if(info.vest&&!back){s+=cel(TORSO.fit,info.sleeve,{sx:182,hx:110})+P('M126 210 L150 232 L140 242 L122 222Z','#f4f8fb',2)+mir(P('M126 210 L150 232 L140 242 L122 222Z','#f4f8fb',2));const v='M98 230 C108 218 128 214 138 216 L150 252 L162 216 C172 214 192 218 202 230 C207 262 206 298 204 330 L96 330 C94 298 93 262 98 230Z';s+=cel(v,o.topC,{sx:180,hx:110})+argyle(o.topC,v)+P('M95 316 L205 316 L204 332 L96 332Z',C.s,2.2)+L('M150 252 L150 316',C.d,1.2,.6);return s}
 if((k==='tecnica'||k==='neon')&&!back){const NE=info.acc||NEON;s+=cel(TORSO.fit.replace('332','318'),C.b,{sx:180,hx:108})+P('M86 312 L214 312 L210 330 L90 330Z','#17191d',2.2)+P('M84 238 C90 220 112 212 126 216 L121 248 C106 251 92 250 84 238Z',C.h,2.2)+L('M90 236 L118 240',NE,1.6)
  +P('M119 230 L119 196 C134 189 166 189 181 196 L181 230 C169 221 131 221 119 230Z',C.s,2.2)+L('M121 197 C136 191 164 191 179 197',NE,1.8)+L('M170 200 C162 236 152 276 142 318','#9aa4ac',2.2)+(k==='neon'?L('M100 250 L200 250 M100 270 L200 270',NE,2.2)+L('M100 250 L200 250 M100 270 L200 270',NE,8,.2)+L('M160 284 l14 -8 l-6 14 l14 -8',NE,2):L('M98 246 L196 304','#3a3f48',5)+L('M202 246 L104 304','#3a3f48',5)+`<rect x="141" y="266" width="18" height="14" rx="3" fill="#9aa4ac" stroke="${OL}" stroke-width="1.6"/><rect x="146" y="270" width="8" height="6" rx="1" fill="${NE}"/>`)
  +L('M94 296 L132 296',NE,2)+L('M94 296 L132 296',NE,7,.2);return s}
 if(info.crop&&!back){s+=cel('M90 236 C97 216 120 210 137 212 L163 212 C180 210 203 216 210 236 C214 264 209 296 210 326 L90 326 C91 296 86 264 90 236Z',o.skin,{sx:182,hx:110,hl:.3})+`<path d="M148 312 c2 3 4 3 4 0" fill="none" stroke="${S.d}" stroke-width="1.6"/>`;shape=shape.replace(/332|336|338/g,'298')}
 s+=cel(shape,C.b,{sx:info.t==='loose'?184:180,hx:110});
 if(info.stripes)s+=stripes(o.topC,shape);
 if(info.quilt)s+=quilt(o.topC,shape);
 if(info.floral)s+=floral(o.topC,shape);
 if(info.plaid)s+=plaid(o.topC,shape);
 if(info.knit){s+=clipTo(shape,[120,150,180].map(x=>L(`M${x} 214 C${x+6} 226 ${x-6} 238 ${x} 250 C${x+6} 262 ${x-6} 274 ${x} 286 C${x+6} 298 ${x-6} 310 ${x} 322`,C.d,2.4,.6)+L(`M${x-12} 214 L${x-12} 330 M${x+12} 214 L${x+12} 330`,C.s,1.2,.6)).join(''))}
 if(back){s+=L('M150 222 L150 330',C.d,1.2,.5)+L('M114 250 Q130 262 128 280 M186 250 Q170 262 172 280',C.d,1.4,.5);
  if(info.neck==='hood')s+=P('M114 212 C110 240 130 262 150 264 C170 262 190 240 186 212 C172 206 128 206 114 212Z',C.s)+L('M126 222 C134 248 166 248 174 222',C.d,1.4,.7);
  if(info.neck==='collar')s+=P('M126 212 C136 222 164 222 174 212 L172 224 C160 232 140 232 128 224Z',C.h,2);
  if(info.t==='loose')s+=P('M85 322 L215 322 L215 338 L85 338Z',C.s,2.2);
  if(k==='tecnica')s+=L('M100 260 L200 260',NEON,2)+L('M100 260 L200 260',NEON,7,.2);
  return s}
 if(info.neck==='crew')s+=L('M128 212 C136 226 164 226 172 212',C.d,4)+L('M118 250 Q126 262 122 276 M182 250 Q174 262 178 276',C.d,1.5,.7)+(info.crop?'':L('M92 326 L208 326',C.d,1.2,.5))+(info.print||info.sport||info.stripes||info.crop?'':`<path d="M138 262 l12 -10 l12 10 l-12 10z" fill="${C.h}" stroke="${C.d}" stroke-width="1.4" opacity=".9"/>`);
 if(info.print)s+=`<circle cx="150" cy="262" r="20" fill="#efe9df" stroke="${OL}" stroke-width="1.6"/><path d="M138 258 C138 246 162 246 162 258 C162 266 158 268 156 272 L144 272 C142 268 138 266 138 258Z" fill="${C.d}"/><circle cx="145" cy="259" r="3.4" fill="#efe9df"/><circle cx="155" cy="259" r="3.4" fill="#efe9df"/><path d="M147 276 h6 M146 280 h8" stroke="${C.d}" stroke-width="2"/>`+L('M126 286 L174 286','#ffc21a',3);
 if(info.sport)s+=`<text x="150" y="284" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="38" fill="#f4f1ea" stroke="${OL}" stroke-width="1.6">10</text>`+L('M92 240 L96 326 M208 240 L204 326','#f4f1ea',4);
 if(info.neck==='polo')s+=P('M130 210 L150 226 L142 236 L124 218Z',C.h,2)+mir(P('M130 210 L150 226 L142 236 L124 218Z',C.h,2))+L('M150 226 L150 254',C.d,1.6)+`<circle cx="153" cy="236" r="2" fill="#efe9df" stroke="${OL}"/><circle cx="153" cy="248" r="2" fill="#efe9df" stroke="${OL}"/>`+L('M118 250 Q126 262 122 276 M182 250 Q174 262 178 276',C.d,1.5,.7)+`<path d="M170 250 l6 -4 l6 4 l-6 4z" fill="${C.h}" stroke="${OL}" stroke-width="1"/>`;
 if(info.zip)s+=L('M150 214 L150 334','#c8c8d0',2.4)+L('M150 214 L150 334',OL,.8,.6)+`<rect x="146" y="232" width="8" height="12" rx="2" fill="#c8c8d0" stroke="${OL}" stroke-width="1.2"/>`;
 if(info.patch)s+=`<rect x="110" y="244" width="22" height="14" rx="2" fill="#e8442e" stroke="${OL}" stroke-width="1.4"/>`+L('M114 251 H128',"#ffc21a",2)+P('M118 300 C114 304 114 312 118 316 L132 316 L132 300Z',C.s,1.6)+mir(P('M118 300 C114 304 114 312 118 316 L132 316 L132 300Z',C.s,1.6));
 if(info.side)s+=L('M98 228 C104 260 104 300 100 332','#f4f1ea',3)+L('M106 226 C112 260 112 300 108 332','#f4f1ea',3)+mir(L('M98 228 C104 260 104 300 100 332','#f4f1ea',3)+L('M106 226 C112 260 112 300 108 332','#f4f1ea',3));
 if(info.neck==='collar')s+=P('M126 210 L150 232 L140 242 L122 222Z',C.h,2)+mir(P('M126 210 L150 232 L140 242 L122 222Z',C.h,2))+L('M150 234 L150 330',C.d,1.4)+[248,268,288,308].map(y=>`<circle cx="153" cy="${y}" r="2" fill="${C.h}" stroke="${OL}" stroke-width="1"/>`).join('')+P('M164 248 h18 v16 c-6 3 -12 3 -18 0z',C.s,1.6);
 if(info.neck==='hood'){s+=P('M85 320 L215 320 L214 338 L86 338Z',C.s,2.2)+L('M96 322 L96 336 M110 322 L110 336 M124 322 L124 336 M138 322 L138 336 M152 322 L152 336 M166 322 L166 336 M180 322 L180 336 M194 322 L194 336 M208 322 L208 336',C.d,1,.6)
  +P('M113 282 C111 300 111 312 113 320 L187 320 C189 312 189 300 187 282 C170 277 130 277 113 282Z',C.s,2)+L('M118 286 C134 283 166 283 182 286',C.h,1.4,.7)
  +P('M112 230 C114 208 136 202 150 208 C164 202 186 208 188 230 C176 222 164 224 150 230 C136 224 124 222 112 230Z',C.h,2.2)+L('M141 226 C139 240 141 252 139 264','#efe9df',1.8)+L('M159 226 C161 240 159 252 161 266','#efe9df',1.8)
  +`<rect x="136.5" y="263" width="5" height="7" rx="1.5" fill="#cfc6b8" stroke="${OL}" stroke-width="1.2"/><rect x="158.5" y="265" width="5" height="7" rx="1.5" fill="#cfc6b8" stroke="${OL}" stroke-width="1.2"/>`+L('M118 250 Q126 258 124 270 M182 248 Q174 258 178 272',C.d,1.6,.8)}
 if(info.neck==='rib')s+=P('M124 210 C132 226 168 226 176 210 L180 214 C172 234 128 234 120 214Z',C.s,2)+P('M85 320 L215 320 L214 338 L86 338Z',C.s,2.2)+L('M96 322 L96 336 M106 322 L106 336 M116 322 L116 336 M126 322 L126 336 M136 322 L136 336 M146 322 L146 336 M156 322 L156 336 M166 322 L166 336 M176 322 L176 336 M186 322 L186 336 M196 322 L196 336 M206 322 L206 336',C.d,1,.6);
 if(info.dress)s+=P('M92 292 L208 292 L208 302 L92 302Z',C.d,1.8)+`<path d="M150 292 l-10 -6 l0 16z M150 292 l10 -6 l0 16z" fill="${C.h}" stroke="${OL}" stroke-width="1.2"/>`+L('M124 214 C134 228 166 228 176 214',C.d,3);
 return s}
function armFront(o,back){const info=topInfo(o.top),C=tone(info.sleeve||o.topC||'#4a5054'),S=tone(o.skin),a=info.a;let s='';
 if(a==='skin')s+=cel(ARM.skin,o.skin,{sx:94,hx:80});
 else if(a==='short'||a==='puff'){s+=cel(ARM.skin,o.skin,{sx:94,hx:80})+cel(a==='puff'?ARM.puff:ARM.short,C.b,{sx:94,hx:80})+(info.stripes?stripes(o.topC,ARM.short):'')+(info.sport?L('M78 248 L96 252','#f4f1ea',3):'')+(a==='puff'?L('M78 268 C86 272 94 272 100 268',C.d,1.4,.7):'')}
 else{s+=cel(a==='loose'?ARM.loose:ARM.long,C.b,{sx:94,hx:78});
  if(info.plaid)s+=plaid(o.topC,ARM.long);if(info.quilt)s+=quilt(o.topC,a==='loose'?ARM.loose:ARM.long);if(info.side)s+=L('M84 242 C78 270 74 300 74 326','#f4f1ea',2.6)+L('M90 244 C84 272 80 302 80 328','#f4f1ea',2.6);if(info.denim)s+=`<path d="M96 250 C92 280 92 310 96 328" fill="none" stroke="#e0a84a" stroke-width="1.1" stroke-dasharray="3 2"/>`;
  s+=L('M74 290 Q84 296 94 290',C.d,1.4,.7);
  if(info.cuff)s+=P(a==='loose'?'M64 328 L99 330 L98 346 L66 344Z':'M68 326 L101 329 L100 344 L70 342Z',o.top==='tecnica'||o.top==='neon'?C.d:C.s,2.2)+(o.top==='tecnica'||o.top==='neon'?L('M70 336 L100 338',info.acc||NEON,1.8):'')}
 return s+HANDP(a==='loose'?82:85,344,S)}

function neckAcc(o,back){const n=o.neck||'nada',C=tone(o.neckC||'#b8342a');if(n==='nada')return'';
 if(back){if(n==='bufanda')return P('M120 206 C130 222 170 222 180 206 L182 222 C170 236 130 236 118 222Z',C.b,2);if(n==='panuelo')return P('M124 210 C136 222 164 222 176 210 L174 220 C162 230 138 230 126 220Z',C.b,1.8);if(n==='cadena')return L('M124 212 C136 222 164 222 176 212','#d8b040',2.4);return''}
 if(n==='corbata')return P('M144 222 L156 222 L154 232 L146 232Z',C.s,1.6)+cel('M146 232 L154 232 L159 290 L150 300 L141 290Z',C.b,{sx:152,hx:146,w:1.8})+L('M145 252 L156 246 M144 268 L157 262 M143 284 L158 278',C.h,1.6,.7);
 if(n==='pajarita')return P('M150 224 L130 214 L132 236Z',C.b,1.8)+P('M150 224 L170 214 L168 236Z',C.s,1.8)+`<rect x="145" y="218" width="10" height="12" rx="3" fill="${C.d}" stroke="${OL}" stroke-width="1.6"/>`;
 if(n==='panuelo')return P('M124 212 C136 224 164 224 176 212 L172 222 L150 256 L128 222Z',C.b,2)+`<path d="M172 222 L150 256 L158 226Z" fill="${C.s}"/>`+[[140,228],[156,232],[148,242],[164,224]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff" opacity=".8"/>`).join('');
 if(n==='bufanda')return P('M120 206 C126 226 174 226 180 206 L184 220 C178 240 122 240 116 220Z',C.b,2.2)+P('M160 228 L178 226 L182 292 L164 294Z',C.s,2)+L('M164 250 L180 248 M165 270 L181 268',C.h,3,.8)+L('M166 294 L166 302 M171 294 L171 302 M176 293 L176 301 M180 293 L180 300',C.b,1.8)+L('M124 214 C140 226 160 226 176 214',C.h,1.6,.6);
 if(n==='choker')return L('M134 206 C140 214 160 214 166 206',OL,6)+L('M134 206 C140 214 160 214 166 206',C.b,3.6)+[138,144,150,156,162].map(x=>`<path d="M${x-2} 212 L${x} 218 L${x+2} 212Z" fill="#c8c8d0" stroke="${OL}" stroke-width=".8"/>`).join('');
 if(n==='cadena')return`<path d="M128 214 C134 240 166 240 172 214" fill="none" stroke="#d8b040" stroke-width="2.6" stroke-dasharray="3 1.6"/><circle cx="150" cy="238" r="4.5" fill="#d8b040" stroke="${OL}" stroke-width="1.4"/><circle cx="148.5" cy="236.5" r="1.4" fill="#fff8d0"/>`;
 return''}
function bagFront(o,back){const b=o.bag||'sinbolsa',C=tone(o.bagC||'#3a4a5a');if(b==='sinbolsa')return'';
 if(b==='mochila'){if(back)return cel('M100 232 C100 220 112 214 124 214 L176 214 C188 214 200 220 200 232 L204 318 C204 328 196 334 186 334 L114 334 C104 334 96 328 96 318Z',C.b,{sx:180,hx:110})+P('M110 270 L190 270 L188 318 C188 324 184 326 178 326 L122 326 C116 326 112 324 112 318Z',C.s,2)+L('M112 274 L188 274','#d8d0c0',1.6,.8)+`<rect x="144" y="268" width="12" height="8" rx="2" fill="#d8d0c0" stroke="${OL}" stroke-width="1.2"/>`+L('M120 232 L180 232',C.d,1.4,.7);
  return L('M108 226 C114 258 112 290 106 316',C.d,7)+L('M192 226 C186 258 188 290 194 316',C.d,7)+L('M108 226 C114 258 112 290 106 316',C.b,4)+L('M192 226 C186 258 188 290 194 316',C.b,4)}
 if(b==='rinonera'){if(back)return L('M86 316 L214 316',OL,6)+L('M86 316 L214 316',C.b,3.6);return L('M86 314 C120 318 180 318 214 314',OL,6)+L('M86 314 C120 318 180 318 214 314',C.b,3.6)+cel('M120 304 C120 298 126 296 132 296 L170 296 C176 296 182 298 182 304 L182 322 C182 328 176 330 170 330 L132 330 C126 330 120 328 120 322Z',C.b,{sx:170,hx:128})+L('M124 306 C140 310 162 310 178 306',C.h,1.6)+`<rect x="145" y="302" width="10" height="6" rx="1.5" fill="#c8c8d0" stroke="${OL}" stroke-width="1"/>`}
 if(b==='bandolera'){const st=back?'M190 224 L108 306':'M110 224 L192 306';return L(st,OL,7)+L(st,C.b,4.4)+(back?'':cel('M180 296 C180 290 186 288 192 288 L220 290 C226 290 228 294 228 300 L226 326 C226 332 222 334 216 334 L186 334 C180 334 178 330 178 324Z',C.b,{sx:212,hx:186})+P('M180 296 L228 298 L226 312 C212 316 194 316 180 312Z',C.s,1.8)+`<rect x="198" y="306" width="10" height="7" rx="2" fill="#c8bfae" stroke="${OL}" stroke-width="1.2"/>`)}
 return''}
function hatFront(o,back){const h=o.hat||'none';if(h==='none')return'';const C=tone(o.hatC||'#ffc21a');
 const crown='M96 120 C92 80 120 58 150 58 C180 58 208 80 204 120 C180 112 120 112 96 120Z';
 if(h==='gorra'){if(back)return cel(crown,C.b,{sx:180,hx:118})+`<path d="M132 120 C134 106 166 106 168 120Z" fill="${tone(o.hair).b}" stroke="${OL}" stroke-width="1.6"/>`+L('M134 114 L166 114',C.d,2);
  return cel(crown,C.b,{sx:180,hx:118})+L('M150 60 L150 112 M122 66 C126 84 128 100 126 114 M178 66 C174 84 172 100 174 114',C.d,1.4,.7)+`<circle cx="150" cy="59" r="4" fill="${C.d}" stroke="${OL}" stroke-width="1.4"/>`+cel('M88 118 C108 104 192 104 212 118 C218 130 198 138 150 136 C102 138 82 130 88 118Z',C.d,{sx:190,hx:110,w:2.2})+`<path d="M138 84 h24 v14 h-24z" fill="#f4f1ea" stroke="${OL}" stroke-width="1.4"/>`+L('M143 91 L157 91',C.b,3)}
 if(h==='gorrarev'){if(back)return cel(crown,C.b,{sx:180,hx:118})+cel('M88 118 C108 104 192 104 212 118 C218 130 198 138 150 136 C102 138 82 130 88 118Z',C.d,{sx:190,hx:110,w:2.2});
  return cel(crown,C.b,{sx:180,hx:118})+`<path d="M132 120 C134 104 166 104 168 120Z" fill="${tone(o.hair).b}" stroke="${OL}" stroke-width="1.6"/>`+L('M134 112 L166 112',C.d,2.4)+`<rect x="146" y="108" width="8" height="6" rx="1" fill="#c8bfae" stroke="${OL}" stroke-width="1"/>`+L('M122 66 C126 84 128 100 126 114 M178 66 C174 84 172 100 174 114',C.d,1.4,.7)+`<circle cx="150" cy="59" r="4" fill="${C.d}" stroke="${OL}" stroke-width="1.4"/>`}
 if(h==='lana'||h==='pompon'){let s=cel('M94 124 C90 80 118 52 150 52 C182 52 210 80 206 124Z',C.b,{sx:180,hx:118})+clipTo('M94 124 C90 80 118 52 150 52 C182 52 210 80 206 124Z',[100,112,124,136,148,160,172,184,196].map(x=>L(`M${x} 50 L${x} 124`,C.d,1.4,.45)).join(''))+cel('M90 110 C120 98 180 98 210 110 L210 130 C180 120 120 120 90 130Z',C.s,{sx:190,hx:110,w:2.2})+clipTo('M90 110 C120 98 180 98 210 110 L210 130 C180 120 120 120 90 130Z',[96,106,116,126,136,146,156,166,176,186,196,206].map(x=>L(`M${x} 96 L${x} 132`,C.d,1.4,.6)).join(''));
  if(h==='pompon')s+=L('M96 84 C120 76 180 76 204 84',C.h,5,.7)+`<path d="${curlBlob(150,44,17,15,14,0,Math.PI*2,.18)}Z" fill="${C.h}" stroke="${OL}" stroke-width="2"/>`+L('M142 38 C146 34 152 34 156 36',`#fff`,2,.7);
  return s}
 if(h==='boina')return cel('M88 106 C82 78 128 58 170 62 C214 66 232 92 212 110 C182 120 120 120 88 106Z',C.b,{sx:190,hx:116})+P('M94 104 C130 116 176 116 210 106 L208 116 C176 124 130 124 96 114Z',C.d,2)+`<path d="M160 58 l4 -8 l4 8z" fill="${C.d}" stroke="${OL}" stroke-width="1.4"/>`+L('M110 80 C130 68 160 64 186 70',C.h,3,.7);
 if(h==='sombrero')return cel('M112 104 C110 70 124 50 150 52 C176 50 190 70 188 104Z',C.b,{sx:172,hx:124})+L('M138 56 C146 64 154 64 162 56',C.d,2)+P('M112 92 L188 92 L188 104 L112 104Z','#1b1416',2)+cel('M66 112 C88 94 212 94 234 112 C240 124 202 128 150 126 C98 128 60 124 66 112Z',C.b,{sx:200,hx:100})+L('M76 116 C110 122 190 122 224 116',C.d,1.6,.7);
 if(h==='bandana')return cel('M94 126 C88 84 118 58 150 58 C182 58 212 84 206 126 C180 114 120 114 94 126Z',C.b,{sx:182,hx:118})+[[120,80],[150,70],[180,82],[132,100],[168,98],[110,108],[190,108]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#f4f1ea" opacity=".9"/>`).join('')+L('M96 120 C120 110 180 110 204 120',C.d,2)+(back?P('M140 118 L150 130 L160 118 L170 150 L156 136 L150 152 L144 136 L130 150Z',C.b,1.8):'');
 if(h==='diadema')return L('M100 132 C94 82 206 82 200 132',OL,8)+L('M100 132 C94 82 206 82 200 132',C.b,5)+L('M114 96 C130 84 170 84 186 96',C.h,1.8,.8)+(back?'':`<path d="M172 86 c6 -10 18 -6 14 4 c10 -2 12 10 2 12 c4 8 -6 14 -12 6 c-4 8 -16 4 -12 -4 c-10 0 -10 -12 0 -12 c-4 -8 4 -14 8 -6z" fill="${C.h}" stroke="${OL}" stroke-width="1.4"/>`);
 if(h==='auriculares')return L('M100 146 C92 70 208 70 200 146',OL,9)+L('M100 146 C92 70 208 70 200 146',C.b,5)+L('M108 90 C126 70 174 70 192 90',C.h,2,.7)+cel('M86 134 C86 126 92 122 100 122 L106 122 L106 172 L100 172 C92 172 86 168 86 160Z',C.b,{sx:100,hx:90,w:2.2})+mir(cel('M86 134 C86 126 92 122 100 122 L106 122 L106 172 L100 172 C92 172 86 168 86 160Z',C.b,{sx:100,hx:90,w:2.2}))+L('M92 140 L92 156 M208 140 L208 156',NEON,2.4);
 return''}
function maskFront(o,back){if(!o.masked)return'';const d='M92 150 C84 96 118 58 150 58 C182 58 216 96 208 150 C210 188 186 214 150 214 C114 214 90 188 92 150Z';
 if(back)return cel(d,'#1f2124',{sx:178,hx:118})+clipTo(d,[80,100,120,140,160,180].map(y=>L(`M80 ${y} C120 ${y+6} 180 ${y+6} 220 ${y}`,'#000',1.2,.4)).join(''));
 return`<path d="${d} M106 136 C120 126 180 126 194 136 C196 158 178 166 150 166 C122 166 104 158 106 136Z" fill="#1f2124" fill-rule="evenodd" stroke="${OL}" stroke-width="2.4"/><path d="M180 70 C206 96 212 140 206 172 C200 192 186 206 168 212 C190 196 200 170 200 140 C200 110 192 86 180 70Z" fill="#141518"/>`+L('M106 136 C120 126 180 126 194 136 C196 158 178 166 150 166 C122 166 104 158 106 136Z','#3a3d42',1.6)+L('M118 190 C130 196 170 196 182 190',`#3a3d42`,1.6)+L('M120 80 C136 70 164 70 180 80',`#3a3d42`,2.4,.8)}

/* ====================== perfil (mirando a la izquierda) ====================== */
const SLEG={p:'M130 326 L172 326 C172 368 168 408 166 434 L136 434 C132 400 128 368 130 326Z',skin:'M134 330 L168 330 C168 370 165 410 163 436 L139 436 C136 400 132 370 134 330Z',shorts:'M130 326 L172 326 L171 378 L133 378Z'};
const SSHOE={sneaker:'M136 430 C120 434 102 444 102 458 C102 466 108 470 118 470 L168 470 C172 460 170 444 166 430Z',boot:'M136 416 L168 416 L170 450 C170 460 168 470 164 472 L110 472 C100 472 98 460 106 452 C118 446 132 444 136 432Z',canvas:'M136 432 C120 436 106 446 106 458 C106 466 112 468 120 468 L166 468 C170 458 168 444 164 432Z',dress:'M138 438 C124 440 108 450 108 460 C108 466 114 468 120 468 L166 468 C168 458 166 446 162 438Z'};
function legSide(o,far){const lg=o.legs,info=topInfo(o.top),C=tone(o.legsC||'#2f4566'),sh=shoeOf(o),dress=!!info.dress,bare=dress||lg==='corto'||lg==='falda'||lg==='plisada'||lg==='bermudas';let s='';
 if(bare)s+=cel(SLEG.skin,o.skin,{sx:158,hx:140});
 if(!dress){if(lg==='corto')s+=cel(SLEG.shorts,C.b,{sx:162,hx:136});else if(lg==='bermudas')s+=cel('M130 326 L172 326 L171 398 L134 398Z',C.b,{sx:162,hx:136});else if(lg==='plisada'){}else if(lg!=='falda'&&lg!=='faldalarga')s+=cel(lg==='leggings'||lg==='tela'?'M134 326 L170 326 C170 368 167 408 165 434 L139 434 C136 400 132 368 134 326Z':SLEG.p,C.b,{sx:160,hx:138})+(lg==='cargo'?P('M150 360 L170 360 L170 392 L152 392Z',C.s,1.6):'')+(lg==='chandal'?L('M168 334 L164 430','#f4f1ea',2.4):'')+(lg==='vaquero'?P('M136 420 L166 420 L166 434 L137 434Z',C.h,1.8):'')}
 const sc=sh==='boot'?'#2a2a30':sh==='dress'?'#3a2420':sh==='canvas'?(o.legsC||'#d8492e'):'#efe9df';
 s+=cel(SSHOE[sh],sc,{sx:156,hx:116,w:2.2})+(sh==='sneaker'?P('M100 458 C100 468 106 474 116 474 L168 474 L170 462Z','#b9b0a2',2)+L('M114 444 Q128 452 144 440','#d8492e',2.4):sh==='canvas'?P('M104 458 C104 468 110 472 118 472 L166 472 L166 462Z','#f3eee6',2):sh==='boot'?P('M102 466 L170 466 L170 474 L104 474Z','#121215',1.8)+L('M108 460 L168 460',NEON,1.6):P('M106 464 L166 464 L166 470 L108 470Z','#1a1010',1.6));
 return s}
function torsoSide(o){const info=topInfo(o.top),C=tone(o.topC||'#4a5054'),k=o.top,gordo=o.build==='gordo';let s='';
 const base=gordo?'M120 220 C98 238 92 290 102 336 L192 336 C198 290 196 240 182 220 C164 210 134 210 120 220Z':'M120 220 C106 236 104 272 108 334 L190 334 C196 290 194 240 182 220 C164 210 134 210 120 220Z';
 if(info.dress){const sk=info.dress==='short'?'M116 296 L184 296 C196 330 206 370 210 398 C176 406 120 406 90 398 C96 370 106 330 116 296Z':'M116 296 L184 296 C198 360 210 420 216 456 C180 466 116 466 84 456 C92 420 104 360 116 296Z';s+=cel(sk,C.b,{sx:176,hx:110})+L('M140 304 C134 340 128 380 124 400 M164 304 L168 400',C.d,1.4,.6)}
 if(o.legs==='plisada'&&!info.dress)s+=cel('M114 326 L186 326 C192 346 198 366 202 388 C170 396 130 396 98 388 C102 366 108 346 114 326Z',tone(o.legsC).b,{sx:176,hx:110})+plaid(o.legsC,'M114 326 L186 326 C192 346 198 366 202 388 C170 396 130 396 98 388 C102 366 108 346 114 326Z');
 if(o.legs==='falda'&&!info.dress)s+=cel('M114 326 L186 326 C194 346 200 366 204 384 C170 392 130 392 96 384 C100 366 106 346 114 326Z',tone(o.legsC).b,{sx:176,hx:110});
 if(o.legs==='faldalarga'&&!info.dress)s+=cel('M114 326 L186 326 C196 370 206 420 212 448 C176 458 124 458 88 448 C94 420 104 370 114 326Z',tone(o.legsC).b,{sx:178,hx:108});
 if(!info.dress&&o.legs!=='falda'&&o.legs!=='faldalarga'&&o.legs!=='plisada')s+=P('M112 322 L188 322 L188 338 L112 338Z',tone(o.legsC||'#2f4566').s,2);
 if(info.coat)s+=cel('M118 236 C108 290 104 350 100 404 L192 404 C194 340 192 280 184 230Z',C.b,{sx:174,hx:112});
 if(info.t==='tank'){s+=cel(base,o.skin,{sx:172,hx:120,hl:.3})+cel(base.replace('M124 220','M128 232').replace('C162 212 136 212 124 220','C166 226 140 228 128 232'),C.b,{sx:172,hx:120});return s}
 if(info.neck==='hood')s+=P('M164 214 C188 210 200 230 192 250 C182 242 172 232 164 224Z',C.s);
 s+=cel(info.dress?base.replace(/334/g,'300'):base,C.b,{sx:170,hx:120});
 if(info.plaid)s+=plaid(o.topC,base);
 if(info.knit)s+=clipTo(base,L('M140 220 C146 236 134 252 140 268 C146 284 134 300 140 316',C.d,2.4,.6)+L('M156 220 C162 236 150 252 156 268 C162 284 150 300 156 316',C.d,2.4,.6));
 if(info.inner)s+=P('M114 236 C112 260 112 300 114 330 L124 330 L130 236Z',info.inner,1.6)+L('M128 232 C126 270 126 300 126 330',C.d,2);
 if(info.neck==='collar')s+=P('M126 214 L142 214 L134 232 Z',C.h,1.8)+L('M118 240 L116 330',C.d,1.2,.6);
 if(info.neck==='hood')s+=P('M112 324 L188 324 L188 338 L112 338Z',C.s,2)+P('M112 280 L140 280 L140 316 L112 316Z',C.s,1.8);
 if(info.neck==='rib')s+=P('M112 322 L188 322 L188 338 L112 338Z',C.s,2);
 if(k==='tecnica')s+=P('M122 196 L154 196 L156 226 L120 226Z',C.s,2)+L('M122 198 L154 198',NEON,1.8)+L('M118 290 L186 290',NEON,2)+L('M118 290 L186 290',NEON,7,.2)+L('M130 230 L140 330','#3a3f48',4);
 if(k==='traje')s+=`<path d="M124 216 L132 250 L118 246Z" fill="#f2efe8" stroke="${OL}" stroke-width="1.4"/>`+L('M114 340 L186 340',C.d,1.2,.5);
 if(info.neck==='crew')s+=L('M126 214 C134 222 150 222 158 214',C.d,3.4);
 const n=o.neck||'nada',N=tone(o.neckC||'#b8342a');
 if(n==='corbata')s+=P('M118 226 L126 226 L124 290 L116 296 L112 288Z',N.b,1.6);
 if(n==='bufanda')s+=P('M122 204 C140 218 164 218 176 204 L178 222 C162 234 138 234 120 222Z',N.b,2)+P('M118 224 L132 224 L130 284 L116 284Z',N.s,1.8);
 if(n==='panuelo')s+=P('M120 210 C138 222 160 222 172 210 L170 222 L124 240 Z',N.b,1.8);
 if(n==='cadena')s+=L('M124 214 C122 230 126 240 132 244','#d8b040',2.4);
 if(n==='pajarita')s+=P('M114 222 L126 216 L126 230Z',N.b,1.6);
 return s}
function armSide(o){const info=topInfo(o.top),C=tone(o.topC||'#4a5054'),S=tone(o.skin),a=info.a;
 const sl='M138 226 C132 256 134 300 137 334 L163 334 C166 300 168 256 162 226 C156 220 144 220 138 226Z';let s='';
 if(a==='skin'||a==='short'||a==='puff')s+=cel(sl,o.skin,{sx:156,hx:142});
 if(a==='short'||a==='puff')s+=cel('M136 226 C132 244 132 262 134 278 L166 278 C168 262 168 244 162 226 C156 218 142 218 136 226Z',C.b,{sx:156,hx:140});
 if(a==='long'||a==='loose'){s+=cel(a==='loose'?'M136 226 C128 256 130 300 133 336 L167 336 C170 300 172 256 164 226 C156 218 144 218 136 226Z':sl,C.b,{sx:156,hx:140});if(info.plaid)s+=plaid(o.topC,sl);if(info.cuff)s+=P('M135 324 L165 324 L165 338 L135 338Z',C.s,2);if(o.top==='tecnica')s+=L('M136 330 L164 330',NEON,1.8)}
 return s+P('M138 336 C134 348 140 360 150 360 C160 360 166 348 162 336Z',S.b,2.2)+P('M156 340 C162 344 162 352 158 356Z',S.s,1.4)}
function headSide(o){const S=tone(o.skin),H=tone(o.hair),E=tone(o.eyes||'#4a3020'),ex=EXPR[o.expr]||EXPR.tranquilo,f=fem(o),st=HAIR[o.style]?o.style:'corto',hs=HAIR[st],M=mk(o);let s='';
 if(!o.masked&&hs.sdx&&['coleta','trenzas','largo','media','flequillo'].includes(st))s+=hs.sdx(H);
 if(!o.masked&&(st==='afro'||st==='rizado'))s+=hs.sdx(H);
 s+=P('M140 186 L138 228 L172 228 L174 186Z',S.b,2.2)+`<path d="M140 190 L140 210 C152 216 164 214 172 204 L172 190Z" fill="${S.d}" opacity=".7"/>`;
 s+=cel(SIDEHEAD,o.skin,{sx:178,hx:112});
 const id='z'+(++uid);
 const eyeS=()=>`<clipPath id="${id}"><path d="M106 150 C108 140 122 138 127 146 C123 154 110 156 106 150Z"/></clipPath><path d="M106 150 C108 140 122 138 127 146 C123 154 110 156 106 150Z" fill="#fbf6ee"/><g clip-path="url(#${id})"><circle cx="113" cy="148" r="${f?7.5:6.5}" fill="${E.b}"/><circle cx="112" cy="148" r="3.2" fill="#160d10"/><circle cx="110" cy="145" r="2" fill="#fff"/>${ex.lid?`<path d="M100 120 H130 V${ex.lid[1]} L100 ${ex.lid[1]}Z" fill="${S.s}"/>`:''}</g>`
  +L('M104 150 C107 139 122 136 129 145',OL,f?3.4:2.8)+(f||M==='ojos'||M==='todo'?L('M106 144 L100 140',OL,2.2):'');
 s+=eyeS()
  +`<g transform="translate(0 ${ex.dy}) rotate(${ex.b[0]*.8} 116 128)">${L('M104 130 C110 124 122 124 128 128',H.d,f?3:4.4)}</g>`
  +`<ellipse cx="124" cy="168" rx="8" ry="4.5" fill="#ff7a92" opacity="${M==='colorete'||M==='todo'?.5:f?.3:.12}"/>`
  +L(o.expr==='sonriente'?'M103 181 C108 186 114 185 118 181':o.expr==='triste'?'M104 185 C108 182 112 182 116 185':o.expr==='sorprendido'?'M103 182 C106 188 110 188 112 182':o.expr==='malote'?'M104 183 C110 184 114 182 118 178':'M104 182 C108 184 112 183 115 181',(M==='labios'||M==='todo')?'#b8343e':OL,2.2)
  +P('M164 136 C180 130 186 160 168 166 C164 156 162 146 164 136Z',S.b,2.2)+L('M168 142 C174 146 174 154 169 158',S.d,1.6);
 const mark=markOf(o);if(mark==='pecas')s+=[[120,166],[126,170],[132,166]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.1" fill="#9a5a48" opacity=".7"/>`).join('');if(mark==='tirita')s+=`<rect x="118" y="160" width="20" height="9" rx="4" transform="rotate(-20 128 164)" fill="#e9c79a" stroke="${OL}" stroke-width="1.4"/>`;s+=scarSide(o);
 const F=o.facial||'no';if(F==='barba')s+=P('M104 176 C104 192 112 204 124 206 C146 208 168 200 182 184 C172 176 160 170 150 168 C140 178 120 182 104 176Z',H.b,2)+L('M100 176 C106 172 114 172 118 176',H.b,4);else if(F==='bigote')s+=L('M100 176 C106 172 114 172 118 176',H.b,4);else if(F==='perilla')s+=L('M100 176 C106 172 114 172 118 176',H.b,4)+P('M103 190 C104 200 112 204 120 202 L118 192Z',H.b,1.6);else if(F==='sombra')s+=`<path d="M104 176 C104 192 112 204 124 206 C146 208 168 200 182 184 C170 178 158 174 150 170 C140 180 120 184 104 176Z" fill="${H.b}" opacity=".3"/>`;
 if(o.masked){s+=cel('M96 132 C92 90 124 60 158 60 C196 62 218 96 214 136 C212 162 202 178 188 188 C172 204 142 212 114 206 C102 202 98 192 98 180 C96 172 88 168 86 160 C86 150 94 144 98 140Z','#1f2124',{sx:180,hx:110})+`<path d="M97 137 C112 133 128 134 136 138 C136 152 128 160 112 160 C100 160 96 150 97 137Z" fill="${S.b}" stroke="${OL}" stroke-width="2"/>`+eyeS()}
 else if(st!=='calvo'){
  if(hs.sdthin)s+=hs.sdx(H);
  else if(st==='rapado')s+=hs.sd(H);
  else{s+=cel(SIDECAP,H.b,{sx:190,hx:130})+L('M120 84 C140 70 170 70 190 84',H.h,4,.8)+L('M128 114 C140 104 160 102 176 108 M150 96 C164 96 180 104 190 116',H.d,1.4,.6);
   if(st==='despeinado')s+=hs.sdx(H);if(st==='mono')s+=hs.sdx(H);if(st==='flequillo')s+=P('M98 132 C94 116 104 106 122 108 L124 132 C116 128 106 128 98 132Z',H.b,2)}
  if(st==='cresta'){}}
 const g=o.glasses||'no';
 if(g==='visor')s+=`<path d="M96 138 L170 136 L170 154 L98 158Z" fill="${NEON}" opacity=".75" stroke="${OL}" stroke-width="2"/>`;
 else if(g==='redondas')s+=`<circle cx="114" cy="148" r="13" fill="rgba(200,230,250,.2)" stroke="#2a2328" stroke-width="3"/>`+L('M127 146 L166 144','#2a2328',2.6);
 else if(g==='cuadradas')s+=`<rect x="100" y="138" width="27" height="20" rx="4" fill="rgba(200,230,250,.2)" stroke="#2a2328" stroke-width="3"/>`+L('M127 146 L166 144','#2a2328',2.6);
 else if(g==='sol')s+=`<path d="M100 140 L128 140 C128 152 122 158 112 158 C104 158 100 150 100 140Z" fill="#1b1d22" stroke="#111" stroke-width="2.4"/>`+L('M128 143 L166 144','#111',2.6);
 const h=o.hat||'none',C=tone(o.hatC||'#ffc21a');
 if(h==='gorra')s+=cel('M104 118 C100 84 124 60 156 60 C190 60 212 88 210 124 C180 114 140 112 104 118Z',C.b,{sx:186,hx:124})+cel('M108 116 C90 114 70 118 64 126 C76 130 96 130 112 128Z',C.d,{sx:96,hx:76,w:2.2});
 else if(h==='gorrarev')s+=cel('M98 120 C94 86 120 60 154 60 C188 60 208 86 206 122 C170 112 130 112 98 120Z',C.b,{sx:184,hx:120})+cel('M200 112 C218 110 236 116 242 124 C230 128 214 128 202 126Z',C.d,{sx:228,hx:206,w:2.2});
 else if(h==='lana'||h==='pompon')s+=cel('M98 126 C92 86 120 54 156 54 C192 54 216 86 212 130Z',C.b,{sx:186,hx:124})+cel('M96 114 C130 104 180 104 214 116 L214 134 C180 124 130 124 96 132Z',C.s,{sx:200,hx:110,w:2.2})+(h==='pompon'?`<path d="${curlBlob(160,46,16,14,14,0,Math.PI*2,.18)}Z" fill="${C.h}" stroke="${OL}" stroke-width="2"/>`:'');
 else if(h==='boina')s+=cel('M96 110 C90 80 130 62 174 66 C214 70 232 94 214 112 C180 120 126 120 96 110Z',C.b,{sx:192,hx:120});
 else if(h==='sombrero')s+=cel('M118 104 C116 70 132 52 158 54 C184 52 196 70 194 104Z',C.b,{sx:180,hx:130})+P('M118 92 L194 92 L194 104 L118 104Z','#1b1416',2)+cel('M74 110 C100 98 216 98 238 110 C236 120 200 122 156 120 C112 122 74 120 74 110Z',C.b,{sx:206,hx:100});
 else if(h==='bandana')s+=cel('M98 126 C92 86 120 56 156 56 C192 56 216 86 212 130 C180 116 130 116 98 126Z',C.b,{sx:186,hx:124})+P('M206 112 L226 104 L222 122Z M206 118 L224 128 L212 134Z',C.s,1.8);
 else if(h==='diadema')s+=L('M120 74 C140 62 172 66 180 90 C184 104 182 120 178 134',OL,8)+L('M120 74 C140 62 172 66 180 90 C184 104 182 120 178 134',C.b,5);
 else if(h==='auriculares')s+=L('M150 64 C170 62 178 90 176 136',OL,9)+L('M150 64 C170 62 178 90 176 136',C.b,5)+cel('M162 128 C162 120 168 116 176 116 C186 116 190 124 190 134 L190 160 C190 168 184 172 176 172 C168 172 162 166 162 160Z',C.b,{sx:182,hx:168,w:2.2})+L('M170 132 L170 156',NEON,2.4);
 return s}

/* ====================== montaje ====================== */
function widths(o){let tw=1,lw=1;if(o.sex==='h'){tw=1.05}else if(o.sex==='m'){tw=.94;lw=.97}
 const b=o.build;if(b==='delgado'){tw*=.87;lw*=.86}else if(b==='atletico'){tw*=1.12;lw*=1.04}else if(b==='gordo'){tw*=1.08;lw*=1.12}return{tw,lw}}
const SX=w=>`translate(150 0) scale(${w.toFixed(3)} 1) translate(-150 0)`;
function headFront(o){const H=tone(o.hair),st=HAIR[o.style]?o.style:'corto',hs=HAIR[st],f=fem(o),S=tone(o.skin),masked=!!o.masked;
 const ear=P('M103 142 C90 136 87 160 102 167Z',S.b,2.2)+L('M99 147 C95 150 96 157 100 160',S.d,1.6);
 const head=f?HEAD.f:HEAD.m;
 let s=masked?'':hs.b(H);
 s+=`<g>`+ear+mir(P('M103 142 C90 136 87 160 102 167Z',S.s,2.2)+L('M99 147 C95 150 96 157 100 160',S.d,1.6))+cel(head,o.skin,{sx:184,hx:112,hl:.25});
 s+=`<path d="${f?'M199 131 C201 161 189 185 169 198 C160 204 151 205 151 205 C171 194 186 172 190 150 C192 140 194 134 199 131Z':'M201 129 C202 158 194 179 177 194 C166 203 152 205 152 205 C172 193 186 172 191 148 C193 139 196 133 201 129Z'}" fill="${S.s}"/>`;
 s+=faceFront(o)+marksFront(o)+scarFront(o)+beardFront(o)+mouthFront(o);
 if(o.facial==='barba')s+=mouthFront(o);
 if(masked)s+=maskFront(o)+faceFront({...o,brow:o.brow,expr:o.expr}).replace(/<ellipse[^>]*>/g,'');
 else s+=hs.f(H);
 s+=glassesFront(o)+hatFront(o)+'</g>';
 return s}
function headBack(o){const H=tone(o.hair),st=HAIR[o.style]?o.style:'corto',hs=HAIR[st],S=tone(o.skin),f=fem(o);
 let s=P('M103 142 C90 136 87 160 102 167Z',S.b,2.2)+mir(P('M103 142 C90 136 87 160 102 167Z',S.s,2.2))+cel(f?HEAD.f:HEAD.m,o.skin,{sx:184,hx:112,hl:.2});
 if(o.masked)return s+maskFront(o,1)+hatFront(o,1);
 if(st==='calvo')s+=L('M120 90 C134 80 160 80 176 88',S.h,4,.6);
 else if(hs.bkx)s+=hs.bkx(H);
 else if(st==='rapado')s+=hs.bk(H);
 else s+=cel(COVER,H.b,{sx:184,hx:118})+L('M116 88 C132 74 166 72 184 86',H.h,4,.8)+L('M130 120 C140 150 146 170 148 190 M168 118 C162 150 158 170 156 190',H.d,1.4,.6);
 if(st==='despeinado')s+=P('M118 70 C116 56 126 46 134 44 C134 54 140 58 146 56 C148 46 156 38 166 36 C162 46 166 54 172 56 C180 48 190 48 196 54 C188 58 188 66 192 74 C170 62 140 60 118 70Z',H.b,2);
 return s+hatFront(o,1)}
function svgBody(o,dir,frame){uid=0;const{tw,lw}=widths(o),hands=!!o.hands;
 const ph=frame?(frame-1)/6*Math.PI*2:0,sn=Math.sin(ph),bob=frame?-Math.abs(Math.cos(ph))*2.2+1:0;
 let s='';
 if(dir===2){const ang=frame?sn*24:0,arm=frame?-sn*26:0;
  const far=legSide(o,0),near=legSide(o,0);
  s+=`<g transform="translate(0 ${bob})">`;
  s+=`<g transform="rotate(${hands?-150:-arm} 150 232)" opacity=".92"><g style="filter:brightness(.78)">${armSide(o)}</g></g>`;
  s+=`<g transform="rotate(${-ang} 151 334)"><g style="filter:brightness(.8)">${far}</g></g><g transform="rotate(${ang} 151 334)">${near}</g>`;
  if(o.bag==='mochila')s+=cel('M176 228 C196 226 210 240 210 262 L210 312 C210 324 202 330 190 330 L178 330Z',o.bagC||'#3a4a5a',{sx:200,hx:184});
  s+=torsoSide(o);
  if(o.bag==='bandolera')s+=L('M128 226 L176 300',OL,7)+L('M128 226 L176 300',tone(o.bagC||'#2a2e30').b,4.4)+cel('M166 296 L196 296 L196 330 L166 330Z',o.bagC||'#2a2e30',{sx:188,hx:170});
  if(o.bag==='mochila')s+=L('M136 224 C130 260 132 290 140 318',tone(o.bagC||'#3a4a5a').d,6);
  s+=`<g transform="rotate(${hands?-150:arm} 150 232)">${armSide(o)}</g>`;
  s+=`</g><g transform="translate(0 ${bob})">${headSide(o)}</g>`;
  return s}
 const back=dir===1,lift=frame?Math.max(0,sn)*9:0,lift2=frame?Math.max(0,-sn)*9:0,asw=frame?sn*3.5:0;
 s+=`<g transform="translate(0 ${bob})">`;
 if(back&&!o.masked){const H=tone(o.hair),st=HAIR[o.style]?o.style:'corto';if(st==='largo'||st==='media'||st==='trenzas'||st==='coleta'){}}
 s+=`<g transform="${SX(lw)}"><g transform="translate(0 ${-lift})">${legFront(o,back)}</g>${mir(`<g transform="translate(0 ${-lift2})">${legFront(o,back)}</g>`)}${hips(o,back)}${skirtTop(o)}</g>`;
 if(!back&&!o.masked&&HAIR[o.style]&&['largo','media','coleta','flequillo','rizado','afro','mono'].includes(o.style)){}
 const S=tone(o.skin);
 s+=`<g transform="${SX(tw)}">`+P('M137 190 L137 224 C143 230 157 230 163 224 L163 190Z',S.b,2.2)+`<path d="M137 194 C145 212 155 212 163 194 L163 208 C155 218 145 218 137 208Z" fill="${S.d}" opacity=".85"/>`;
 if(!back&&!o.masked&&['largo','media','flequillo','rizado','afro'].includes(o.style)){}
 s+=torsoFront(o,back)+neckAcc(o,back)+bagFront(o,back)+`</g>`;
 const dx=(tw-1)*62,arm=a=>hands?`<g transform="rotate(158 92 240)">${a}</g>`:a;
 const A=armFront(o,back);
 s+=`<g transform="translate(${-dx} ${asw})">${arm(A)}</g><g transform="translate(${dx} ${-asw})">${mir(arm(A))}</g>`;
 s+=`</g><g transform="translate(0 ${bob})">${back?headBack(o):headFront(o)}</g>`;
 return s}
/* el pelo largo por detrás va antes del cuerpo: lo separamos para el frente */
function svgFull(o,dir,frame,{vb='30 20 240 462',w,h,extra=''}={}){
 let body=svgBody(o,dir,frame);
 if(dir===0&&!o.masked){const hs=HAIR[o.style]||HAIR.corto,H=tone(o.hair);const hb=hs.b(H);if(hb){body=body.replace(hb,'');body=`<g transform="translate(0 ${frame?-Math.abs(Math.cos((frame-1)/6*Math.PI*2))*2.2+1:0})">${hb}</g>`+body}}
 if(dir===1&&!o.masked&&o.bag==='mochila'){/* mochila por encima del pelo corto */}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${w?` width="${w}" height="${h}"`:''}>${extra}${body}</svg>`}

/* ====================== caché y API de lienzo ====================== */
const K=150/412,VX=30,VY=20,VW=240,VH=462;
const KEYS=['scar','sex','build','skin','hair','style','eyes','facial','makeup','glasses','freckles','expr','brow','nose','mark','top','topC','legs','legsC','hat','hatC','neck','neckC','bag','bagC','masked','hands'];
const akey=o=>KEYS.map(k=>o[k]===undefined?'':String(o[k])).join('|');
const CACHE=new Map(),LAST=new Map();
function sprite(o,dir,frame,res){const ak=akey(o),key=ak+'#'+dir+'#'+frame+'#'+res;let e=CACHE.get(key);
 if(e){if(e.ok){CACHE.delete(key);CACHE.set(key,e);LAST.set(ak+'#'+dir,e)}return e.ok?e.cv:(LAST.get(ak+'#'+dir)||LAST.get(ak+'#0')||{}).cv}
 e={ok:false,cv:null};CACHE.set(key,e);
 const img=new Image(),cv=document.createElement('canvas');cv.width=Math.ceil(VW*res);cv.height=Math.ceil(VH*res);
 img.onload=()=>{cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);e.cv=cv;e.ok=true;LAST.set(ak+'#'+dir,e)};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgFull(o,dir,frame,{w:cv.width,h:cv.height}));
 if(CACHE.size>700){let n=0;for(const k of CACHE.keys()){CACHE.delete(k);if(++n>150)break}}
 return(LAST.get(ak+'#'+dir)||LAST.get(ak+'#0')||{}).cv}
function draw(g,o,dir,phase=0,moving=false){
 const t=g.getTransform(),px=Math.hypot(t.a,t.b)*K;let res=.5;while(res<px*1.05&&res<6)res*=2;
 const frame=moving?1+Math.floor(((phase%1)+1)%1*6):0,d=dir===3?2:dir;
 const cv=sprite(o,d,frame,res);if(!cv)return;
 g.save();if(dir===3)g.scale(-1,1);g.drawImage(cv,(VX-150)*K,(VY-472)*K,VW*K,VH*K);g.restore()}
const dirOf=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)*1.05?(c>0?3:2):(s>0?0:1)};
const snapCache=new Map();
function snapshot(o,{w=220,h=260,dir=0,bg=true,scale=1.5,cy=0}={}){const key=JSON.stringify([akey(o),w,h,dir,bg,scale,cy]);let u=snapCache.get(key);if(u)return u;
 const k=scale*K,d=dir===3?2:dir,bgs=bg?`<defs><radialGradient id="bgg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#5a4636"/><stop offset="1" stop-color="#1e1714"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#bgg)"/><rect y="${h*.78}" width="${w}" height="${h*.22}" fill="#000" opacity=".25"/><ellipse cx="${w/2}" cy="${h*.88+cy}" rx="${26*scale/1.5}" ry="${7*scale/1.5}" fill="#000" opacity=".35"/>`:'';
 const inner=svgBody(o,d,0);let hb='';if(d===0&&!o.masked){const hs=HAIR[o.style]||HAIR.corto;hb=hs.b(tone(o.hair))}
 const body=hb?hb+inner.replace(hb,''):inner;
 const flip=dir===3?`translate(${w} 0) scale(-1 1)`:'';
 u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bgs}<g transform="${flip}"><g transform="translate(${w/2} ${h*.88+cy}) scale(${k}) translate(-150 -472)">${body}</g></g></svg>`);
 if(snapCache.size>400)snapCache.clear();snapCache.set(key,u);return u}
function itemThumb(slot,k,color){const base={sex:'x',build:'normal',skin:'#c9c2b8',hair:'#c9c2b8',style:'calvo',eyes:'#8a8278',top:'tirantes',topC:'#b9b2a8',legs:'corto',legsC:'#a9a298',hat:'none',neck:'nada',bag:'sinbolsa',facial:'no',glasses:'no',mark:'ninguna'};
 const o={...base,[slot]:k,[slot+'C']:color};
 const view={top:{cy:92,scale:1.75,dir:0},legs:{cy:-6,scale:1.5,dir:0},hat:{cy:228,scale:2.1,dir:0},neck:{cy:150,scale:2.4,dir:0},bag:{cy:92,scale:1.8,dir:k==='mochila'?1:0}}[slot];
 return snapshot(o,{w:120,h:120,dir:view.dir,scale:view.scale,cy:view.cy,bg:false})}
function portrait(o,{w=300,h=300,bg=true}={}){return snapshot(o,{w,h,dir:0,bg,scale:5.2,cy:h*1.2})}
window.CHARA={draw,dirOf,snapshot,itemThumb,portrait,svgFull,EXPR,BROW,NOSE};
})();
