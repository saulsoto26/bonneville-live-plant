/* Bonneville Energy Center — cinematic opening. Exposes window.Cine {n, show(i), hide()} */
(function(){
const W=3600,H=1000,NS='http://www.w3.org/2000/svg';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let root,svg,snowC,hud,cap,ttl,ovr,built=false,cam={x:0,y:280,w:1300},timers=[],raf=0,camAnim=0,people=[],peopleRaf=0;
const sfx=n=>{try{window.__sfx&&window.__sfx[n]&&window.__sfx[n]()}catch(e){}};
const amb=l=>{try{window.__amb&&window.__amb(l)}catch(e){}};
const rnd=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();

/* ---------------- world art ---------------- */
function house(x,y,s,c){let h=`<g transform="translate(${x},${y}) scale(${s})"><rect x="0" y="-26" width="44" height="26" fill="${c}"/><path d="M-4 -26 L22 -46 L48 -26Z" fill="#1a1c22"/><path d="M-4 -26 L22 -46 L48 -26" fill="none" stroke="#dfe6f0" stroke-width="2.5" opacity=".55"/>`;
  h+=`<rect class="win" x="6" y="-20" width="9" height="9"/><rect class="win" x="28" y="-20" width="9" height="9"/></g>`;return h}
function tower(x,y,w,hgt,c){let h=`<rect x="${x}" y="${y-hgt}" width="${w}" height="${hgt}" fill="${c}"/>`;
  for(let r=y-hgt+10;r<y-8;r+=16)for(let q=x+6;q<x+w-8;q+=13)h+=`<rect class="win" x="${q}" y="${r}" width="7" height="9"/>`;
  return h+`<circle cx="${x+w/2}" cy="${y-hgt-4}" r="3" class="blink"/>`}
function lattice(x,base,h){return `<g stroke="#4b505a" stroke-width="2.4" fill="none"><path d="M${x-22} ${base} L${x-6} ${base-h} L${x+6} ${base-h} L${x+22} ${base}"/><path d="M${x-18} ${base-30} L${x+14} ${base-80} M${x+18} ${base-30} L${x-14} ${base-80} M${x-12} ${base-90} L${x+9} ${base-140} M${x+12} ${base-90} L${x-9} ${base-140}"/><path d="M${x-40} ${base-h+18} L${x+40} ${base-h+18} M${x-30} ${base-h+40} L${x+30} ${base-h+40}"/></g>`}
function cond(x1,x2,y,sag,cls){const mx=(x1+x2)/2;return `<path class="${cls}" d="M${x1} ${y} Q${mx} ${y+sag} ${x2} ${y}"/>`}
function plume(x,y,s,id){let h=`<g class="cplume" filter="url(#cblur)" transform="translate(${x},${y}) scale(${s})" ${id?`id="${id}"`:''}>`;for(let i=0;i<6;i++)h+=`<circle r="${22+i*3}" fill="#dde2ea" style="animation-delay:${i*1.1}s"/>`;return h+'</g>'}
function rotor(cx,cy,r,id){return `<g id="${id}" class="rot"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#20232a" stroke="#8b919c" stroke-width="2"/><g class="spinr" style="transform-origin:${cx}px ${cy}px">${[0,60,120].map(a=>`<rect x="${cx-r+3}" y="${cy-2}" width="${2*r-6}" height="4" rx="2" fill="#c9ced8" transform="rotate(${a} ${cx} ${cy})"/>`).join('')}</g><circle cx="${cx}" cy="${cy}" r="${r*.25}" fill="#8b919c"/></g>`}
function gtTrain(dx,dy,s,dark,tag){
  const F=dark?'#2a2e37':'#3b414d',T=dark?'#363b46':'#555c6b',S=dark?'#20232a':'#2a2e36';
  return `<g transform="translate(${dx+2300*(1-s)},${dy+700*(1-s)}) scale(${s})" id="${tag}">
  <!-- generator -->
  <rect x="2310" y="635" width="70" height="65" rx="14" fill="${F}"/><rect x="2310" y="635" width="70" height="10" rx="5" fill="${T}"/>
  <!-- GT enclosure -->
  <rect x="2385" y="610" width="175" height="90" fill="${F}"/><path d="M2385 610 l12 -10 h175 l-12 10z" fill="${T}"/><path d="M2560 610 l12 -10 v90 l-12 10z" fill="${S}"/>
  ${[0,1,2,3,4,5].map(i=>`<rect x="${2395+i*27}" y="625" width="18" height="60" fill="${S}"/>`).join('')}
  <!-- inlet filter house -->
  <rect x="2398" y="520" width="100" height="82" fill="${F}"/><path d="M2398 520 l12 -10 h100 l-12 10z" fill="${T}"/>${[0,1,2,3,4,5,6].map(i=>`<line x1="2404" y1="${530+i*10}" x2="2492" y2="${530+i*10}" stroke="${S}" stroke-width="4"/>`).join('')}
  <!-- HRSG -->
  <rect x="2575" y="455" width="160" height="245" fill="${F}"/><path d="M2575 455 l14 -12 h160 l-14 12z" fill="${T}"/><path d="M2735 455 l14 -12 v245 l-14 12z" fill="${S}"/>
  ${[0,1,2,3,4,5,6].map(i=>`<line x1="${2592+i*21}" y1="472" x2="${2592+i*21}" y2="686" stroke="${S}" stroke-width="7"/>`).join('')}
  <path d="M2560 640 L2575 610 L2575 690 L2560 690Z" fill="${S}"/>
  <!-- stack -->
  <rect x="2752" y="330" width="34" height="370" fill="${F}"/><rect x="2752" y="330" width="34" height="8" fill="${T}"/><rect x="2752" y="400" width="34" height="5" fill="#C8322C" opacity=".7"/><circle cx="2769" cy="326" r="4" class="blink"/>
  </g>`;
}
function build(){
  root=document.createElement('div');root.id='cine';
  root.innerHTML=`<style>
#cine{container-type:size;position:fixed;inset:0;z-index:16;background:#05070d;overflow:hidden;font-family:Poppins,sans-serif}
#cine.hide{display:none}
#cw{position:absolute;inset:0;width:100%;height:100%;transition:filter 1.2s}
#cine.flash #cw{filter:saturate(.25) brightness(.8) sepia(.35) hue-rotate(-18deg)}
#cine .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.75));}
#cine.flash .vig{animation:redv 1s infinite}
@keyframes redv{50%{box-shadow:inset 0 0 160px rgba(200,30,30,.65)}}
#snow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#cine .bars{position:absolute;left:0;right:0;height:7cqh;background:#000;z-index:3;transition:height 1s}
#cine .bars.t{top:0}#cine .bars.b{bottom:0}
#chud{position:absolute;top:9cqh;right:3cqw;z-index:4;display:grid;gap:6px;text-align:right;opacity:0;transition:opacity .8s}
#chud.on{opacity:1}
#chud div{font-size:12px;color:#A9A9AD;letter-spacing:.02em}
#chud b{display:block;font:700 34px Lora,serif;color:#F5F3EF;line-height:1}
#chud b.red{color:#FF5A4F}
#ccap{position:absolute;left:5cqw;bottom:11cqh;z-index:4;max-width:62cqw}
#ccap .k{font:600 15px Poppins;color:#E2574F;margin-bottom:8px;opacity:0;transform:translateY(10px);transition:all .6s}
#ccap .l{font:700 clamp(30px,3.6cqw,56px)/1.08 Lora,serif;color:#F5F3EF;text-shadow:0 4px 30px rgba(0,0,0,.8);min-height:1em}
#ccap .s{font-size:clamp(16px,1.4cqw,21px);color:#D9D9DB;margin-top:10px;opacity:0;transition:opacity .8s;text-shadow:0 2px 12px #000;max-width:900px}
#ccap.on .k,#ccap.on .s{opacity:1;transform:none}
#cttl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:4;pointer-events:none;text-align:center;padding:0 4cqw}
#cttl .t{font:700 clamp(54px,8cqw,132px)/1 Lora,serif;color:#F5F3EF;letter-spacing:-.01em;text-shadow:0 8px 60px rgba(0,0,0,.9);opacity:0;transform:scale(1.08);transition:all 1.6s cubic-bezier(.2,.7,.2,1)}
#cttl .u{font:600 clamp(14px,1.2cqw,18px) Poppins;color:#E2574F;margin-bottom:14px;opacity:0;transition:opacity 1s .4s}
#cttl .f{display:flex;gap:12px;margin-top:26px;flex-wrap:wrap;justify-content:center}
#cttl .f div{background:rgba(20,20,22,.78);border:1px solid #3A3A3E;border-radius:12px;padding:12px 18px;opacity:0;transform:translateY(16px);transition:all .8s}
#cttl .f b{display:block;font:700 30px Lora,serif;color:#F5F3EF}#cttl .f span{font-size:13px;color:#A9A9AD}
#cttl.on .t{opacity:1;transform:none}#cttl.on .u{opacity:1}#cttl.on .f div{opacity:1;transform:none}
#covr{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;padding:10cqh 5cqw;pointer-events:none}
#chint{position:absolute;bottom:2.2cqh;left:0;right:0;text-align:center;font-size:12px;color:#6f7073;z-index:5}
.win{fill:#15171c;transition:fill .6s}.win.lit{fill:#FFC86B}
.blink{fill:#ff3b30;animation:cbl 1.6s infinite}@keyframes cbl{50%{opacity:.15}}
.cplume circle{opacity:0;animation:cpl 6.6s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes cpl{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:.55}100%{opacity:0;transform:translate(90px,-260px) scale(2.6)}}
.spinr{animation:spin .55s linear infinite}.rot.off .spinr{animation:spin 6s cubic-bezier(.1,.6,.3,1) 1 forwards}
.rot.alarm circle:first-child{stroke:#ff3b30;stroke-width:4;animation:cbl .5s infinite}
.pw{fill:none;stroke:#FFD27A;stroke-width:2.2;stroke-dasharray:6 40;animation:pwf 1.1s linear infinite;filter:drop-shadow(0 0 4px #FFD27A)}
.pw.off{animation:none;opacity:.12}
@keyframes pwf{to{stroke-dashoffset:-46}}
.cw0{fill:none;stroke:#3a3f48;stroke-width:1.6}
.pipe{fill:none;stroke-width:6;stroke-dasharray:14 12;animation:pwf .9s linear infinite}
.callout{opacity:0;transition:opacity .6s}.callout.on{opacity:1}
.ring{fill:none;stroke-width:6;opacity:0;transition:opacity .8s}.ring.on{opacity:1;animation:cbl 1.4s infinite}
#cine .dim{position:absolute;inset:0;background:rgba(8,8,10,.7);opacity:0;transition:opacity 1s;z-index:3}
#cine .dim.on{opacity:1}

#cchap{position:absolute;top:calc(7cqh + 22px);left:5cqw;z-index:5;font:700 clamp(22px,2cqw,30px) Lora,serif;color:#F5F3EF;opacity:0}
#cchap span{display:block;font:600 13px Poppins;color:#E2574F;letter-spacing:.12em;text-transform:uppercase;margin-bottom:4px}
#cchap.on{animation:chap 4.5s forwards}
@keyframes chap{0%{opacity:0;transform:translateX(-20px)}12%,75%{opacity:1;transform:none}100%{opacity:0}}
#cw.shake{animation:shk .9s}
@keyframes shk{10%,50%,90%{transform:translate(-8px,4px)}30%,70%{transform:translate(8px,-5px)}100%{transform:none}}
.spk{animation:spk 1.4s ease-out forwards;transform-box:fill-box}
@keyframes spk{to{transform:translate(var(--dx),var(--dy));opacity:0}}
#cine.rewind #cw{filter:hue-rotate(160deg) contrast(1.3) saturate(.6)}
#cine .scan{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 2px,transparent 2px 5px);transition:opacity .3s}
#cine.rewind .scan{opacity:1;animation:scn .3s steps(3) infinite}
@keyframes scn{50%{transform:translateY(3px)}}
.rwl{position:absolute;top:18cqh;left:5cqw;font:700 clamp(30px,3cqw,48px) Poppins;color:#F5F3EF;letter-spacing:.06em;animation:cbl .5s infinite}
.grain{position:absolute;inset:-50%;z-index:6;pointer-events:none;opacity:.07;background-image:url(grain.png);animation:grn .8s steps(4) infinite}
@keyframes grn{25%{transform:translate(3%,-2%)}50%{transform:translate(-2%,3%)}75%{transform:translate(2%,2%)}}
.trend{position:absolute;right:4cqw;top:14cqh;width:min(46cqw,700px);background:rgba(14,14,16,.88);border:1px solid #3A3A3E;border-radius:14px;padding:18px}
.board{position:absolute;right:4cqw;top:14cqh;width:min(40cqw,560px);background:rgba(14,14,16,.9);border:1px solid #3A3A3E;border-radius:14px;padding:18px 20px}
.board h4{margin:0 0 10px;font:600 14px Poppins;color:#A9A9AD}
.jr{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) 48px;gap:10px;align-items:center;margin-top:8px;font-size:14px;color:#F5F3EF}
.jr em{display:block;font-style:normal;color:#FF7A72;font-size:12px}.jr b{text-align:right}
.board .bar{height:9px;background:#2E2E31;border-radius:5px;overflow:hidden}.board .bar i{display:block;height:100%;width:0;transition:width 1.2s cubic-bezier(.2,.7,.2,1)}
.tl{position:absolute;left:3cqw;right:3cqw;bottom:30cqh;display:flex;align-items:stretch;gap:6px}
.tl .st{flex:1;display:flex;gap:10px;align-items:flex-start;background:rgba(14,14,16,.9);border:1px solid #3A3A3E;border-radius:12px;padding:12px;opacity:.28;transition:all .6s}
.tl .st.on{opacity:1;border-color:#5E9E78;box-shadow:0 0 30px rgba(94,158,120,.35);transform:translateY(-6px)}
.tl b{display:block;color:#F5F3EF;font-size:14px}.tl span{font-size:13px;color:#D9D9DB}
.tl .ar{align-self:center;color:#6f7073;font-style:normal}
.ba{display:grid;gap:14px;margin-top:26px}
.ba>div{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:4px 18px;align-items:center}
.ba>div>span{grid-row:span 2;color:#F5F3EF;font-size:17px}
.bb{display:flex;align-items:center;gap:10px}
.bb i{display:block;height:16px;border-radius:4px;transition:width 1.4s cubic-bezier(.2,.7,.2,1)}
.bb .b0{background:#5a5d64}.bb .b1{background:#5E9E78;width:0}
.bb em{font:700 20px Lora,serif;color:#F5F3EF;font-style:normal}
.callout.on .blink{fill:none}
@media(max-width:900px){.tl{flex-wrap:wrap}.tl .ar{display:none}}

.dbh{position:absolute;top:calc(7cqh + 90px);left:5cqw;z-index:5}
.dbh span{font:700 15px Poppins;color:var(--cc)}.dbh b{display:block;font:700 clamp(30px,3cqw,46px) Lora,serif;color:#F5F3EF}.dbh i{font-style:normal;color:#A9A9AD;font-size:14px}
.tl.db{bottom:30cqh}
.tl.db .st{align-items:center}
.tl .ok{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;background:#3A3A3E}
.tl .st.on .ok.y{background:#5E9E78}.tl .st.on .ok.n{background:#C8322C}
.tl .st.bad{border-color:#C8322C;box-shadow:0 0 30px rgba(200,50,44,.35)}
.dbs{position:absolute;top:calc(7cqh + 80px);right:5cqw;z-index:5;text-align:right;background:rgba(14,14,16,.9);border:2px solid var(--cc);border-radius:16px;padding:16px 26px}
.dbs span{color:#A9A9AD;font-size:14px}.dbs b{display:block;font:700 clamp(60px,6cqw,96px)/1 Lora,serif;color:#F5F3EF}.dbs i{font:700 22px Poppins;color:var(--cc);font-style:normal}
.pod{width:100%;max-width:1100px;text-align:center}
.pod .h1{font-size:clamp(30px,3.4cqw,50px)}
.podr{display:flex;justify-content:center;align-items:flex-end;gap:18px;margin-top:24px;height:50cqh}
.pc{flex:0 1 240px;display:flex;flex-direction:column;justify-content:flex-end;opacity:0;animation:fu .9s forwards}
.pc b{font:700 26px Lora,serif;color:var(--cc)}.pc span{color:#D9D9DB;font-size:14px;margin-bottom:8px}
.pb{height:var(--h);background:linear-gradient(180deg,var(--cc),rgba(0,0,0,.2));border-radius:12px 12px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#111}
.pb em{font:700 22px Poppins;font-style:normal}.pb strong{font:700 54px Lora,serif}
#cine .h1{font-size:clamp(40px,5.4cqw,76px)}#cine .lead{font-size:clamp(18px,1.7cqw,24px)}
.bio{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5cqw;align-items:center;width:100%;max-width:1150px;text-align:left}
.bph{position:relative;width:clamp(180px,24cqw,330px);aspect-ratio:1;border-radius:50%;background:#242426;border:5px solid #C8322C;display:grid;place-items:center;overflow:hidden;box-shadow:0 0 70px rgba(200,50,44,.35)}
.bph span{font:700 clamp(60px,9cqw,120px) Lora,serif;color:#F5F3EF}.bph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bfacts{display:grid;gap:8px;margin-top:20px}
.bfacts div{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;background:rgba(20,20,22,.8);border:1px solid #3A3A3E;border-radius:10px;padding:10px 14px}
.bfacts span{color:#E2574F;font:600 14px Poppins}.bfacts b{color:#F5F3EF;font:500 17px Poppins}
.vk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:4cqw;align-items:center;width:100%;max-width:1250px;text-align:left}
.vkn{display:flex;align-items:center;gap:18px;margin-top:18px}.vkn b{font:700 clamp(70px,10cqw,150px)/1 Lora,serif;color:#F5F3EF}.vkn>span{font-size:clamp(16px,1.6cqw,22px);color:#D9D9DB;line-height:1.3}
.vko{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:16px}.vko span{font:600 13px Poppins;color:#E2574F;margin-right:4px}.vko b{font:500 14px Poppins;color:#F5F3EF;background:rgba(20,20,22,.8);border:1px solid #3A3A3E;border-radius:16px;padding:4px 11px}
.vks{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:center;background:rgba(20,20,22,.9);border:2px solid #C8322C;border-radius:14px;padding:14px 16px 14px 20px;margin-bottom:12px;box-shadow:0 0 40px rgba(200,50,44,.25)}
.vks span{font:600 13px Poppins;color:#E2574F}.vks b{display:block;font:700 clamp(18px,1.9cqw,26px) Lora,serif;color:#F5F3EF;margin-top:2px}
.vks i{position:relative;display:block;width:clamp(150px,17cqw,230px);height:clamp(84px,9.5cqw,128px);background:#fff;border-radius:10px;overflow:hidden;font:700 24px Poppins;font-style:normal;color:#141414;text-align:center;line-height:clamp(84px,9.5cqw,128px)}
.vks img{position:absolute;inset:8px 12px;width:calc(100% - 24px);height:calc(100% - 16px);object-fit:contain}
.vkp{margin-top:10px;display:flex;align-items:center;gap:10px;opacity:.8}.vkp>span{font:500 12px Poppins;color:#A9A9AD;white-space:nowrap}.vkp>div{display:flex;gap:6px}
.vkp i{position:relative;display:block;width:clamp(70px,7cqw,96px);height:clamp(26px,2.6cqw,34px);background:#fff;border-radius:6px;overflow:hidden;font:600 12px Poppins;font-style:normal;color:#141414;text-align:center;line-height:clamp(26px,2.6cqw,34px)}
.vkp img{position:absolute;inset:4px 8px;width:calc(100% - 16px);height:calc(100% - 8px);object-fit:contain}
.vkc{background:rgba(20,20,22,.86);border:1px solid #3A3A3E;border-left:5px solid #C8322C;border-radius:12px;padding:12px 18px;margin-bottom:10px}
.vkc span{font:600 13px Poppins;color:#E2574F}.vkc b{display:block;font:700 clamp(20px,2.1cqw,30px) Lora,serif;color:#F5F3EF;margin:2px 0 4px}.vkc p{margin:0;color:#D9D9DB;font-size:15px}
.vkf{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin-top:6px}
.vkf div{background:rgba(20,20,22,.8);border:1px solid #3A3A3E;border-radius:10px;padding:10px 4px 8px;text-align:center;font-size:12px;color:#F5F3EF;line-height:1.2}
.vkf svg{display:block;width:34px;height:34px;margin:0 auto 6px;fill:none;stroke:#E2574F;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
@media (prefers-reduced-motion:reduce){#cine *{animation:none!important;transition:none!important}}
</style>
<svg id="cw" viewBox="0 280 1300 731" preserveAspectRatio="xMidYMid slice"></svg><canvas id="snow"></canvas><div class="vig"></div><div class="dim" id="cdim"></div>
<div class="bars t"></div><div class="bars b"></div>
<div id="chud"><div>Salt Lake Valley<b id="h-clock">5:42 AM</b></div><div>Outside<b id="h-temp">−8°F</b></div><div>Demand on Bonneville<b id="h-dem">430 MW</b></div><div>Plant output<b id="h-out">750 MW</b></div></div>
<div id="ccap"><div class="k"></div><div class="l"></div><div class="s"></div></div>
<div id="cttl"><div class="u"></div><div class="t"></div><div class="f"></div></div>
<div id="covr"></div><div class="scan"></div><div id="cchap"></div><div class="grain"></div><div id="chint"></div>`;
  (document.getElementById('mon')||document.body).appendChild(root);
  svg=root.querySelector('#cw');snowC=root.querySelector('#snow');hud=root.querySelector('#chud');cap=root.querySelector('#ccap');ttl=root.querySelector('#cttl');ovr=root.querySelector('#covr');
  let s=`<defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050b"/><stop offset=".6" stop-color="#0d1322"/><stop offset="1" stop-color="#1b2236"/></linearGradient>
  <linearGradient id="cdawn" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#2b2340" stop-opacity="0"/><stop offset=".85" stop-color="#c8704a" stop-opacity=".55"/></linearGradient>
  <linearGradient id="cgnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3040"/><stop offset="1" stop-color="#11141b"/></linearGradient>
  <filter id="cblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="hred"><stop offset="0" stop-color="#FF5A4F" stop-opacity=".45"/><stop offset="1" stop-color="#FF5A4F" stop-opacity="0"/></radialGradient><radialGradient id="cglow"><stop offset="0" stop-color="#FFC86B" stop-opacity=".35"/><stop offset="1" stop-color="#FFC86B" stop-opacity="0"/></radialGradient></defs>
  <rect x="-500" y="0" width="${W+1000}" height="${H}" fill="url(#csky)"/>
  <rect id="dawn" x="-500" y="0" width="${W+1000}" height="${H}" fill="url(#cdawn)" opacity="0" style="transition:opacity 3s"/>`;
  // stars
  for(let i=0;i<220;i++)s+=`<circle cx="${rnd()*W}" cy="${rnd()*520}" r="${rnd()*1.6+.3}" fill="#fff" opacity="${rnd()*.7+.2}"/>`;
  s+=`<circle cx="620" cy="190" r="34" fill="#e9edf5" opacity=".9"/><circle cx="634" cy="182" r="32" fill="#0b1020" opacity=".5"/>`;
  // mountains (parallax groups)
  s+=`<g id="par1"><path d="M-400 560 L-100 400 L120 470 L380 330 L640 450 L880 360 L1150 470 L1420 340 L1700 450 L1980 320 L2260 440 L2520 350 L2800 450 L3100 330 L3400 440 L3700 360 L4100 470 L4100 640 L-400 640Z" fill="#1b2130"/>
  <path d="M380 330 L420 352 L360 360Z M1420 340 L1460 362 L1395 366Z M1980 320 L2025 345 L1955 350Z M3100 330 L3140 352 L3075 357Z" fill="#c9d2e3" opacity=".5"/></g>
  <g id="par2"><path d="M-400 600 L0 520 L400 580 L800 510 L1200 590 L1600 530 L2000 600 L2400 540 L2800 600 L3200 530 L3600 590 L4000 540 L4000 650 L-400 650Z" fill="#232a3a"/></g>`;
  // ground
  s+=`<rect x="-500" y="640" width="${W+1000}" height="${H-640}" fill="url(#cgnd)"/><path d="M-500 640 H${W+500}" stroke="#4a5368" stroke-width="2" opacity=".6"/>`;
  // city
  s+=`<ellipse cx="700" cy="660" rx="700" ry="90" fill="url(#cglow)" id="cityglow" opacity="0" style="transition:opacity 2s"/><g id="city">`;
  for(let i=0;i<9;i++)s+=tower(480+i*42+rnd()*10,680,32+rnd()*14,90+rnd()*190,'#1a1d25');
  for(let row=0;row<3;row++)for(let x=60;x<1280;x+=58+rnd()*30){if(row===0&&x>460&&x<880)continue;s+=house(x,668+row*34,0.9+row*.22,['#20242d','#252a34','#1c2029'][row])}
  s+=`</g>`;
  // substation + corridor
  s+=`<g><rect x="1270" y="650" width="80" height="40" fill="#22252c"/><path d="M1280 650 V610 M1340 650 V610 M1275 612 H1345" stroke="#4b505a" stroke-width="3"/></g>`;
  const tw=[1420,1640,1860,2010];tw.forEach(x=>s+=lattice(x,700,170));
  let c='';for(let i=0;i<tw.length-1;i++){[0,1].forEach(k=>{c+=cond(tw[i]+(k?36:-36),tw[i+1]+(k?36:-36),548+(k?0:0),26,'cw0');c+=cond(tw[i]+(k?36:-36),tw[i+1]+(k?36:-36),548,26,'pw')})}
  c+=`<path class="cw0" d="M1384 548 Q1330 580 1310 612"/><path class="pw" d="M1384 548 Q1330 580 1310 612"/>`;
  s+=`<g id="lines">${c}</g>`;
  // plant
  s+=`<g id="plant">`;
  // switchyard
  s+=`<g stroke="#4b505a" stroke-width="3" fill="none"><path d="M2040 700 V580 M2100 700 V580 M2160 700 V580 M2032 585 H2168 M2032 610 H2168"/></g>${[2055,2085,2115,2145].map(x=>`<rect x="${x}" y="660" width="12" height="40" fill="#3a3f48"/>`).join('')}`;
  s+=`<path class="pw" d="M2046 548 L2040 585 M2160 612 L2215 650"/>`;
  // back train (GT-2/HRSG-2) then front train (GT-1/HRSG-1)
  s+=`<ellipse cx="2720" cy="660" rx="720" ry="170" fill="url(#cglow)" opacity=".9"/>`;
  s+=`<g><rect x="2880" y="560" width="230" height="90" fill="#2f343e"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${2890+i*24}" y="575" width="14" height="20" fill="#FFC86B" opacity=".85"/>`).join('')}</g>`;
  s+=gtTrain(70,-40,.92,true,'train2');
  s+=gtTrain(0,0,1,false,'train1');
  s+=rotor(2345,668,22,'gt1rot')+rotor(2411,630,18,'gt2rot');
  s+=plume(2769,320,1,'pl1')+plume(2801,312,.9,'pl2');
  // GSUs
  s+=`<g id="gsu2"><rect x="2205" y="640" width="88" height="60" fill="#3b414d"/>${[0,1,2,3,4,5].map(i=>`<rect x="${2210+i*14}" y="648" width="8" height="46" fill="#1b1d23"/>`).join('')}${[0,1,2].map(i=>`<rect x="${2222+i*24}" y="618" width="7" height="22" fill="#8b919c"/>`).join('')}</g>
  <g><rect x="2240" y="600" width="70" height="40" fill="#22252c"/></g>`;
  // ST deck
  s+=`<g id="st"><rect x="2850" y="645" width="250" height="55" fill="#23262d"/><path d="M2870 645 L2870 600 L2990 585 L2990 645Z" fill="#3E4C57"/><rect x="2995" y="595" width="90" height="50" rx="16" fill="#2c3039"/>${rotor(2930,615,18,'strot')}</g>`;
  // pipes
  s+=`<path class="pipe" stroke="#F5F3EF" d="M2655 443 V420 H2930 V590"/><path class="pipe" stroke="#F5F3EF" d="M2725 390 H2930" opacity=".6"/>`;
  s+=`<path class="pipe" stroke="#6E93B3" d="M2805 690 H2760 V690 M2805 690 H2850"/><path class="pipe" stroke="#6E93B3" d="M2790 676 V430 H2745"/>`;
  s+=`<path class="pipe" stroke="#D9A23B" d="M1960 716 H2470 V700"/>`;
  // BFP
  s+=`<g id="bfp"><rect x="2780" y="676" width="60" height="24" fill="#2c3039"/><rect x="2812" y="660" width="34" height="22" rx="6" fill="#3E4C57"/>${rotor(2796,676,13,'bfprot')}</g>`;
  // cooling tower
  s+=`<g id="ct"><path d="M3200 700 Q3245 580 3225 420 L3395 420 Q3375 580 3420 700Z" fill="#262a33"/><path d="M3225 420 Q3240 560 3220 700" stroke="#1b1d23" stroke-width="8" fill="none"/>${plume(3310,410,2.2,'plct')}</g>`;
  // plant lights
  for(let i=0;i<26;i++)s+=`<circle cx="${2200+rnd()*1000}" cy="${560+rnd()*130}" r="2.2" fill="#FFC86B" opacity=".8"/>`;
  // callouts (tour)
  const co=(id,x,y,lx,ly,t)=>{const w=t.length*13+34;return `<g class="callout" id="co-${id}"><circle cx="${x}" cy="${y}" r="10" fill="#E2574F"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#E2574F" stroke-width="3" class="blink" style="fill:none"/><path d="M${x} ${y-10} V${y-70}" stroke="#F5F3EF" stroke-width="2"/><rect x="${x-w/2}" y="${y-112}" width="${w}" height="42" rx="21" fill="#F5F3EF"/><text x="${x}" y="${y-84}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="22" fill="#141414">${t}</text></g>`};
  s+=co('gt1',2470,630,2440,470,'GT-1');
  s+=co('hrsg',2655,520,2560,360,'HRSG-1');
  s+=co('st',2990,610,3080,520,'ST-1');
  s+=co('bfp',2810,680,2900,770,'BFP-1A');
  s+=co('gsu',2250,640,2140,760,'GSU-2');
  // rings
  const ring=(id,x,y,w,h,c)=>`<rect class="ring" id="rg-${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" stroke="${c}"/>`;
  const halo=(k,x,y,c)=>`<g class="callout" id="hl-${k}"><circle cx="${x}" cy="${y}" r="120" fill="url(#hred)"/><circle cx="${x}" cy="${y}" r="70" fill="none" stroke="${c}" stroke-width="4" class="blink"/><rect x="${x-62}" y="${y-150}" width="124" height="44" rx="22" fill="${c}"/><text x="${x}" y="${y-120}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="22" fill="#111">RPN ?</text></g>`;
  s+=halo('A',2470,640,'#E2574F')+halo('B',2810,688,'#E3A33B')+halo('C',2655,540,'#5E9E78')+halo('D',2250,668,'#6E93B3');
  const tag=(k,x,y,lx,ly,t,st)=>`<g class="callout" id="tg-${k}"><circle cx="${x}" cy="${y}" r="8" fill="#E2574F"/><path d="M${x} ${y} L${lx} ${ly+30}" stroke="#F5F3EF" stroke-width="2"/><rect x="${lx-205}" y="${ly-34}" width="410" height="66" rx="12" fill="#F5F3EF"/><text x="${lx}" y="${ly-8}" text-anchor="middle" font-family="Poppins" font-size="16" fill="#343436">${t}</text><text x="${lx}" y="${ly+20}" text-anchor="middle" font-family="Lora" font-weight="700" font-size="22" fill="#A11116">${st}</text></g>`;
  s+=tag(1,2950,615,2860,360,'ST-1 bearing: vibration gives weeks of warning','→ Condition-based')+tag(2,3060,620,3220,330,'Cooling tower gearbox: wears with hours','→ Time-based PM')+tag(3,3010,600,2870,480,'ST-1 overspeed trip: hidden until needed','→ Failure-finding test')+tag(4,3330,690,3440,500,'Walkway lights: redundant, low impact','→ Run to failure');
  const tok=(k,x,y,c)=>`<g class="callout" id="wo-${k}"><rect x="${x-30}" y="${y-140}" width="60" height="44" rx="8" fill="#F5F3EF" stroke="${c}" stroke-width="4"/><text x="${x}" y="${y-111}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="18" fill="#141414">WO</text><path d="M${x} ${y-96} V${y-20}" stroke="${c}" stroke-width="3" stroke-dasharray="6 6" class="pipe"/></g>`;
  s+=tok('A',2470,640,'#E2574F')+tok('B',2810,688,'#E3A33B')+tok('C',2655,560,'#5E9E78')+tok('D',2250,668,'#6E93B3');
  s+=ring('A',2375,505,200,210,'#E2574F')+ring('B',2770,650,85,62,'#E3A33B')+ring('C',2565,430,190,285,'#5E9E78')+ring('D',2195,605,110,105,'#6E93B3');
  s+=`</g>`;
  // people
  s+=`<g id="ppl"></g><g id="fx"></g>`;
  svg.innerHTML=s;
  // windows list
  wins=[...svg.querySelectorAll('#city .win')].sort(()=>rnd()-.5);
  built=true;
  addEventListener('resize',sizeSnow);sizeSnow();
}
let wins=[];
/* ---------------- camera ---------------- */
function setCam(c){cam=c;const h=c.w*9/16;svg.setAttribute('viewBox',`${c.x} ${c.y} ${c.w} ${h}`);
  const p1=svg.querySelector('#par1'),p2=svg.querySelector('#par2');if(p1)p1.setAttribute('transform',`translate(${c.x*.55},0)`);if(p2)p2.setAttribute('transform',`translate(${c.x*.3},0)`)}
function camTo(to,dur=2600){
  cancelAnimationFrame(camAnim);const from={...cam};if(RM||dur<=0){setCam(to);return}
  const t0=performance.now();const e=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2;
  const st=t=>{const k=Math.min(1,(t-t0)/dur),q=e(k);setCam({x:from.x+(to.x-from.x)*q,y:from.y+(to.y-from.y)*q,w:from.w+(to.w-from.w)*q});if(k<1)camAnim=requestAnimationFrame(st)};camAnim=requestAnimationFrame(st);
}
/* ---------------- snow ---------------- */
let flakes=[],snowOn=true;
function sizeSnow(){snowC.width=innerWidth;snowC.height=innerHeight;flakes=Array.from({length:Math.round(innerWidth/6)},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2.2+.5,v:Math.random()*.8+.4}))}
function snowLoop(){const g=snowC.getContext('2d');g.clearRect(0,0,snowC.width,snowC.height);if(snowOn){g.fillStyle='rgba(235,240,250,.8)';const wind=Math.sin(performance.now()/4000)*.6+.5;flakes.forEach(f=>{f.y+=f.v*1.4;f.x+=wind*f.v;if(f.y>snowC.height){f.y=-5;f.x=Math.random()*snowC.width}if(f.x>snowC.width)f.x=0;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()})}raf=requestAnimationFrame(snowLoop)}
/* ---------------- helpers ---------------- */
const later=(ms,fn)=>{timers.push(setTimeout(fn,ms))};
function clearAll(){timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(peopleRaf);}
function lights(frac,stagger=0){const n=Math.round(wins.length*frac);wins.forEach((w,i)=>{const on=i<n;if(stagger&&on!==w.classList.contains('lit'))later(stagger*Math.random(),()=>w.classList.toggle('lit',on));else w.classList.toggle('lit',on)});svg.querySelector('#cityglow').setAttribute('opacity',frac*.9)}
function count(el,from,to,dur,fmt){const t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/dur),q=1-(1-k)**3;el.textContent=fmt(Math.round(from+(to-from)*q));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
const $h=id=>root.querySelector('#'+id);
function setHud(o){hud.classList.toggle('on',!!o);if(!o)return;
  if(o.clock)$h('h-clock').textContent=o.clock;if(o.temp)$h('h-temp').textContent=o.temp;
  const dm=$h('h-dem'),ou=$h('h-out');
  if(o.dem)o.dem[2]?count(dm,o.dem[0],o.dem[1],o.dem[2],v=>v+' MW'):dm.textContent=o.dem[1]+' MW';
  if(o.out)o.out[2]?count(ou,o.out[0],o.out[1],o.out[2],v=>v+' MW'):ou.textContent=o.out[1]+' MW';
  ou.classList.toggle('red',!!o.red)}
function caption(k,l,sub,delay=600){cap.classList.remove('on');const K=cap.querySelector('.k'),L=cap.querySelector('.l'),Sx=cap.querySelector('.s');K.textContent=k||'';Sx.textContent='';L.textContent='';Sx.innerHTML='';
  if(!l)return;later(delay,()=>{cap.classList.add('on');let i=0;const step=()=>{L.textContent=l.slice(0,++i);if(i<l.length)later(28,step);else later(300,()=>{Sx.innerHTML=sub||''})};step()})}
function title(u,t,facts,delay=400){ttl.classList.remove('on');ttl.querySelector('.u').textContent=u||'';ttl.querySelector('.t').innerHTML=t||'';ttl.querySelector('.f').innerHTML=(facts||[]).map((f,i)=>`<div style="transition-delay:${1+i*.25}s"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('');if(t)later(delay,()=>ttl.classList.add('on'))}
function rotors(on,alarm){['gt1rot','gt2rot','strot','bfprot'].forEach(id=>{const r=svg.querySelector('#'+id);if(r){r.classList.toggle('off',!on);r.classList.remove('alarm')}});}
function power(on){svg.querySelectorAll('.pw').forEach(p=>p.classList.toggle('off',!on))}
function callouts(id){svg.querySelectorAll('.callout').forEach(c=>c.classList.toggle('on',c.id==='co-'+id))}
function rings(on){['A','B','C','D'].forEach((k,i)=>{const r=svg.querySelector('#rg-'+k);r.classList.remove('on');if(on)later(500+i*450,()=>{r.classList.add('on');sfx('tick')})})}
function base(){ // neutral state every scene starts from
  root.classList.remove('flash');svg.querySelector('#dawn').setAttribute('opacity',0);$h('cdim').classList.remove('on');
  rotors(true);power(true);callouts(null);['A','B','C','D'].forEach(k=>svg.querySelector('#rg-'+k).classList.remove('on'));
  svg.querySelector('#ppl').innerHTML='';svg.querySelector('#fx').innerHTML='';ovr.innerHTML='';root.classList.remove('rewind');svg.querySelector('#pl2').style.display='';
  ['A','B','C','D'].forEach(k=>{svg.querySelector('#hl-'+k).classList.remove('on');svg.querySelector('#wo-'+k).classList.remove('on')});[1,2,3,4].forEach(k=>svg.querySelector('#tg-'+k).classList.remove('on'));title();caption();snowOn=true;
  root.querySelectorAll('.bars').forEach(b=>b.style.height='7cqh');
  svg.querySelector('#pl1').style.display='';
}
/* ---------------- people ---------------- */
const HAT={re:'#F5F3EF',te:'#E3B23C',op:'#6E93B3',pl:'#5E9E78',su:'#C8322C'},NAMES={re:'Reliability Engineer',te:'Technician',op:'Operator',pl:'Planner',su:'Supervisor'};
function fig(k){return `<g><rect x="-11" y="8" width="22" height="26" rx="6" fill="#3E4C57"/><rect x="-3" y="8" width="6" height="26" fill="#F5F3EF" opacity=".45"/><circle cy="0" r="9" fill="#E9C9A8"/><path d="M-11 -3 a11 10 0 0 1 22 0z" fill="${HAT[k]}"/><rect x="-13" y="-4" width="26" height="4" rx="2" fill="${HAT[k]}"/><text y="54" text-anchor="middle" font-family="Poppins" font-size="13" font-weight="600" fill="#D9D9DB">${NAMES[k]}</text></g>`}
function crowd(){const g=svg.querySelector('#ppl');const ks=Object.keys(HAT);
  g.innerHTML=`<path id="chainp" d="M2330 770 H2930" stroke="#E2574F" stroke-width="4" stroke-dasharray="12 10" class="pipe" opacity="0"/>`+ks.map((k,i)=>`<g id="pp-${k}">${fig(k)}</g>`).join('');
  people=ks.map((k,i)=>({el:g.querySelector('#pp-'+k),x:2350+rnd()*560,y:740+rnd()*40,vx:(rnd()-.5)*5,vy:(rnd()-.5)*1.4,tx:2330+i*150,ty:770}));
  let mode='chaos';const t0=performance.now();
  const st=t=>{people.forEach(p=>{if(mode==='chaos'){p.x+=p.vx;p.y+=p.vy;if(p.x<2300||p.x>2960)p.vx*=-1;if(p.y<730||p.y>800)p.vy*=-1;if(Math.random()<.02){p.vx=(Math.random()-.5)*6}}else{p.x+=(p.tx-p.x)*.06;p.y+=(p.ty-p.y)*.06}p.el.setAttribute('transform',`translate(${p.x},${p.y})`)});if(t-t0>3600&&mode==='chaos'){mode='align'}peopleRaf=requestAnimationFrame(st)};
  peopleRaf=requestAnimationFrame(st);
  later(4600,()=>{svg.querySelector('#chainp').setAttribute('opacity',1);sfx('chime')});
}
/* ---------------- story helpers ---------------- */
function chapter(n,t){const c=root.querySelector('#cchap');c.innerHTML=`<span>Chapter ${n}</span>${t}`;c.classList.remove('on');void c.offsetWidth;c.classList.add('on')}
function shake(){svg.classList.remove('shake');void svg.offsetWidth;svg.classList.add('shake')}
function sparks(x,y){const g=svg.querySelector('#fx');let h='';for(let i=0;i<34;i++){const a=Math.random()*Math.PI*2,d=60+Math.random()*160;h+=`<circle cx="${x}" cy="${y}" r="${2+Math.random()*3}" fill="${i%3?'#FFC86B':'#FF5A4F'}" class="spk" style="--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-40}px;animation-delay:${Math.random()*.2}s"/>`}g.innerHTML+=h}
function halos(on,q){['A','B','C','D'].forEach((k,i)=>{const h=svg.querySelector('#hl-'+k);h.classList.remove('on');if(on)later(400+i*700,()=>{h.classList.add('on');sfx('tick')})})}
function tags(on){[1,2,3,4].forEach((k,i)=>{const h=svg.querySelector('#tg-'+k);h.classList.remove('on');if(on)later(900+i*1500,()=>{h.classList.add('on');sfx('tick')})})}
function tokens(on){['A','B','C','D'].forEach((k,i)=>{const h=svg.querySelector('#wo-'+k);h.classList.remove('on');if(on)later(300+i*350,()=>h.classList.add('on'))})}
const role=(k)=>`<svg viewBox="-16 -14 32 40" style="width:30px;height:38px;flex:none">${fig(k).replace(/<text[\s\S]*?<\/text>/,'')}</svg>`;
/* ---------------- scenes ---------------- */
const WIDE={x:1990,y:220,w:1600};
const SC=[
 // I · the cold
 ()=>{base();amb({wind:.6,city:.04});chapter('I','The cold');setCam({x:120,y:330,w:1150});lights(0);power(false);setHud({clock:'5:42 AM',temp:'−8°F',dem:[0,430],out:[0,750]});
   root.querySelectorAll('.bars').forEach(b=>b.style.height='11cqh');
   caption('Monday, January 18, 2027 · Salt Lake Valley','−8°F. The coldest morning in nine years.','A polar front settles over the Wasatch Front. Half a million homes are about to wake up.',2200);
   camTo({x:40,y:300,w:1300},9000);later(4200,()=>{lights(.25,4000);sfx('whoosh')})},
 ()=>{base();amb({wind:.35,city:.5});setCam({x:40,y:300,w:1300});lights(.25);setHud({clock:'5:58 AM',temp:'−9°F',dem:[430,742,7000],out:[0,750]});
   lights(.95,6000);later(400,()=>sfx('whoosh'));
   caption('6:00 AM','Every furnace switches on at once.','Demand on one plant climbs from 430 to 742 MW in under two hours.',600);
   camTo({x:560,y:220,w:1500},8000)},
 // II · the plant
 ()=>{base();amb({wind:.25,hum:.5,city:.15});chapter('II','The plant');lights(.95);setCam({x:900,y:260,w:1500});setHud({clock:'6:04 AM',temp:'−9°F',dem:[0,742],out:[0,750]});
   camTo({x:1950,y:230,w:1620},5200);later(300,()=>sfx('whoosh'));
   later(4300,()=>{amb({wind:.15,hum:.25,plant:.55});title('Wasatch Power Cooperative','Bonneville<br>Energy Center',[['750 MW','2×1 combined cycle'],['2012','in commercial operation'],['560,000','homes it keeps warm'],['#1','must-run unit in winter peaks']]);sfx('fanfare')})},
 ()=>{base();lights(.95);setCam(WIDE);setHud(null);
   amb({plant:.6,hum:.15});
   const stops=[['gt1',{x:2030,y:380,w:920},'Fuel gas burns at 2,500°F. Two turbines, 250 MW each.','GT-1 · gas turbine'],['hrsg',{x:2230,y:250,w:960},'Their exhaust is still 1,100°F. The HRSG turns it into steam.','HRSG-1 · heat recovery steam generator'],['st',{x:2560,y:360,w:920},'That steam spins a third turbine: 250 MW more from free heat.','ST-1 · steam turbine'],['bfp',{x:2440,y:430,w:820},'The feed pump pushes water back into the boilers at 2,000 psi.','BFP-1A · boiler feed pump'],['gsu',{x:1880,y:420,w:860},'The step-up transformer sends it all to the grid.','GSU-2 · generator step-up transformer']];
   caption('Inside the plant','One fuel. Two cycles. Every asset is a link.','',300);
   stops.forEach((s,i)=>later(1600+i*3800,()=>{camTo(s[1],1800);callouts(s[0]);sfx('tick');caption(s[3],s[2],'',200)}));
   later(1600+stops.length*3800,()=>{callouts(null);camTo(WIDE,2200);caption('Inside the plant','Break one link and the whole chain stops.','',300)})},
 ()=>{base();lights(.95);setCam({x:1900,y:180,w:1750});camTo({x:1980,y:230,w:1600},9000);setHud({clock:'7:15 AM',temp:'−11°F',dem:[742,742],out:[750,750]});
   amb({plant:.45,hum:.3,tension:.12});
   caption('The delivery','742 MW. Every hour. All week.','Capacity 750 MW. Margin: <b style="color:#FF5A4F">8 MW</b>. Bonneville cannot afford to lose a single asset.',400);
   ovr.innerHTML=`<div style="position:absolute;top:30cqh;left:5cqw;right:5cqw;max-width:1000px"><div style="height:46px;background:rgba(36,36,38,.85);border-radius:10px;overflow:hidden;position:relative"><i style="position:absolute;inset:0;width:0;background:linear-gradient(90deg,#3E4C57,#6E93B3);animation:grow 2.6s .8s cubic-bezier(.2,.7,.2,1) forwards"></i><em style="position:absolute;right:0;top:0;bottom:0;width:1.07%;background:#C8322C;animation:pulse 1s infinite"></em></div><div style="display:flex;justify-content:space-between;color:#A9A9AD;font-size:14px;margin-top:6px"><span>0 MW</span><span>Demand 742 MW · 98.9%</span><span>750 MW</span></div></div>`},
 // III · the night it broke
 ()=>{base();amb({plant:.5,wind:.2,tension:.4});later(300,()=>sfx('riser'));chapter('III','The night it broke');lights(.95);setCam({x:2150,y:380,w:820});setHud({clock:'3:17 AM',temp:'−6°F',dem:[0,738],out:[0,750]});
   caption('Last winter · February 3','3:17 AM. GT-2.','',600);
   later(2600,()=>{root.classList.add('flash');const r=svg.querySelector('#gt2rot');r.classList.add('off','alarm');sfx('alarm');sfx('powerdown');amb({plant:.1,wind:.45,tension:.6,heart:1});shake();sparks(2420,600);svg.querySelector('#pl2').style.display='none';caption('Last winter · February 3','3:17 AM. GT-2 trips.','',0)});
   later(3000,()=>setHud({out:[750,500,2400],red:1,dem:[0,738]}));
   later(3400,()=>{svg.querySelectorAll('#lines .pw').forEach((p,i)=>i%2&&p.classList.add('off'))});
   later(5200,()=>camTo({x:150,y:280,w:1500},3200));
   later(7200,()=>{lights(.5,3000);caption('Last winter · February 3','The cooperative buys power at $210 per MWh.','',0);
     ovr.innerHTML=`<div style="position:absolute;top:14cqh;left:5cqw;font:600 15px Poppins;color:#E2574F">Replacement power bought<div id="money" style="font:700 clamp(48px,6cqw,92px) Lora,serif;color:#F5F3EF">$0</div><div style="color:#A9A9AD;font-weight:400">250 MW short · $52,500 every hour · 31 hours</div></div>`;
     count(root.querySelector('#money'),0,1627500,9000,v=>'$'+v.toLocaleString())})},
 ()=>{base();lights(.95);root.classList.add('flash');setCam({x:2150,y:300,w:1000});setHud(null);svg.querySelector('#pl2').style.display='none';rotors(true);svg.querySelector('#gt2rot').classList.add('off');
   amb({wind:.3,tension:.4,heart:1});
   caption('The investigation','The warning was there for three weeks.','Exhaust temperature spread on GT-2 had been climbing since January 13. The data was in the historian. Nobody owned the risk.',800);
   ovr.innerHTML=`<div class="trend fu" style="animation-delay:1.4s"><svg viewBox="0 0 700 300"><text x="0" y="18" fill="#A9A9AD" font-size="14" font-family="Poppins">GT-2 exhaust temperature spread (°F)</text>
   <line x1="40" y1="90" x2="690" y2="90" stroke="#C8322C" stroke-dasharray="6 6"/><text x="690" y="82" text-anchor="end" fill="#C8322C" font-size="13" font-family="Poppins">Trip limit</text>
   <path d="M40 250 L200 246 L300 236 L380 222 L450 200 L520 172 L580 140 L630 112 L670 92" fill="none" stroke="#F5F3EF" stroke-width="4" stroke-dasharray="900" stroke-dashoffset="900" style="animation:draw 3.5s 1.8s forwards"/>
   <circle cx="300" cy="236" r="9" fill="#D9A23B" class="fu" style="animation-delay:4.2s"/><text x="300" y="275" text-anchor="middle" fill="#D9A23B" font-size="15" font-family="Poppins" font-weight="600" class="fu" style="animation-delay:4.2s">P · detectable, day −21</text>
   <circle cx="670" cy="92" r="9" fill="#C8322C" class="fu" style="animation-delay:5.2s"/><text x="660" y="130" text-anchor="end" fill="#C8322C" font-size="15" font-family="Poppins" font-weight="600" class="fu" style="animation-delay:5.2s">F · trip</text>
   <path d="M300 200 H660" stroke="#6E93B3" stroke-width="2" class="fu" style="animation-delay:5.8s"/><text x="480" y="192" text-anchor="middle" fill="#6E93B3" font-size="15" font-family="Poppins" class="fu" style="animation-delay:5.8s">21 days to act. Nobody did.</text></svg></div>`;
   later(9000,()=>{const tr=ovr.querySelector('.trend');if(tr){tr.style.transition='opacity .6s';tr.style.opacity=0}ovr.insertAdjacentHTML('beforeend',`<div class="stats" style="position:absolute;top:16cqh;left:5cqw;right:5cqw;max-width:1200px">${[['11','forced outages'],['6.8%','EFOR · target 3%'],['62%','of work was reactive'],['41%','schedule compliance'],['$9.4M','replacement power']].map((x,i)=>`<div class="fu" style="animation-delay:${i*.25}s;background:rgba(20,20,22,.88)"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`);sfx('tick')})},
 // IV · the diagnosis
 ()=>{base();amb({plant:.25,wind:.15});chapter('IV','The diagnosis');lights(.95);setCam({x:2200,y:470,w:880});setHud(null);crowd();
   caption('The diagnosis','The problem is not effort.','',600);
   later(3900,()=>caption('The diagnosis','It is direction.','Everyone works hard. Nobody works on the same risk, until the decisions connect.',0));
   later(8200,()=>{cap.classList.remove('on');cap.querySelector('.l').textContent='';cap.querySelector('.s').textContent='';$h('cdim').classList.add('on');title('Risk-Driven Reliability','Understanding risk is essential<br>to delivery protection.',[]);sfx('fanfare')})},
 // V · the method — ARA
 ()=>{base();amb({plant:.35,hum:.2});chapter('V','The method');lights(.95);setCam({x:1990,y:260,w:1560});setHud(null);halos(true);
   caption('1 · Asset Risk Analysis','Where is the risk?','Consequence × Probability = Risk Priority Number. Four assets can stop the delivery. Which one first? <b style="color:#F5F3EF">That will be your first job.</b>',600)},
 // RCM
 ()=>{base();lights(.95);setCam({x:2560,y:250,w:1120});camTo({x:2600,y:240,w:1080},12000);setHud(null);tags(true);
   caption('2 · Reliability-Centered Maintenance','What is worth doing about it?','For every failure mode, the right task: watch it, replace it, test it, or let it run. Here on ST-1 and the cooling tower.',600)},
 // P&S
 ()=>{base();lights(.95);setCam({x:1990,y:300,w:1500});camTo({x:1950,y:330,w:1450},12000);setHud(null);tokens(true);
   caption('3 · Planning & Scheduling','Is the work ready, and done on time?','',600);
   const jobs=[['GT-2 · borescope + liner kit',92],['HRSG-1 · drum-level calibration',88],['BFP-1A · vibration route',95],['GSU-2 · bushing thermography',70,'Key blocker: outage window'],['ST-1 · overspeed trip test',86]];
   ovr.innerHTML=`<div class="board fu" style="animation-delay:.8s"><h4>Next week · work packages</h4>${jobs.map((j,i)=>`<div class="jr"><span>${j[0]}${j[2]?`<em>${j[2]}</em>`:''}</span><div class="bar"><i data-w="${j[1]}" style="background:${j[1]>=85?'#5E9E78':'#D9A23B'}"></i></div><b>${j[1]}%</b></div>`).join('')}
   <h4 style="margin-top:16px">Mechanical capacity loaded</h4><div class="bar" style="height:14px"><i data-w="100" id="capb" style="background:#6E93B3"></i></div><div class="sm" id="capt" style="color:#A9A9AD">0%</div></div>`;
   later(1400,()=>ovr.querySelectorAll('.jr i').forEach((x,i)=>later(i*450,()=>{x.style.width=x.dataset.w+'%';sfx('tick')})));
   later(4200,()=>{root.querySelector('#capb').style.width='100%';count(root.querySelector('#capt'),0,105,1800,v=>v+'% · scheduled slightly above capacity')});
   later(5600,()=>caption('3 · Planning & Scheduling','Is the work ready, and done on time?','Package to ≥85% readiness, find the key blocker, rank by risk, load the week by capacity.',0))},
 // VI · rewind
 ()=>{base();amb({tension:.3});sfx('rewind');chapter('VI','Rewind');lights(.95);setCam({x:150,y:280,w:1500});root.classList.add('rewind');setHud({clock:'3:17 AM',temp:'−6°F',dem:[0,738],out:[0,750]});
   ovr.innerHTML=`<div class="rwl">◀◀ REWIND · 21 DAYS</div>`;
   const days=['Feb 3','Feb 1','Jan 29','Jan 26','Jan 23','Jan 20','Jan 17','Jan 15','Jan 13'];days.forEach((d,i)=>later(i*180,()=>{$h('h-clock').textContent=d}));
   camTo({x:2150,y:300,w:1100},2200);sfx('whoosh');
   later(2400,()=>{root.classList.remove('rewind');ovr.innerHTML='';amb({plant:.45,hum:.2});caption('Same plant. Same failure. Different decisions.','This time, the crew sees it coming.','',0)});
   const steps=[['op','Day −21','Operator','Exhaust spread rising on GT-2. Work request raised, P2.'],['re','Day −20','Reliability Engineer','High-risk asset, known failure mode: condition-based task triggered.'],['pl','Day −14','Planner','Liner kit, borescope, permits: package 90% ready.'],['su','Day −9','Supervisor','Scheduled in Sunday’s low-demand window, 1–7 AM.'],['te','Day −8','Technician','Cracked liner replaced. As-found data back to the engineer.']];
   later(3600,()=>{ovr.innerHTML=`<div class="tl">${steps.map(x=>`<div class="st" id="st-${x[0]}">${role(x[0])}<div><b>${x[1]} · ${x[2]}</b><span>${x[3]}</span></div></div>`).join('<i class="ar">→</i>')}</div>`;
     steps.forEach((x,i)=>later(600+i*2000,()=>{root.querySelector('#st-'+x[0]).classList.add('on');sfx('tick')}))});
   later(3600+600+5*2000+800,()=>{setHud({clock:'3:17 AM',temp:'−6°F',dem:[0,738],out:[0,750]});camTo({x:150,y:280,w:1500},3000);caption('February 3 · 3:17 AM','Nothing happens.','GT-2 keeps running. The city stays warm. <b style="color:#F5F3EF">That is what delivery protection looks like.</b>',1200);later(1800,()=>{sfx('warm');amb({city:.55,plant:.3,hum:.2})})})},
 // benefits
 ()=>{base();lights(.95);svg.querySelector('#dawn').setAttribute('opacity',.7);amb({city:.4,plant:.3});setCam({x:1990,y:240,w:1600});setHud(null);$h('cdim').classList.add('on');
   const rows=[['Forced outage rate (EFOR)','6.8%','2.9%',68,29],['Reactive work','62%','30%',62,30],['Schedule compliance','41%','88%',41,88],['Replacement power bought','$9.4M','$1.8M',94,18]];
   ovr.innerHTML=`<div style="width:100%;max-width:1100px"><div class="kick fu">What changes</div><div class="h1 fu" style="animation-delay:.3s">From firefighting to delivery protection.</div>
   <div class="ba">${rows.map((r,i)=>`<div class="fu" style="animation-delay:${.9+i*.5}s"><span>${r[0]}</span><div class="bb"><i class="b0" style="width:${r[3]}%"></i><em>${r[1]}</em></div><div class="bb"><i class="b1" data-w="${r[4]}"></i><em>${r[2]}</em></div></div>`).join('')}</div>
   <p class="sm fu" style="animation-delay:3.4s;color:#A9A9AD">Top bar: last winter. Bottom bar: Bonneville’s 2028 targets. Simulated plant data for this workshop.</p></div>`;
   rows.forEach((r,i)=>later(1500+i*500,()=>{const x=ovr.querySelectorAll('.b1')[i];x.style.width=x.dataset.w+'%';sfx('tick')}))},
 // who is guiding the room: VisualK
 ()=>{base();amb({plant:.3,city:.25});lights(.95);svg.querySelector('#dawn').setAttribute('opacity',.85);setCam({x:1990,y:240,w:1600});camTo({x:2040,y:260,w:1520},12000);setHud(null);$h('cdim').classList.add('on');
   const ic={cc:'<path d="M4 30V14l10-4v20M14 30V8h8v22M22 30V16l8 3v11M2 30h30"/><path d="M17 8V3M19 8V4"/>',st:'<circle cx="17" cy="18" r="10"/><path d="M17 8v20M7 18h20M10 11l14 14M24 11L10 25"/>',gt:'<path d="M3 12h7l14-4v20l-14-4H3z"/><path d="M24 14h7v8h-7"/>',di:'<rect x="5" y="10" width="24" height="16" rx="2"/><path d="M10 10V5h6v5M20 26v4M12 26v4M9 16h16M9 20h16"/>',so:'<circle cx="17" cy="17" r="6"/><path d="M17 3v5M17 26v5M3 17h5M26 17h5M7 7l4 4M23 23l4 4M27 7l-4 4M11 23l-4 4"/>',hy:'<path d="M3 12c4-4 6 4 10 0s6 4 10 0 6 4 8 2M3 20c4-4 6 4 10 0s6 4 10 0 6 4 8 2M3 28c4-4 6 4 10 0s6 4 10 0 6 4 8 2"/>',wi:'<path d="M17 17v15M17 17L8 4M17 17l14-3M17 17L9 27"/><circle cx="17" cy="17" r="2.5"/>'};
   const fleet=[['cc','Combined cycle'],['st','Steam'],['gt','Gas turbine'],['di','Diesel'],['so','Solar'],['hy','Hydro'],['wi','Wind']];
   ovr.innerHTML=`<div class="vk"><div class="vkl"><div class="kick fu">Your guides today</div>
   <img src="logo.png" alt="VisualK" class="fu" style="animation-delay:.3s;height:clamp(54px,7cqw,96px);margin:12px 0 4px;display:block">
   <div class="h1 fu" style="animation-delay:.7s;font-size:clamp(30px,3.6cqw,52px)">Specialized in power generation.</div>
   <div class="vkn fu" style="animation-delay:1.2s"><b><span data-vk="48">0</span>+</b><span>power generation plants<br>supported by our team</span></div>
   <div class="vko fu" style="animation-delay:3.4s"><span>Offices</span>${['Atlanta','Puerto Rico','Guatemala','El Salvador','Panama'].map(x=>`<b>${x}</b>`).join('')}</div>
   <div class="vko fu" style="animation-delay:3.65s;margin-top:8px"><span>Regions</span>${['USA','Caribbean','LATAM'].map(x=>`<b>${x}</b>`).join('')}</div>
   <p class="fu" style="animation-delay:3.9s;color:#A9A9AD;font-size:16px;margin:12px 0 0">Reliability and asset management consulting · visualk.com</p></div>
   <div class="vkr"><div class="vks fu" style="animation-delay:1.5s"><div><span>Event sponsor</span><b>Our Reliability Day events are sponsored by Octave</b></div><i><img src="logos/octave.png" alt="Octave" onerror="this.replaceWith(document.createTextNode('Octave'))"></i></div>
   <div class="vkc fu" style="animation-delay:1.8s"><span>Enterprise asset management</span><b>PowerGen Edition for Octave Attune EAM</b><p>An EAM edition built around generation assets, from the asset structure to the work process.</p></div>
   <div class="vkc fu" style="animation-delay:2.3s"><span>MRO control</span><b>Verusen</b><p>Materials and spare-parts intelligence, so the part is on the shelf when the work is ready.</p></div>
   <div class="vkf">${fleet.map((x,i)=>`<div class="fu" style="animation-delay:${2.8+i*.13}s"><svg viewBox="0 0 34 34">${ic[x[0]]}</svg>${x[1]}</div>`).join('')}</div>
   <div class="vkp fu" style="animation-delay:3.8s"><span>Also in our practice</span><div>${[['emaint','eMaint'],['verusen','Verusen'],['infor','Infor']].map(x=>`<i><img src="logos/${x[0]}.png" alt="${x[1]}" onerror="this.replaceWith(document.createTextNode('${x[1]}'))"></i>`).join('')}</div></div></div></div>`;
   later(1500,()=>{const e=ovr.querySelector('[data-vk]');if(e)count(e,0,48,1600,v=>v)});
   later(300,()=>sfx('whoosh'));later(1500,()=>sfx('tick'))},
 // the facilitator
 ()=>{base();amb({plant:.3,city:.25});lights(.95);svg.querySelector('#dawn').setAttribute('opacity',.85);setCam({x:2040,y:260,w:1520});camTo({x:2000,y:300,w:1480},12000);setHud(null);$h('cdim').classList.add('on');
   ovr.innerHTML=`<div class="bio"><div class="bph fu"><span>SS</span><img src="saul.jpg" alt="" onerror="this.remove()"></div>
   <div><div class="kick fu" style="animation-delay:.2s">Your facilitator</div><div class="h1 fu" style="animation-delay:.4s">Saul Soto</div>
   <div class="lead fu" style="animation-delay:.8s;margin:8px 0 0">Senior Consultant · VisualK</div>
   <div class="bfacts">${[['Focus','Reliability, asset management and EAM / CMMS consulting'],['Power generation','Combined cycle, diesel and renewable plants'],['Systems','Octave EAM · APM · ArcGIS · eMaint · Infor · AVEVA PI · Oracle · IBM Cognos · AI'],['Based in','Puerto Rico · works in English and Spanish']].map((x,i)=>`<div class="fu" style="animation-delay:${1.3+i*.4}s"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>
   <p class="fu" style="animation-delay:3.2s;color:#D9D9DB;font-size:17px;margin:18px 0 0">PGU201 · Risk-Driven Reliability for Power Generation: From Asset Risk to Schedule</p>
   <p class="fu" style="animation-delay:3.5s;color:#A9A9AD;font-size:16px;margin:6px 0 0">saul.soto@visualk.com</p></div></div>`;
   later(300,()=>sfx('whoosh'));later(600,()=>sfx('chime'))},
 // VII · your mission
 ()=>{base();amb({plant:.45,hum:.3,city:.2});chapter('VII','Your week');lights(.95);setCam({x:1950,y:200,w:1700});camTo({x:2000,y:300,w:1480},6000);svg.querySelector('#dawn').setAttribute('opacity',1);setHud({clock:'7:30 AM',temp:'−7°F',dem:[0,742],out:[0,750]});
   rings(true);later(2600,()=>{caption('Your mission','4 critical assets. 4 crews. 1 winter week.','Understanding risk is essential to delivery protection. Keep Bonneville above <b style="color:#F5F3EF">742 MW</b>.',0);sfx('fanfare')})}
];
function tripAsset(k){const m={A:'gt1rot',B:'bfprot'}[k];if(m){const e=svg.querySelector('#'+m);e.classList.add('off','alarm')}if(k==='C')svg.querySelector('#pl1').style.display='none';svg.querySelectorAll('#lines .pw').forEach((p,i)=>i%2&&p.classList.add('off'))}
function glow(k,c){const r=svg.querySelector('#rg-'+k);if(r){r.style.stroke=c;r.classList.add('on')}}
window.Cine={n:SC.length,
  _reset(){clearAll();base()},
  get _r(){return {root,ovr,setCam,camTo,lights,hud:setHud,chapter,caption,title,shake,sparks,tripAsset,glow,dawn:v=>svg.querySelector('#dawn').setAttribute('opacity',v),dim:v=>$h('cdim').classList.toggle('on',v)}},
  show(i){if(!built){build();snowLoop()}root.classList.remove('hide');clearAll();i=Math.max(0,Math.min(SC.length-1,i));root.querySelector('#chint').textContent=`${i+1} / ${SC.length} · press → or click to continue`;try{SC[i]()}catch(e){console.error(e)}},
  hide(){if(!built)return;clearAll();root.classList.add('hide')}
};
})();
/* ---------------- crew debrief + podium ---------------- */
(function(){
const C=window.Cine;
const CAM={A:{x:2030,y:380,w:920},B:{x:2440,y:430,w:820},C:{x:2230,y:250,w:960},D:{x:1880,y:420,w:860}};
const CTR={A:[2470,640],B:[2810,688],C:[2655,540],D:[2250,668]};
let tm=[];const later=(ms,f)=>tm.push(setTimeout(f,ms));
const sfx=n=>{try{window.__sfx&&window.__sfx[n]&&window.__sfx[n]()}catch(e){}};
const amb=l=>{try{window.__amb&&window.__amb(l)}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function prep(){C.show(0);tm.forEach(clearTimeout);tm=[];C._reset();C._r.root.querySelector('#chint').textContent='press → for the next crew'}
C.debrief=function(d){
  prep();const r=C._r;amb({plant:.4,hum:.15});
  r.setCam({x:1990,y:220,w:1600});r.camTo(CAM[d.crew],2600);r.lights(.95);r.hud(null);r.chapter('Crew '+esc(d.crew),esc(d.tag)+' · '+esc(d.name));r.caption();r.title();
  r.ovr.innerHTML=`<div class="dbh fu" style="--cc:${d.color}"><span>Crew ${esc(d.crew)} · ${esc(d.tag)}</span><b>How your crew played the week</b><i>${d.people.map(esc).join(' · ')||'Played by the facilitator'}</i></div>
   <div class="tl db">${d.beats.map((b,i)=>`<div class="st" id="db${i}"><div class="ok ${b[2]?'y':'n'}">${b[2]?'✓':'✗'}</div><div><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div></div>`).join('')}</div>`;
  sfx('whoosh');
  d.beats.forEach((b,i)=>later(2800+i*1300,()=>{const el=r.ovr.querySelector('#db'+i);if(el){el.classList.add('on',b[2]?'good':'bad')}sfx(b[2]?'tick':'low')}));
  const t0=2800+d.beats.length*1300+600;
  later(t0,()=>{
    if(d.trip){r.root.classList.add('flash');r.shake();r.sparks(CTR[d.crew][0],CTR[d.crew][1]);sfx('alarm');sfx('powerdown');amb({plant:.1,wind:.3,tension:.5,heart:1});r.tripAsset(d.crew);
      r.caption('The week','Forced outage.',`${esc(d.tag)} failed during the week: <b style="color:#F5F3EF">${d.lost.toLocaleString()} MWh lost · $${d.cost.toLocaleString()}</b> in replacement power.`,0)}
    else{r.glow(d.crew,d.color);sfx('stage');
      r.caption('The week','Delivery protected.',d.lost?`${esc(d.tag)} stayed online. Residual exposure: ${d.lost.toLocaleString()} MWh · $${d.cost.toLocaleString()}.`:`${esc(d.tag)} ran all week. Zero megawatts lost.`,0)}
  });
  later(t0+3600,()=>{r.ovr.insertAdjacentHTML('beforeend',`<div class="dbs fu" style="--cc:${d.color}"><span>Score</span><b data-n="${d.score}">0</b><i>#${d.rank} of ${d.total}</i></div>`);
    const el=r.ovr.querySelector('.dbs b');const s0=performance.now();const st=t=>{const k=Math.min(1,(t-s0)/1400);el.textContent=Math.round(d.score*(1-(1-k)**3));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st);
    sfx(d.rank===1?'fanfare':'tick');if(d.rank===1&&window.__confetti)later(900,()=>window.__confetti(180))});
};
C.podium=function(p){
  prep();const r=C._r;r.setCam({x:1950,y:200,w:1700});r.camTo({x:2000,y:260,w:1560},8000);r.lights(p.short?.5:.95);r.dawn(1);r.hud(null);r.dim(true);
  const top=p.rows.slice(0,3),ord=[top[1],top[0],top[2]].filter(Boolean),hgt={0:38,1:28,2:20};
  r.ovr.innerHTML=`<div class="pod"><div class="kick fu">The week is over</div><div class="h1 fu" style="animation-delay:.3s">${p.short?`Bonneville fell short: ${p.avail} MW against ${p.demand} MW.`:`Bonneville held the line: ${p.avail} MW against ${p.demand} MW.`}</div>
   <div class="podr">${ord.map(x=>{const i=p.rows.indexOf(x);return `<div class="pc" style="--cc:${x.color};--h:${hgt[i]}vh;animation-delay:${1.2+(2-i)*.6}s"><b>Crew ${esc(x.crew)}</b><span>${esc(x.tag)}</span><div class="pb"><em>#${i+1}</em><strong>${x.score}</strong></div></div>`}).join('')}</div>
   <p class="lead fu" style="animation-delay:3.4s">Replacement power bought across the plant: <b style="color:#F5F3EF">${p.lost.toLocaleString()} MWh · $${p.cost.toLocaleString()}</b>. Understanding risk is essential to delivery protection.</p></div>`;
  amb(p.short?{wind:.45,city:.15,tension:.2}:{city:.55,plant:.35,hum:.2});later(1200,()=>sfx('tick'));later(2400,()=>{if(p.short)sfx('somber');else{sfx('triumph');window.__confetti&&window.__confetti(220)}});
};
})();
