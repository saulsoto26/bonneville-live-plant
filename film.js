/* Photographic layer for three scenes of the opening. Still images with depth, moved and lit by code (WebGL).
   It sits over the drawn opening (#cw). If an image or WebGL fails, it stays off and the drawn scene is what people see. */
window.Film=(function(){
const DIR='opening/',VW=2576,VH=1438;            // coordinates used to place things on the images
const IMG={city:{src:'neighborhood',f:[.6,.56],d:[.2,.2]},room:{src:'control-room',f:[.545,.4],d:[.34,.2]},
  plant:{src:'plant',f:[.5,.515],d:[.1,.1],b:1,ar:16/9},
  // closer framings of the street (as: they share its picture) and the lit window of the closing film
  house:{as:'city',f:[.2,.68],d:[1,.25]},road:{as:'city',f:[.66,.7],d:[1,.25]},home:{src:'../closing/window',f:[.68,.6],d:[.12,.1],ar:16/9},
  // the community (lazy: only the picture on the screen and the next one live in the graphics card; pl: its light is not raised by the shader)
  oxygen:{f:[.72,.5]},crossing:{f:[.53,.6]},hospital:{f:[.5,.6]},school:{f:[.5,.5]},carehome:{f:[.56,.36]},breakfast:{f:[.52,.52]},desk:{f:[.5,.62]},tower:{f:[.72,-.45],b:1.1},kitchen:{f:[.4,.6]}};
const LAZY=['oxygen','crossing','hospital','school','carehome','breakfast','desk','tower','kitchen'];LAZY.forEach(k=>Object.assign(IMG[k],{src:k,d:[.09,.07],lazy:1,pl:1}));   // fitted to the drawn plant: at z 0 every building sits on its drawing
const KEYS=Object.keys(IMG),far=k=>IMG[k].b||1.03;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,LITE=navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<1100,
  PHONE=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600; // phones keep the drawn opening: Safari closes the page when it runs out of memory
let root,svg,cv,gl,g2,prog,U={},wrap,scr={},tag,dead=false,run=false,clk=()=>performance.now();
const L={city:{a:tw(0),z:tw(0),lit:tw(1),exp:tw(1),snow:tw(1)},room:{a:tw(0),z:tw(0),alarm:tw(0),exp:tw(1)},plant:{a:tw(0),z:tw(0),lit:tw(1),exp:tw(1),snow:tw(1)}};
KEYS.forEach(k=>{if(!L[k])L[k]={a:tw(0),z:tw(0),lit:tw(1.2),exp:tw(1),snow:tw(1)}});
function tw(v){return {v,to:v,from:v,t0:0,d:0,e:0}}
function go(o,to,d,from){o.from=from==null?val(o):from;o.v=o.from;o.to=to;o.t0=clk();o.d=RM?0:(d||0)}
function val(o){const k=o.d?Math.max(0,Math.min(1,(clk()-o.t0)/o.d)):1;return o.from+(o.to-o.from)*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2)}
const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 u;uniform sampler2D im,mp;uniform vec2 sc,fo,D;uniform float z,t,a,lit,ex,al,sn,room,asp,ba,pl;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float flakes(vec2 q,float s,float sp,float r,float w){q*=s;q.y-=t*sp;q.x-=t*sp*w+sin(q.y*.35+t*.4)*.35;vec2 i=floor(q),f=fract(q)-.5;float n=h1(i);vec2 o=vec2(n-.5,h1(i+7.7)-.5)*.6;float l=length((f-o)*vec2(1.,.82));return smoothstep(r,r*.25,l)*step(.62,n);}
void main(){vec2 q=(u-.5)*sc+.5,p=q;for(int i=0;i<5;i++){float d=texture2D(mp,p).r;p=fo+(q-fo)/(ba+z*(D.x+D.y*d));}
 vec3 m=texture2D(mp,p).rgb,c=texture2D(im,p).rgb;
 if(room<.5){float w=smoothstep(.05,.26,c.r-c.b*.86),on=smoothstep(m.g,m.g+.12,lit*1.13);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.42,.5,.72),w*(1.-on)*.92);c+=(1.-pl)*w*on*(c*.75+vec3(.10,.05,.0))*(1.+.04*sin(t*2.+m.g*40.));
  c*=mix(vec3(.62,.72,.95),vec3(1.),clamp(ex,0.,1.))*ex;
  float haze=smoothstep(.25,1.,sin(p.x*7.-t*.35+sin(p.y*9.+t*.2)*1.4)*.5+.5)*smoothstep(.45,.95,p.y)*.07;c+=vec3(.55,.66,.85)*haze*sn;
  vec2 k=vec2((u.x-.5)*asp,u.y);float s=flakes(k,46.,2.6,.10,.8)*.34+flakes(k+3.1,27.,2.7,.09,1.)*.42+flakes(k+8.3,13.,2.5,.07,1.25)*.4;
  c+=vec3(.86,.91,1.)*s*sn*(.35+.65*ex);
 }else{float lum=dot(c,vec3(.3,.55,.15)),near=1.-smoothstep(.1,.75,distance(p*vec2(1.,.75),vec2(.545,.34)));
  c=mix(c,vec3(lum*1.5,lum*.42,lum*.36),al*(.05+.3*near)*(1.-m.g*.6));c+=vec3(.06,.004,.0)*al*near*(1.-m.g)*(.8+.2*sin(t*3.1));
  c*=ex;}
 gl_FragColor=vec4(c*a,a);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function initGL(){
  cv=mk();gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!gl)throw new Error('no webgl');
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('link');
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  ['im','mp','sc','fo','D','z','t','a','lit','ex','al','sn','room','asp','ba','pl'].forEach(k=>U[k]=gl.getUniformLocation(prog,k));gl.uniform1i(U.im,0);gl.uniform1i(U.mp,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  // lost: the graphics card was reset (a TV connected, a change of mode). The drawing stands in while the images are loaded again
  const mine=cv;mine.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mine!==cv)return;dead=true;F.lost++;try{paint()}catch(x){}
    if(F.lost<=3)setTimeout(()=>again(1),1200)});
}
// the card may need a while to come back: try for about a minute
function again(n){KEYS.forEach(k=>{IMG[k].ok=IMG[k].bad=false;IMG[k].busy=0});if(cv)cv.remove();try{initGL();dead=false;KEYS.forEach(load)}catch(x){dead=true;if(n<12)setTimeout(()=>again(n+1),Math.min(6000,1200*n))}}
function mk(){const c=document.createElement('canvas');c.id='film';wrap.prepend(c);return c}
function tex(img){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(x=>gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]));return t}
/* opened from a folder (file://) the browser does not let WebGL read images: draw them flat instead */
function flat(){if(g2)return;if(cv)cv.remove();gl=null;cv=mk();g2=cv.getContext('2d')}
const blobs={},raw=u=>blobs[u]||(blobs[u]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).catch(e=>{delete blobs[u];throw e})); // kept compressed in memory: a lost connection does not stop the film
const keep=u=>location.protocol==='file:'?pic(u):raw(u).then(b=>{const s=URL.createObjectURL(b);return pic(s).then(i=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>i)).finally(()=>setTimeout(()=>URL.revokeObjectURL(s),4000))});
function drop(k){const o=IMG[k];if(!o.ok)return;if(gl){gl.deleteTexture(o.im);gl.deleteTexture(o.mp)}o.ok=false;o.el=o.im=o.mp=null}
const sweep=()=>LAZY.forEach(k=>{const o=IMG[k];if(o.want){if(!o.ok&&!o.busy)load(k)}else if(o.ok&&val(L[k].a)<=0&&L[k].a.to<=0)drop(k)});
const pic=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
function load(k){const o=IMG[k],get=o.lazy?keep:pic;if(o.as||o.lazy&&(!o.want||o.busy))return;o.busy=1;o.bad=false;Promise.all([get(DIR+o.src+'.webp'),get(DIR+o.src+'-map.png')]).then(([a,b])=>{
  o.busy=0;if(o.lazy&&!o.want)return;o.el=a;if(gl){try{o.im=tex(a);o.mp=tex(b);if(gl.getError())throw 0}catch(e){if(location.protocol==='file:')flat();else{dead=true;return}}}o.ok=true;KEYS.forEach(j=>{const q=IMG[j];if(q.as===k){q.el=o.el;q.im=o.im;q.mp=o.mp;q.ok=true}})}).catch(()=>{o.busy=0;o.bad=true})}
/* ---------- what the screens show: SVG, driven by the scenario ---------- */
const T=(x,y,s,f,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${o}>${t}</text>`;
const W='#E9EEF2',G='#5FD39A',B='#7FC4DE',M='#8FA3B0';
const rot=(id,x,y)=>`<g class="fr ${id}" transform="translate(${x},${y})"><circle r="17" fill="#0c1a22" stroke="currentColor" stroke-width="2.5"/><g class="fsp"><path d="M0-12V12M-10.4-6L10.4 6M-10.4 6L10.4-6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></g></g>`;
const unit=(id,n,y,mw)=>`<g class="fu-${id} fun">${rot(id,1306,y)}<rect x="1334" y="${y-24}" width="176" height="48" rx="5" fill="rgba(12,28,36,.9)" stroke="currentColor" stroke-width="2"/>${T(1346,y-3,18,W,n,'font-weight="700"')}<text class="on" x="1346" y="${y+16}" font-size="13.5" fill="currentColor">RUNNING${mw}</text><text class="off" x="1346" y="${y+16}" font-size="13.5" fill="currentColor">${id==='s1'?'LESS STEAM · ~125 MW':'TRIPPED · 0 MW'}</text><path class="ffl" d="M1512 ${y}H1610V540" fill="none" stroke="currentColor" stroke-width="3.5"/></g>`;
const row=(c,x,y,w,t,s=14)=>`<g class="al ${c}"><rect x="${x}" y="${y-s*1.05}" width="${w}" height="${s*1.5}" rx="2"/><text x="${x+7}" y="${y+1}" font-size="${s}">${t}</text></g>`;
const rows=(x,y,w,g,s)=>row('r1',x,y,w,'GT-2 EXH SPREAD HIGH',s)+row('r2',x,y+g,w,'GT-2 EXH SPREAD HI-HI',s)+row('r3',x,y+2*g,w,'GT-2 TURBINE TRIP',s)+row('r4',x,y+3*g,w,'GT-2 GEN BREAKER OPEN',s);
function screens(){
  const wall=`<rect x="1006" y="400" width="791" height="327" fill="none"/>${T(1022,421,14,W,'BONNEVILLE ENERGY CENTER · UNIT OVERVIEW','font-weight="600"')}
   ${T(1030,462,14,M,'NET PLANT OUTPUT')}<text class="fmw" x="1028" y="524" font-size="64" font-weight="700">750</text>${T(1150,524,24,M,'MW')}
   ${T(1030,592,14,M,'DEMAND')}${T(1028,634,40,W,'738','font-weight="700"')}${T(1104,634,20,M,'MW')}
   ${unit('g1','GT-1',466,' · 250 MW')}${unit('g2','GT-2',540,' · 250 MW')}${unit('s1','ST-1',614,' · 250 MW')}
   <path d="M1610 540H1668" stroke="#7FC4DE" stroke-width="5"/><rect x="1668" y="508" width="104" height="64" rx="5" fill="rgba(12,28,36,.9)" stroke="#7FC4DE" stroke-width="2"/>${T(1720,536,15,W,'GRID','text-anchor="middle" font-weight="700"')}${T(1720,557,13,B,'SALT LAKE','text-anchor="middle"')}
   ${T(750,403,12.5,W,'ALARM SUMMARY','font-weight="600"')}<g class="ok">${T(752,442,16,G,'● No active alarms')}</g>${rows(750,436,240,29,14)}
   ${T(1814,399,12.5,W,'PLANT OUTPUT · MW','font-weight="600"')}<path d="M1820 420V540H2066M1820 460H2066M1820 500H2066" stroke="#35505e" fill="none" stroke-width="1.5"/><path class="tn" d="M1822 442L1870 440L1920 443L1965 440L2010 442L2062 441" /><path class="tt" pathLength="1" d="M1822 442L1870 440L1920 443L1962 441L1974 502L2004 503"/><path class="ts" pathLength="1" d="M2004 503L2032 521L2062 532"/>
   ${T(1814,578,12.5,W,'GT-2 · EXHAUST SPREAD','font-weight="600"')}<path d="M1820 594V710H2066" stroke="#35505e" fill="none" stroke-width="1.5"/><path d="M1820 632H2066" stroke="#E3B23C" stroke-width="2" stroke-dasharray="7 6"/>${T(2064,626,12,'#E3B23C','LIMIT','text-anchor="end"')}<path class="sn" d="M1822 690L1870 688L1920 691L1970 687L2020 690L2062 688"/><path class="sh" pathLength="1" d="M1822 690L1870 684L1920 672L1960 654L2000 628L2030 610L2062 600"/>`;
  const seq=['Exhaust spread HI-HI','Fuel stop valves closed','Generator breaker open','Controlled coast-down'];
  const desk=`<g transform="matrix(1 -.03 .01 1 -8 24)">${T(704,819,13,W,'ACTIVE ALARMS','font-weight="600"')}<g class="ok">${T(706,866,19,G,'● No active alarms')}${T(706,896,15,M,'All units in service')}</g>${rows(704,858,252,34,17)}</g>
   <g transform="matrix(1 .005 0 1 0 -8)">${T(1474,820,13,W,'GT-2 · PROTECTION','font-weight="600"')}<g class="ok">${T(1476,868,19,G,'● Protection healthy')}${T(1476,898,15,M,'Unit in service')}</g>${seq.map((x,i)=>`<g class="sq q${i}"><circle cx="1486" cy="${858+i*30}" r="8"/><text x="1504" y="${864+i*30}" font-size="16.5">${x}</text></g>`).join('')}</g>
   <g transform="matrix(1 .04 0 1 0 -72)">${T(1798,826,13,W,'GT-2 · GENERATOR','font-weight="600"')}<text class="on ok" x="1798" y="882" font-size="42" font-weight="700" fill="${G}">250 MW</text><text class="ko" x="1798" y="882" font-size="42" font-weight="700" fill="#FF6A5F">0 MW</text><path d="M1800 900V984H2064" stroke="#35505e" fill="none" stroke-width="1.5"/><path class="tn" d="M1802 922L1860 920L1920 923L1980 920L2060 922"/><path class="tt" pathLength="1" d="M1802 922L1860 920L1940 922L1962 950L1990 972L2020 980L2060 982"/></g>`;
  const wires=['M-20 342C360 505 760 575 1100 607S1330 660 1440 682S1560 698 1626 706S1700 714 1748 718','M-20 392C360 540 760 595 1096 616S1330 672 1436 690S1560 704 1624 712','M-20 602C300 690 760 735 1096 742S1330 772 1440 760S1560 738 1626 724'];
  const mkS=(id,h)=>`<svg id="fs-${id}" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none">${h}</svg>`;
  const lamp=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  return mkS('led',`<defs><radialGradient id="flg"><stop offset="0" stop-color="#9dffae"/><stop offset=".3" stop-color="#2ee85a"/><stop offset="1" stop-color="#2ee85a" stop-opacity="0"/></radialGradient><radialGradient id="flr"><stop offset="0" stop-color="#ff8a94"/><stop offset=".25" stop-color="#ff3b50" stop-opacity=".8"/><stop offset="1" stop-color="#ff3b50" stop-opacity="0"/></radialGradient><radialGradient id="flw"><stop offset="0" stop-color="#fffdf2"/><stop offset=".25" stop-color="#ffe9bd" stop-opacity=".85"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/></radialGradient></defs>`+lamp(1173,793,15,'url(#flg)'))
   +mkS('call',`<image href="${DIR}desk-call.webp" x="1040" y="640" width="840" height="660" preserveAspectRatio="none"/>`)
   +mkS('beacon',`<g class="fbc">${lamp(1885,121,46,'url(#flr)')}</g>`)
   +mkS('cars',[0,1,2].map(i=>`<g class="fcar" style="animation-delay:-${[1,4.2,7][i]}s">${lamp(-7,0,13,'url(#flw)')}${lamp(8,0,13,'url(#flw)')}</g>`).join(''))
   +mkS('wall',wall)+mkS('desk',desk)+mkS('wire',wires.map((d,i)=>`<path class="fw" style="animation-delay:-${i*.7}s" d="${d}"/>`).join(''));
}
const CSS=`#filmw{position:absolute;inset:0;overflow:hidden;pointer-events:none}#film{position:absolute;inset:0;width:100%;height:100%;display:block}
#filmw svg{position:absolute;transform-origin:0 0;font-family:Poppins,sans-serif;opacity:0;will-change:transform}
#filmw .fbc{animation:brth 3.4s ease-in-out infinite}#filmw .fcar{animation:fcar 9s linear infinite}@keyframes fcar{0%{transform:translate(1338px,884px) scale(.25);opacity:0}12%{opacity:.8}85%{opacity:.95}100%{transform:translate(1290px,915px) scale(.8);opacity:0}}
#filmw .fw{fill:none;stroke:#FFD27A;stroke-width:5;stroke-linecap:round;stroke-dasharray:10 86;filter:drop-shadow(0 0 5px #FFB84D);animation:fwf 1.3s linear infinite;opacity:.9}@keyframes fwf{to{stroke-dashoffset:-96}}
.fun{color:#5FD39A}.fun .off,#filmw .ko{display:none}.fsp{animation:fsp .9s linear infinite}@keyframes fsp{to{transform:rotate(360deg)}}.ffl{stroke-dasharray:10 9;animation:ffl .8s linear infinite}@keyframes ffl{to{stroke-dashoffset:-19}}
.fmw{fill:#F5F3EF}#filmw .al{display:none}#filmw .al rect{fill:#C8322C}#filmw .al text{fill:#fff;font-weight:600}#filmw .al.r1 rect{fill:#E3B23C}#filmw .al.r1 text{fill:#141414}
#filmw .tn,#filmw .tt,#filmw .sn,#filmw .sh{fill:none;stroke-width:3.2;stroke:#5FD39A;stroke-linejoin:round}#filmw .tt,#filmw .sh{display:none;stroke:#FF6A5F;stroke-dasharray:1;animation:fdr 2.6s ease-out both}#filmw .sh{animation-duration:3s;stroke:#E3B23C}@keyframes fdr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
#filmw .ts{display:none;fill:none;stroke-width:3.2;stroke:#E3B23C;stroke-dasharray:1;animation:fdr 2.8s ease-out both}#filmw.steam .ts{display:inline}#filmw.steam .fu-s1{color:#E3B23C}#filmw.steam .fu-s1 .on{display:none}#filmw.steam .fu-s1 .off{display:inline}#filmw.steam .s1 .fsp{animation-duration:2.4s}
#filmw .sq{display:none}#filmw .sq circle{fill:#FF6A5F}#filmw .sq text{fill:#F5F3EF}
#filmw.warn .ok,#filmw.hihi .ok,#filmw.trip .ok:not(.on){display:none}#filmw.warn .on.ok,#filmw.hihi .on.ok{display:inline}
#filmw:is(.warn,.hihi,.trip) .r1,#filmw:is(.hihi,.trip) .r2,#filmw.trip .r3,#filmw.trip .r4{display:inline}#filmw:is(.warn,.hihi,.trip) .sh{display:inline}#filmw:is(.warn,.hihi,.trip) .sn{display:none}#filmw.trip .sh,#filmw.hihi .sh{stroke:#FF6A5F}
#filmw:is(.warn,.hihi) .fu-g2{color:#E3B23C}#filmw:is(.warn,.hihi) .q0,#filmw.trip .sq{display:inline}#filmw.trip .q1{animation:fin .01s .5s both}#filmw.trip .q2{animation:fin .01s 1.1s both}#filmw.trip .q3{animation:fin .01s 1.8s both}@keyframes fin{from{opacity:0}}
#filmw.trip .fu-g2{color:#FF6A5F}#filmw.trip .fu-g2 .on,#filmw.trip .on.ok{display:none}#filmw.trip .fu-g2 .off,#filmw.trip .ko{display:inline}#filmw.trip .g2 .fsp{animation:fsp 7s cubic-bezier(.1,.6,.3,1) 1 forwards}#filmw.trip .fu-g2 .ffl{animation:none;opacity:.25}#filmw.trip .tt{display:inline}#filmw.trip .tn{display:none}#filmw.trip .fmw{fill:#FF6A5F}
#filmw::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(4,7,14,.82),rgba(4,7,14,.5) 22%,transparent 46%),linear-gradient(270deg,rgba(4,7,14,.6),transparent 24%),linear-gradient(180deg,rgba(4,7,14,.5),transparent 24%)}#filmw.top::after{background:linear-gradient(0deg,rgba(4,7,14,.86),rgba(4,7,14,.5) 26%,transparent 48%,rgba(4,7,14,.62) 74%,rgba(4,7,14,.8))}
#ftag{position:absolute;right:3cqw;bottom:calc(7cqh + 10px);z-index:5;font:500 clamp(10px,.75cqw,13px) Poppins,sans-serif;color:rgba(245,243,239,.72);opacity:0;transition:opacity .8s;text-shadow:0 1px 6px #000}#ftag.on{opacity:1}`;
/* ---------- frame loop ---------- */
function paint(){
  if(!root)return;const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
  const A={};KEYS.forEach(k=>{A[k]=(!dead&&IMG[k].ok)?val(L[k].a):0});
  const top=Math.max(...KEYS.map(k=>A[k])),cover=1-KEYS.reduce((v,k)=>v*(1-A[k]),1),seen=k=>F.order.slice(F.order.indexOf(k)+1).reduce((v,j)=>v*(1-A[j]),A[k]); // seen: what the layers above leave visible
  wrap.style.visibility=top>0?'visible':'hidden';tag.classList.toggle('on',KEYS.some(k=>A[k]>.5&&val(L[k].exp)>.08));svg.style.visibility=cover>.996?'hidden':'visible';F.snows=top>.4&&!g2||A.room>.4;
  if(top<=0)return;
  const lim=LITE?1280:1920,pr=Math.min(window.devicePixelRatio||1,lim/w,LITE?1.5:2),cw=Math.max(2,Math.round(w*pr)),ch=Math.max(2,Math.round(h*pr));
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  const ar=w/h,fitTo=k=>{const ia=IMG[k].ar||VW/VH;return ar>ia?[1,ia/ar]:[ar/ia,1]},t=(clk()/1000)%4000;
  if(gl){gl.viewport(0,0,cw,ch);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}else g2.clearRect(0,0,cw,ch);
  const put=(id,k,dep,op)=>{const e=scr[id];if(op<=0){e.style.opacity=0;return}const o=IMG[k],sc=fitTo(k),s=far(k)+val(L[k].z)*(o.d[0]+o.d[1]*(g2?.35:dep)),dw=w/sc[0],dh=h/sc[1],ox=(w-dw)/2,oy=(h-dh)/2;
    e.style.width=dw+'px';e.style.height=dh+'px';e.style.opacity=op;e.style.transform=`translate(${ox+o.f[0]*dw*(1-s)}px,${oy+o.f[1]*dh*(1-s)}px) scale(${s})`};
  F.order.forEach(k=>{const a=A[k];if(a<=0)return;const o=IMG[k],l=L[k],z=val(l.z),ex=val(l.exp),sc=fitTo(k);
    if(gl){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.im);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.mp);
      gl.uniform2f(U.sc,sc[0],sc[1]);gl.uniform2f(U.fo,o.f[0],o.f[1]);gl.uniform2f(U.D,o.d[0],o.d[1]);gl.uniform1f(U.z,z);gl.uniform1f(U.t,t);gl.uniform1f(U.a,a);gl.uniform1f(U.asp,ar);gl.uniform1f(U.ba,far(k));
      gl.uniform1f(U.lit,l.lit?val(l.lit):1);gl.uniform1f(U.ex,ex);gl.uniform1f(U.al,l.alarm?val(l.alarm):0);gl.uniform1f(U.sn,l.snow?val(l.snow):0);gl.uniform1f(U.room,k==='room'?1:0);gl.uniform1f(U.pl,o.pl||0);gl.drawArrays(gl.TRIANGLES,0,3)}
    else{const s=far(k)+z*(o.d[0]+o.d[1]*.35),dw=cw/sc[0]*s,dh=ch/sc[1]*s;g2.globalAlpha=a;g2.drawImage(o.el,(cw-cw/sc[0])/2+o.f[0]*cw/sc[0]*(1-s),(ch-ch/sc[1])/2+o.f[1]*ch/sc[1]*(1-s),dw,dh);
      const dk=1-Math.min(1,ex*(l.lit?.7+.3*val(l.lit):1));if(dk>0){g2.globalAlpha=a*dk;g2.fillStyle='#060b18';g2.fillRect(0,0,cw,ch)}g2.globalAlpha=1}});
  const sm=(id,k,dep,op)=>{const e=scr[id],v=op>0;if(e._v!==v){e._v=v;e.style.display=v?'':'none'}if(v)put(id,k,dep,op)}; // small lights: no layer at all while they are not used
  sm('led','oxygen',.85,seen('oxygen'));sm('call','desk',.65,seen('desk')*val(call)*Math.min(1,val(L.desk.exp)));sm('beacon','tower',.6,seen('tower'));sm('cars','crossing',.3,seen('crossing')*val(cars));
  const rx=Math.min(1,val(L.room.exp));put('wall','room',.15,seen('room')*rx);put('desk','room',.6,seen('room')*rx);put('wire','city',.3,seen('city')*val(wire));
}
const wire=tw(0),call=tw(0),cars=tw(0);
const loop=()=>{if(!run)return;try{paint()}catch(e){dead=true;try{wrap.style.visibility='hidden';svg.style.visibility='visible'}catch(x){}}requestAnimationFrame(loop)};
let mw=null;
const F={order:KEYS.slice(),snows:false,lost:0,
  init(r,s,clock){if(root||PHONE)return;root=r;svg=s;clk=clock||clk;
    const st=document.createElement('style');st.textContent=CSS;root.appendChild(st);
    wrap=document.createElement('div');wrap.id='filmw';wrap.style.visibility='hidden';wrap.innerHTML=screens();svg.after(wrap);
    ['wall','desk','wire','led','call','beacon','cars'].forEach(k=>scr[k]=wrap.querySelector('#fs-'+k));tag=document.createElement('div');tag.id='ftag';tag.textContent='Simulated scenario · AI-generated image';root.appendChild(tag);
    try{initGL()}catch(e){dead=true;return} // no WebGL: the drawn opening stays
    KEYS.forEach(load)},
  /* true while the image can be used; the scenes ask before changing anything of the drawn version */
  ok(k){return !!root&&!dead&&!!IMG[k].ok},
  loading(k){return !!root&&!dead&&!IMG[k].ok&&!IMG[k].bad&&(!IMG[k].lazy||!!IMG[k].want)},
  /* the community pictures needed now: the others leave the graphics card once they are out of sight */
  want(list){if(!root||dead||PHONE)return;LAZY.forEach(k=>IMG[k].want=list.includes(k));sweep();setTimeout(sweep,1600)},
  /* all of them, compressed, one after another */
  async fetch(){if(PHONE||location.protocol==='file:')return;for(const k of LAZY)for(const u of [k+'.webp',k+'-map.png'])try{await raw(DIR+u)}catch(e){}},
  held(){return LAZY.filter(k=>IMG[k].ok)},
  off(ms){if(wrap)wrap.classList.remove('top');KEYS.forEach(k=>go(L[k].a,0,ms));go(wire,0,ms)},
  /* o: fade, z, zFrom, zMs, and any of lit, exp, snow, alarm as [value, ms, from] */
  /* f and d: another framing of the same picture, only for this shot */
  on(k,o){const q=IMG[k];q.f0=q.f0||q.f;q.d0=q.d0||q.d;q.f=o.f||q.f0;q.d=o.d||q.d0;const l=L[k],was=val(l.a);F.order=[...F.order.filter(j=>j!==k),k];go(l.a,1,o.fade||0,was);
    KEYS.filter(j=>j!==k&&val(L[j].a)>0).forEach(x=>{const hold=val(L[x].a);L[x].a=tw(hold);L[x].a.from=hold;L[x].a.to=0;L[x].a.t0=clk()+(o.fade||0);L[x].a.d=RM?0:1});
    F.set(k,o)},
  set(k,o){const l=L[k];if(o.z!=null)go(l.z,o.z,o.zMs,o.zFrom);['lit','exp','snow','alarm'].forEach(n=>{if(o[n])go(l[n],o[n][0],o[n][1],o[n][2])});if(o.wire)go(wire,o.wire[0],o.wire[1]);if(o.call)go(call,o.call[0],o.call[1]);if(o.cars)go(cars,o.cars[0],o.cars[1])},
  dark(v){wrap.classList.toggle('top',!!v)}, // darker top for the cost figures
  state(s){wrap.classList.remove('warn','hihi','trip','steam');if(s)wrap.classList.add(...s.split(' '))},
  mw(from,to,ms){const e=wrap.querySelector('.fmw'),t0=clk(),id=mw={};const st=()=>{if(mw!==id)return;const k=ms&&!RM?Math.min(1,(clk()-t0)/ms):1;e.textContent=Math.round(from+(to-from)*(1-(1-k)**3));if(k<1)requestAnimationFrame(st)};st()},
  start(){if(!run&&root){run=true;requestAnimationFrame(loop)}},stop(){run=false;if(root)KEYS.forEach(k=>go(L[k].a,0,0))},
  _d:{L,IMG,val,get mode(){return dead?'off':gl?'webgl':'flat'},kill(){dead=true}}
};
return F;
})();
