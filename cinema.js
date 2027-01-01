/* Bonneville Energy Center — cinematic opening. Exposes window.Cine {n, show(i), hide()} */
(function(){
const W=3600,H=1000,NS='http://www.w3.org/2000/svg';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let root,svg,snowC,hud,cap,ttl,ovr,built=false,cam={x:0,y:280,w:1300},timers=[],raf=0,camAnim=0,people=[],peopleRaf=0;
// a screen that joins or reloads in the middle of a scene: the steps wait in Q, those already past run at once and in order (catchUp), the rest get their timers.
// skew: where the scene already is; cur: the time of the step being run; lag: how old that step is
let Q=null,qn=0,skew=0,cur=0;const lag=()=>Q?Math.max(0,skew-cur):0;
function catchUp(){for(let g=0;g<5000&&Q;g++){Q.sort((a,b)=>a.L-b.L||a.n-b.n);if(!Q.length||Q[0].L>skew)break;const e=Q.shift();cur=e.L;try{e.fn()}catch(x){console.error(x)}}
  const R=Q||[];Q=null;cur=0;R.forEach(e=>later(e.L-skew,e.fn))}
const sfx=n=>{if(lag()>500)return;try{window.__sfx&&window.__sfx[n]&&window.__sfx[n]()}catch(e){}};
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
#cine .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.75));}
#chud .gone{display:none!important}#chud.only div:nth-child(2),#chud.only div:nth-child(3){display:none}
#cine.flash .vig{background:radial-gradient(ellipse at center,rgba(24,8,12,.2) 40%,rgba(96,14,18,.42))} /* still: a pulsing red frame looked like a faulty TV */
#snow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#cine.touring #snow{opacity:0}#cine.touring #cw{visibility:hidden!important;transition:filter 1.2s,visibility 0s .8s}#snow{transition:opacity .7s}
#tour{position:absolute;inset:0;opacity:0;transition:opacity .7s;pointer-events:none;background:#05070d}#tour.on{opacity:1}#tour video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#tour.st video{display:none}#tour img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s;transform-origin:var(--o,50% 50%)}#tour img.cur{opacity:1}#tour img.go{animation:tpush var(--d,3s) linear both}@keyframes tpush{to{transform:scale(var(--z,1.15))}}#tour i{position:absolute;inset:0;background:radial-gradient(ellipse 62% 58% at 8% 92%,rgba(3,5,10,.86) 30%,transparent),linear-gradient(transparent 58%,rgba(3,5,10,.6) 90%)}#tour span{position:absolute;right:3cqw;bottom:calc(7cqh + 10px*var(--q,1));font:500 clamp(10px*var(--q,1),.75cqw,13px*var(--q,1)) Poppins,sans-serif;color:rgba(245,243,239,.72);text-shadow:0 1px 6px #000}
#cine .bars{position:absolute;left:0;right:0;height:7cqh;background:#000;z-index:3;transition:height 1s}
#cine .bars.t{top:0}#cine .bars.b{bottom:0}
#chud{position:absolute;top:9cqh;right:3cqw;z-index:4;display:grid;gap:calc(6px*var(--q,1));text-align:right;opacity:0;transition:opacity .8s}
#chud.on{opacity:1}
#chud div{font-size:calc(12px*var(--q,1));color:#A9A9AD;letter-spacing:.02em}
#chud b{display:block;font:700 calc(34px*var(--q,1)) Lora,serif;color:#F5F3EF;line-height:1}
#chud b.red{color:#FF5A4F}
#ccap{position:absolute;left:5cqw;bottom:11cqh;z-index:4;max-width:62cqw}
#ccap .k{font:600 calc(15px*var(--q,1)) Poppins;color:#E2574F;margin-bottom:calc(8px*var(--q,1));opacity:0;transform:translateY(calc(10px*var(--q,1)));transition:all .6s}
#ccap .l{font:700 clamp(30px*var(--q,1),3.6cqw,56px*var(--q,1))/1.08 Lora,serif;color:#F5F3EF;text-shadow:0 calc(4px*var(--q,1)) calc(30px*var(--q,1)) rgba(0,0,0,.8);min-height:1em}
#ccap .s{font-size:clamp(16px*var(--q,1),1.4cqw,21px*var(--q,1));color:#D9D9DB;margin-top:calc(10px*var(--q,1));opacity:0;transition:opacity .8s;text-shadow:0 calc(2px*var(--q,1)) calc(12px*var(--q,1)) #000;max-width:calc(900px*var(--q,1))}
#ccap.on .k,#ccap.on .s{opacity:1;transform:none}
#cttl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:4;pointer-events:none;text-align:center;padding:0 4cqw}
#cttl .t{font:700 clamp(54px*var(--q,1),8cqw,132px*var(--q,1))/1 Lora,serif;color:#F5F3EF;letter-spacing:-.01em;text-shadow:0 calc(8px*var(--q,1)) calc(60px*var(--q,1)) rgba(0,0,0,.9);opacity:0;transform:scale(1.08);transition:all 1.6s cubic-bezier(.2,.7,.2,1)}
#cttl .u{font:600 clamp(14px*var(--q,1),1.2cqw,18px*var(--q,1)) Poppins;color:#E2574F;margin-bottom:calc(14px*var(--q,1));opacity:0;transition:opacity 1s .4s}
#cttl .f{display:flex;gap:calc(12px*var(--q,1));margin-top:calc(26px*var(--q,1));flex-wrap:wrap;justify-content:center}
#cttl .f div{background:rgba(20,20,22,.78);border:calc(1px*var(--q,1)) solid #3A3A3E;border-radius:calc(12px*var(--q,1));padding:calc(12px*var(--q,1)) calc(18px*var(--q,1));opacity:0;transform:translateY(calc(16px*var(--q,1)));transition:all .8s}
#cttl .f b{display:block;font:700 calc(30px*var(--q,1)) Lora,serif;color:#F5F3EF}#cttl .f span{font-size:calc(13px*var(--q,1));color:#A9A9AD}
#cttl.low{justify-content:flex-end;padding-bottom:13cqh}#cttl.low .t{font-size:clamp(34px*var(--q,1),5cqw,96px*var(--q,1))}#cttl.low .t br{display:none}#cttl.low .f{margin-top:calc(16px*var(--q,1))}
#cttl.on .t{opacity:1;transform:none}#cttl.on .u{opacity:1}#cttl.on .f div{opacity:1;transform:none}
#covr{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;padding:10cqh 5cqw;pointer-events:none}
#chint{position:absolute;bottom:2.2cqh;left:0;right:0;text-align:center;font-size:calc(12px*var(--q,1));color:#6f7073;z-index:5}
.win{fill:#15171c;transition:fill .6s}.win.lit{fill:#FFC86B}
.blink{fill:#ff3b30;animation:cbl 1.6s infinite}@keyframes cbl{50%{opacity:.35}}@keyframes brth{50%{opacity:.62}}
.cplume circle{opacity:0;animation:cpl 6.6s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes cpl{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:.55}100%{opacity:0;transform:translate(90px,-260px) scale(2.6)}}
.spinr{animation:spin .55s linear infinite}.rot.off .spinr{animation:spin 6s cubic-bezier(.1,.6,.3,1) 1 forwards}
.rot.alarm circle:first-child{stroke:#ff3b30;stroke-width:4;animation:brth 2.4s ease-in-out infinite}
.pw{fill:none;stroke:#FFD27A;stroke-width:2.2;stroke-dasharray:6 40;animation:pwf 1.1s linear infinite;filter:drop-shadow(0 0 4px #FFD27A)}
.pw.off{animation:none;opacity:.12}
#cine.k4 .pw{filter:none;animation-timing-function:steps(9)}#cine.k4 .pipe{animation-timing-function:steps(7)}#cine.k4 .cplume{display:none}#cine.k4 #filmw .fw{filter:none}
#cw.drift{animation:drf var(--dd,9s) ease-in-out both}@keyframes drf{from{transform:var(--d0,none)}to{transform:var(--d1,none)}}
@keyframes pwf{to{stroke-dashoffset:-46}}
.cw0{fill:none;stroke:#3a3f48;stroke-width:1.6}
.pipe{fill:none;stroke-width:6;stroke-dasharray:14 12;animation:pwf .9s linear infinite}
.callout{opacity:0;transition:opacity .6s}.callout.on{opacity:1}
.ring{fill:none;stroke-width:6;opacity:0;transition:opacity .8s}.ring.on{opacity:1;animation:brth 3s ease-in-out infinite}
#cine .dim{position:absolute;inset:0;background:rgba(8,8,10,.7);opacity:0;transition:opacity 1s;z-index:3}
#cine .dim.on{opacity:1}

#cchap{position:absolute;top:calc(7cqh + calc(22px*var(--q,1)));left:5cqw;z-index:5;font:700 clamp(22px*var(--q,1),2cqw,30px*var(--q,1)) Lora,serif;color:#F5F3EF;opacity:0}
#cchap span{display:block;font:600 calc(13px*var(--q,1)) Poppins;color:#E2574F;letter-spacing:.12em;text-transform:uppercase;margin-bottom:calc(4px*var(--q,1))}
#cchap.on{animation:chap 4.5s forwards}
@keyframes chap{0%{opacity:0;transform:translateX(calc(-20px*var(--q,1)))}12%,75%{opacity:1;transform:none}100%{opacity:0}}
#cw.shake{animation:shk .9s}
@keyframes shk{10%,50%,90%{transform:translate(calc(-8px*var(--q,1)),calc(4px*var(--q,1)))}30%,70%{transform:translate(calc(8px*var(--q,1)),calc(-5px*var(--q,1)))}100%{transform:none}}
.spk{animation:spk 1.4s ease-out forwards;transform-box:fill-box}
@keyframes spk{to{transform:translate(var(--dx),var(--dy));opacity:0}}
#cine.rewind #cw{filter:hue-rotate(160deg) contrast(1.3) saturate(.6)}
#cine .scan{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 calc(2px*var(--q,1)),transparent calc(2px*var(--q,1)) calc(5px*var(--q,1)));transition:opacity .3s}
#cine.rewind .scan,#cine.warp .scan{opacity:1}
.ann{position:absolute;left:5cqw;top:22cqh;display:flex;gap:.5cqw;flex-wrap:wrap}.ann span{font:600 1.05cqw Poppins,sans-serif;letter-spacing:.08em;padding:.5cqw .9cqw;border:calc(1px*var(--q,1)) solid #3A3A3E;background:rgba(20,20,22,.88);color:#8A8A8D;border-radius:.3cqw}
.ann span:first-child{background:none;border-color:transparent;color:#F5F3EF}.ann .am{color:#141414;background:#E3B23C;border-color:#E3B23C;animation:brth 2.4s ease-in-out infinite}.ann .rd{color:#fff;background:#C8322C;border-color:#C8322C;box-shadow:0 0 2cqw #C8322C;animation:brth 2.4s ease-in-out infinite}
.mrg{position:absolute;left:5cqw;top:17cqh;text-align:left}.mrg small{display:block;font:600 1.3cqw Poppins,sans-serif;color:#F5F3EF}.mrg b{display:block;font:700 clamp(60px*var(--q,1),8.6cqw,150px*var(--q,1))/1.02 Lora,serif;color:#FF5A4F;text-shadow:0 .3cqw 2.4cqw rgba(0,0,0,.75);animation:slam .5s cubic-bezier(.2,1.3,.4,1) both}
.mrg b{transform-origin:0 50%;transition:scale 1.1s ease-out}.mrg{transition:opacity .5s}.mrg.away{opacity:0}.mrg.big b{scale:1.22}.mrg .mb{position:relative;width:34cqw;height:1.1cqw;margin:.8cqw 0 .6cqw;border-radius:.3cqw;background:#FF5A4F;overflow:hidden}.mrg .mb i{position:absolute;inset:0 1.07% 0 0;background:#DCE3EA;transform-origin:0 0;animation:mbg 1.2s ease-out both}@keyframes mbg{from{transform:scaleX(.573)}}.mrg span{font:500 1.15cqw Poppins,sans-serif;color:#F5F3EF;text-shadow:0 calc(1px*var(--q,1)) calc(8px*var(--q,1)) #000}
.slam.fm{inset:auto auto 11cqh 5cqw;display:block;text-align:left}.slam.fm b{font-size:clamp(34px*var(--q,1),5.2cqw,92px*var(--q,1))}.slam.fm span{margin-left:0}
.slam{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none}.slam b{display:block;font:700 12cqw/1 Lora,serif;color:#fff;letter-spacing:.04em;text-shadow:0 0 1.6cqw #C8322C,0 .35cqw 0 #7d0d11;animation:slam .5s cubic-bezier(.2,1.4,.4,1) both}
.slam span{display:block;font:600 1.7cqw Poppins,sans-serif;letter-spacing:.45em;color:#FFB4AE;margin-top:1.2cqw;animation:fu .6s .55s both}
@keyframes slam{from{transform:scale(2.2);opacity:0}to{transform:none;opacity:1}}
.cp8{position:absolute;top:64cqh;left:5cqw;width:54cqw}.cp8 .r{display:flex;justify-content:space-between;align-items:flex-end}.cp8 b{display:block;font:700 calc(46px*var(--q,1))/1.05 Lora,serif;color:#F5F3EF;opacity:0;transition:opacity .5s}.cp8 small{display:block;font:500 calc(15px*var(--q,1)) Poppins,sans-serif;color:#C9C9CD}
.cp8 .bx{height:calc(14px*var(--q,1));margin:calc(12px*var(--q,1)) 0;border-radius:calc(4px*var(--q,1));background:rgba(20,20,24,.7);overflow:hidden;position:relative}.cp8 .bx i{position:absolute;inset:0 1.07% 0 0;background:#C9D3DC;transform:scaleX(0);transform-origin:0 0;transition:transform 2.2s cubic-bezier(.2,.7,.2,1)}.cp8 .bx em{position:absolute;right:0;top:0;bottom:0;width:1.07%;background:#FF5A4F;opacity:0;transition:opacity .4s}
.cp8 .m{position:absolute;left:calc(100% + 5cqw);top:-1cqh;white-space:nowrap;color:#FF5A4F}.cp8 .m b{font-size:calc(84px*var(--q,1));color:#FF5A4F}.cp8 .on{opacity:1!important}.cp8 .bx.go i{transform:none}
.imp{position:absolute;top:13cqh;left:5cqw;right:5cqw;display:flex;gap:2.6cqw}.imp div{animation:slam .45s cubic-bezier(.2,1.3,.4,1) both}.imp small{display:block;font:600 1.15cqw Poppins,sans-serif;color:#E2574F}
.imp b{display:block;font:700 clamp(40px*var(--q,1),5.6cqw,96px*var(--q,1))/1.05 Lora,serif;color:#F5F3EF;text-shadow:0 0 1.2cqw rgba(200,50,44,.6)}.imp span{font:400 1.15cqw Poppins,sans-serif;color:#A9A9AD}
.tt{position:absolute;inset:0;overflow:hidden;background:rgba(4,6,14,.6)}
.ttr{position:absolute;left:50%;top:50%;width:118cqw;height:118cqw;margin:-59cqw;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(150,200,255,0) 0 4deg,rgba(160,210,255,.24) 4deg 5deg,rgba(255,255,255,0) 5deg 11deg,rgba(255,120,110,.18) 11deg 12deg);will-change:transform;animation:ttspin 1.6s linear infinite reverse}
.tt.lite .ttr{animation-duration:3.2s}
.ttm{position:absolute;inset:0;background:radial-gradient(circle,rgba(4,6,14,.95) 0,rgba(4,6,14,.55) 22%,rgba(4,6,14,0) 46%)}
@keyframes ttspin{to{transform:rotate(360deg)}}
.ttg i{position:absolute;left:50%;top:50%;width:44cqw;height:44cqw;margin:-22cqw;border:.3cqw solid rgba(170,215,255,.7);border-radius:50%;opacity:0;will-change:transform,opacity;animation:ttring 1.2s linear infinite}
@keyframes ttring{from{transform:scale(2.6);opacity:0}25%{opacity:.9}to{transform:scale(.05);opacity:0}}
.ttv span{position:absolute;left:0;white-space:nowrap;font:700 2.6cqw Poppins,sans-serif;letter-spacing:.12em;color:rgba(255,255,255,.85);text-shadow:-.3cqw 0 #ff4d4d,.3cqw 0 #4dd8ff;opacity:0;will-change:transform,opacity;animation:ttword .9s linear both}
@keyframes ttword{from{transform:translateX(-40cqw) skewX(-20deg);opacity:0}15%{opacity:.95}to{transform:translateX(120cqw) skewX(-20deg);opacity:0}}
.ttc{position:absolute;left:50%;top:50%;width:46cqw;height:46cqw;margin:-23cqw;opacity:.16}.ttc .hh{animation:ttspin 1.2s linear infinite reverse}.ttc .mh{animation:ttspin .25s linear infinite reverse}
.ttd{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font:700 15cqw/1 Lora,serif;color:#fff;letter-spacing:.04em;text-shadow:-.5cqw 0 #ff3b3b,.5cqw 0 #3bd8ff}
.ttd.f{animation:ttflip .09s ease-out}@keyframes ttflip{from{transform:translateY(-62%) scaleY(.6) skewX(-10deg);opacity:.6}to{transform:translateY(-50%);opacity:1}}
.ttl{position:absolute;top:13cqh;left:5cqw;font:700 clamp(22px*var(--q,1),2.2cqw,38px*var(--q,1)) Poppins,sans-serif;color:#F5F3EF;letter-spacing:.3em;animation:brth 2s ease-in-out infinite}
.wht{position:absolute;inset:0;background:#fff;z-index:3;animation:wht 1s ease-out forwards;pointer-events:none}@keyframes wht{from{opacity:.45}to{opacity:0}}
.arr{position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:radial-gradient(circle,rgba(10,16,28,.35),rgba(5,8,14,.9));animation:arrout .5s 2.2s forwards}
@keyframes arrout{to{opacity:0}}
.arr small{font:600 1.5cqw Poppins,sans-serif;letter-spacing:.7em;color:#E2574F;animation:fu .7s .3s both}
.arr b{position:relative;display:block;font:700 11cqw/1.05 Lora,serif;color:#fff;text-shadow:0 0 1.6cqw rgba(140,200,255,.7);animation:arrin 1.6s cubic-bezier(.2,.8,.2,1) both}
@keyframes arrin{from{letter-spacing:.5em;opacity:0;transform:scale(1.12)}to{letter-spacing:.06em;opacity:1;transform:none}}
.arr i{position:absolute;top:30%;bottom:30%;left:-30%;width:22%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent);transform:skewX(-20deg);animation:arrsw 1.3s .7s ease-in-out forwards}
@keyframes arrsw{to{left:120%}}
.arr span{font:400 1.7cqw Poppins,sans-serif;color:#D9D9DB;margin-top:1.4cqw;animation:fu .7s 1.1s both}
.rwl{position:absolute;top:18cqh;left:5cqw;font:700 clamp(30px*var(--q,1),3cqw,48px*var(--q,1)) Poppins;color:#F5F3EF;letter-spacing:.06em;animation:brth 2s ease-in-out infinite}
.grain{position:absolute;inset:0;z-index:6;pointer-events:none;opacity:.06;background-image:url(grain.png)}
.trend{position:absolute;right:4cqw;top:14cqh;width:min(46cqw,calc(700px*var(--q,1)));background:rgba(14,14,16,.88);border:calc(1px*var(--q,1)) solid #3A3A3E;border-radius:calc(14px*var(--q,1));padding:calc(18px*var(--q,1))}
.board{position:absolute;right:4cqw;top:14cqh;width:min(40cqw,calc(560px*var(--q,1)));background:rgba(14,14,16,.9);border:calc(1px*var(--q,1)) solid #3A3A3E;border-radius:calc(14px*var(--q,1));padding:calc(18px*var(--q,1)) calc(20px*var(--q,1))}
.board h4{margin:0 0 calc(10px*var(--q,1));font:600 calc(14px*var(--q,1)) Poppins;color:#A9A9AD}
.jr{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) calc(48px*var(--q,1));gap:calc(10px*var(--q,1));align-items:center;margin-top:calc(8px*var(--q,1));font-size:calc(14px*var(--q,1));color:#F5F3EF}
.jr em{display:block;font-style:normal;color:#FF7A72;font-size:calc(12px*var(--q,1))}.jr b{text-align:right}
.board .bar{height:calc(9px*var(--q,1));background:#2E2E31;border-radius:calc(5px*var(--q,1));overflow:hidden}.board .bar i{display:block;height:100%;width:0;transition:width 1.2s cubic-bezier(.2,.7,.2,1)}
.tl{position:absolute;left:3cqw;right:3cqw;bottom:30cqh;display:flex;align-items:stretch;gap:calc(6px*var(--q,1))}
.tl .st{flex:1;display:flex;gap:calc(10px*var(--q,1));align-items:flex-start;background:rgba(14,14,16,.9);border:calc(1px*var(--q,1)) solid #3A3A3E;border-radius:calc(12px*var(--q,1));padding:calc(12px*var(--q,1));opacity:.28;transition:all .6s}
.tl .st.on{opacity:1;border-color:#5E9E78;box-shadow:0 0 calc(30px*var(--q,1)) rgba(94,158,120,.35);transform:translateY(calc(-6px*var(--q,1)))}
.tl b{display:block;color:#F5F3EF;font-size:calc(14px*var(--q,1))}.tl span{font-size:calc(13px*var(--q,1));color:#D9D9DB}
.tl .ar{align-self:center;color:#6f7073;font-style:normal}
.ba{display:grid;gap:calc(14px*var(--q,1));margin-top:calc(26px*var(--q,1))}
.ba>div{display:grid;grid-template-columns:minmax(0,calc(260px*var(--q,1))) minmax(0,1fr);gap:calc(4px*var(--q,1)) calc(18px*var(--q,1));align-items:center}
.ba>div>span{grid-row:span 2;color:#F5F3EF;font-size:calc(17px*var(--q,1))}
.bb{display:flex;align-items:center;gap:calc(10px*var(--q,1))}
.bb i{display:block;height:calc(16px*var(--q,1));border-radius:calc(4px*var(--q,1));transition:width 1.4s cubic-bezier(.2,.7,.2,1)}
.bb .b0{background:#5a5d64}.bb .b1{background:#5E9E78;width:0}
.bb em{font:700 calc(20px*var(--q,1)) Lora,serif;color:#F5F3EF;font-style:normal}
.callout.on .blink{fill:none}
@media(max-width:900px){.tl{flex-wrap:wrap}.tl .ar{display:none}}

.dbh{position:absolute;top:calc(7cqh + calc(90px*var(--q,1)));left:5cqw;z-index:5}
.dbh span{font:700 calc(15px*var(--q,1)) Poppins;color:var(--cc)}.dbh b{display:block;font:700 clamp(30px*var(--q,1),3cqw,46px*var(--q,1)) Lora,serif;color:#F5F3EF}.dbh i{font-style:normal;color:#A9A9AD;font-size:calc(14px*var(--q,1))}
.tl.db{bottom:30cqh}
.tl.db .st{align-items:center}
.tl .ok{width:calc(34px*var(--q,1));height:calc(34px*var(--q,1));flex:none;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;background:#3A3A3E}
.tl .st.on .ok.y{background:#5E9E78}.tl .st.on .ok.n{background:#C8322C}
.tl .st.bad{border-color:#C8322C;box-shadow:0 0 calc(30px*var(--q,1)) rgba(200,50,44,.35)}
.dbs{position:absolute;top:calc(7cqh + calc(80px*var(--q,1)));right:5cqw;z-index:5;text-align:right;background:rgba(14,14,16,.9);border:calc(2px*var(--q,1)) solid var(--cc);border-radius:calc(16px*var(--q,1));padding:calc(16px*var(--q,1)) calc(26px*var(--q,1))}
.dbs span{color:#A9A9AD;font-size:calc(14px*var(--q,1))}.dbs b{display:block;font:700 clamp(60px*var(--q,1),6cqw,96px*var(--q,1))/1 Lora,serif;color:#F5F3EF}.dbs i{font:700 calc(22px*var(--q,1)) Poppins;color:var(--cc);font-style:normal}
.pod{width:100%;max-width:calc(1100px*var(--q,1));text-align:center}
.pod .h1{font-size:clamp(30px*var(--q,1),3.4cqw,50px*var(--q,1))}
.podr{display:flex;justify-content:center;align-items:flex-end;gap:calc(18px*var(--q,1));margin-top:calc(24px*var(--q,1));height:50cqh}
.pc{flex:0 1 calc(240px*var(--q,1));display:flex;flex-direction:column;justify-content:flex-end;opacity:0;animation:fu .9s forwards}
.pc b{font:700 calc(26px*var(--q,1)) Lora,serif;color:var(--cc)}.pc span{color:#D9D9DB;font-size:calc(14px*var(--q,1));margin-bottom:calc(8px*var(--q,1))}
.pb{height:var(--h);background:linear-gradient(180deg,var(--cc),rgba(0,0,0,.2));border-radius:calc(12px*var(--q,1)) calc(12px*var(--q,1)) 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#111}
.pb em{font:700 calc(22px*var(--q,1)) Poppins;font-style:normal}.pb strong{font:700 calc(54px*var(--q,1)) Lora,serif}
#cine .h1{font-size:clamp(40px*var(--q,1),5.4cqw,76px*var(--q,1))}#cine .lead{font-size:clamp(18px*var(--q,1),1.7cqw,24px*var(--q,1))}
.bio{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5cqw;align-items:center;width:100%;max-width:calc(1150px*var(--q,1));text-align:left}
.bph{position:relative;width:clamp(180px*var(--q,1),24cqw,330px*var(--q,1));aspect-ratio:1;border-radius:50%;background:#242426;border:calc(5px*var(--q,1)) solid #C8322C;display:grid;place-items:center;overflow:hidden;box-shadow:0 0 calc(70px*var(--q,1)) rgba(200,50,44,.35)}
.bph span{font:700 clamp(60px*var(--q,1),9cqw,120px*var(--q,1)) Lora,serif;color:#F5F3EF}.bph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bfacts{display:grid;gap:calc(8px*var(--q,1));margin-top:calc(20px*var(--q,1))}
.bfacts div{display:grid;grid-template-columns:calc(120px*var(--q,1)) minmax(0,1fr);gap:calc(14px*var(--q,1));background:rgba(20,20,22,.8);border:calc(1px*var(--q,1)) solid #3A3A3E;border-radius:calc(10px*var(--q,1));padding:calc(10px*var(--q,1)) calc(14px*var(--q,1))}
.bfacts span{color:#E2574F;font:600 calc(14px*var(--q,1)) Poppins}.bfacts b{color:#F5F3EF;font:500 calc(17px*var(--q,1)) Poppins}
@font-face{font-family:'Barlow Condensed';font-weight:600;font-style:normal;font-display:swap;src:url(fonts/barlow-condensed-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:'Barlow Condensed';font-weight:700;font-style:normal;font-display:swap;src:url(fonts/barlow-condensed-latin-700-normal.woff2) format('woff2')}
@font-face{font-family:'Barlow Condensed';font-weight:800;font-style:normal;font-display:swap;src:url(fonts/barlow-condensed-latin-800-normal.woff2) format('woff2')}
@font-face{font-family:'Barlow Condensed';font-weight:700;font-style:italic;font-display:swap;src:url(fonts/barlow-condensed-latin-700-italic.woff2) format('woff2')}
@font-face{font-family:Barlow;font-weight:400;font-style:normal;font-display:swap;src:url(fonts/barlow-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:Barlow;font-weight:500;font-style:normal;font-display:swap;src:url(fonts/barlow-latin-500-normal.woff2) format('woff2')}
@font-face{font-family:Barlow;font-weight:600;font-style:normal;font-display:swap;src:url(fonts/barlow-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:Barlow;font-weight:500;font-style:italic;font-display:swap;src:url(fonts/barlow-latin-500-italic.woff2) format('woff2')}
#cine.paused *,#cine.paused *::before,#cine.paused *::after{animation-play-state:paused!important}
#cine.paused::after{content:"❚❚  Paused";position:absolute;left:50%;top:calc(18px*var(--q,1));transform:translateX(-50%);z-index:60;background:rgba(20,20,22,.9);border:calc(1.5px*var(--q,1)) solid #C8322C;color:#F5F3EF;font:600 calc(14px*var(--q,1)) Poppins,sans-serif;padding:calc(5px*var(--q,1)) calc(16px*var(--q,1));border-radius:calc(20px*var(--q,1))}
.neo{position:absolute;inset:0;overflow:hidden;pointer-events:none;text-align:left;color:#eef3f7;background:radial-gradient(140% 90% at 50% 118%,#163450 0%,#0a1722 62%);font-family:Barlow,'Segoe UI',sans-serif;animation:neoin .8s ease both}
@keyframes neoin{from{opacity:0}to{opacity:1}}
.neoi{position:absolute;left:50%;top:50%;width:1920px;height:1080px;margin:-540px 0 0 -960px;transform-origin:50% 50%}
.neoi::before{content:"";position:absolute;inset:-400px;opacity:.4;background-image:linear-gradient(rgba(150,185,215,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(150,185,215,.13) 1px,transparent 1px);background-size:80px 80px}
.neo::after{content:"";position:absolute;left:0;right:0;bottom:0;height:.45cqw;background:#e5262e;box-shadow:0 0 24px #e5262e}
.neo .C,.neo h1,.neo h2{font-family:'Barlow Condensed','Arial Narrow',sans-serif}
.nkb{position:absolute;left:96px;top:66px;display:inline-flex;gap:16px;align-items:center;padding:9px 26px;border:2px solid #62d6ff;color:#62d6ff;font:700 30px 'Barlow Condensed','Arial Narrow',sans-serif;letter-spacing:2px;border-radius:999px;box-shadow:0 0 18px rgba(98,214,255,.55),inset 0 0 12px rgba(98,214,255,.2);text-shadow:0 0 12px rgba(98,214,255,.7)}
.nkb span{color:#93a8bb;font-weight:600;letter-spacing:.5px;text-shadow:none}
.nev{position:absolute;right:96px;top:62px;text-align:right;font:700 30px 'Barlow Condensed','Arial Narrow',sans-serif;color:#f3a817;letter-spacing:1px;line-height:1.1;text-shadow:0 0 16px rgba(243,168,23,.5)}.nev small{display:block;font:500 22px Barlow,sans-serif;color:#93a8bb;letter-spacing:0;text-shadow:none}
.nch{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.nch>span{font:700 28px 'Barlow Condensed','Arial Narrow',sans-serif;color:#93a8bb;margin-right:8px}
.nch b{font:700 28px 'Barlow Condensed','Arial Narrow',sans-serif;color:#eef3f7;padding:7px 20px;border:1.5px solid rgba(150,185,215,.3);border-radius:999px;background:rgba(255,255,255,.04)}
.nch.cy b{border-color:#62d6ff;color:#dff6ff;box-shadow:0 0 10px rgba(98,214,255,.35)}
.ncd{border:1.5px solid rgba(98,214,255,.3);border-radius:18px;background:rgba(18,36,52,.72);padding:28px 30px;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:inset 0 0 30px rgba(98,214,255,.05)}
.ncd h2{margin:0;font-weight:800;font-size:112px;line-height:.9;color:#fff;text-shadow:0 0 22px rgba(98,214,255,.55)}
.ncd b{display:block;font:700 30px/1.1 'Barlow Condensed','Arial Narrow',sans-serif;color:#b8cbdb;margin-top:10px}.ncd p{margin:6px 0 0;font-size:22px;line-height:1.25;color:#93a8bb}
.ncd.rd{border-color:#e5262e;background:rgba(40,16,24,.75);box-shadow:0 0 34px rgba(229,38,46,.55),inset 0 0 30px rgba(229,38,46,.12)}.ncd.rd h2{text-shadow:0 0 22px rgba(229,38,46,.8)}
.nas{position:absolute;left:96px;right:96px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;text-align:center}
.nas .rg{position:relative;width:150px;height:150px;margin:0 auto 12px;border-radius:50%;border:3px solid var(--k);box-shadow:0 0 26px var(--k),inset 0 0 22px color-mix(in srgb,var(--k) 35%,transparent);background:rgba(10,23,34,.7);display:grid;place-items:center;animation:npulse 3.2s ease-in-out infinite}
.nas .rg::after{content:"";position:absolute;inset:-12px;border-radius:50%;border:2px dashed var(--k);opacity:.45;animation:nspin 18s linear infinite}
.nas svg{width:92px;height:92px;fill:none;stroke:var(--k);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 6px var(--k))}
.nas b{display:block;font:700 28px/1.05 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff}.nas span{display:block;font:600 19px/1.2 'Barlow Condensed','Arial Narrow',sans-serif;color:var(--k);margin-top:4px}
@keyframes npulse{50%{box-shadow:0 0 44px var(--k),inset 0 0 30px color-mix(in srgb,var(--k) 50%,transparent)}}@keyframes nspin{to{transform:rotate(360deg)}}
.nas .spin{transform-origin:var(--o);animation:nspin 5s linear infinite}
.ntk{position:absolute;left:96px;right:96px;display:grid;grid-template-columns:1.55fr 1fr auto;gap:18px;align-items:stretch}
.ntk>div{border:1.5px solid rgba(150,185,215,.25);border-radius:18px;background:rgba(18,36,52,.72);padding:16px 22px;display:flex;gap:22px;align-items:center}
.ntk .oc{border-color:#62d6ff;box-shadow:0 0 26px rgba(98,214,255,.4)}
.ntk i{position:relative;flex:none;display:block;background:#fff;border-radius:12px;overflow:hidden;font:700 24px Barlow,sans-serif;font-style:normal;color:#13283b;text-align:center}
.ntk i img{position:absolute;inset:10px 16px;width:calc(100% - 32px);height:calc(100% - 20px);object-fit:contain}
.ntk small{display:block;font:700 22px 'Barlow Condensed','Arial Narrow',sans-serif;color:#62d6ff;letter-spacing:1px}.ntk b{display:block;font:700 34px/1.05 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff}.ntk p{margin:4px 0 0;font-size:19px;line-height:1.25;color:#93a8bb}
.ntk .mn{flex-direction:column;gap:8px;justify-content:center;padding:12px 16px;opacity:.85}
.neq{position:absolute;left:96px;right:96px;top:250px;display:grid;grid-template-columns:1fr 70px 1fr 70px 1fr;align-items:stretch}
.neq .op{display:grid;place-items:center;font:800 96px 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff;text-shadow:0 0 20px #62d6ff}
.nmc{border:2px solid var(--k);border-radius:20px;background:rgba(18,36,52,.78);padding:26px 30px 28px;box-shadow:0 0 30px color-mix(in srgb,var(--k) 45%,transparent),inset 0 0 30px color-mix(in srgb,var(--k) 10%,transparent)}
.nmc small{font:700 26px 'Barlow Condensed','Arial Narrow',sans-serif;color:var(--k);letter-spacing:1.5px}.nmc h2{margin:2px 0 0;font-weight:800;font-size:108px;line-height:.95;color:#fff;text-shadow:0 0 22px var(--k)}
.nmc em{display:block;font:500 italic 28px/1.25 Barlow,sans-serif;color:#eef3f7;margin:14px 0 16px;min-height:70px}
.nmc p{margin:0;padding-top:14px;border-top:1.5px solid rgba(150,185,215,.22);font:700 28px/1.15 'Barlow Condensed','Arial Narrow',sans-serif;color:#b8cbdb}.nmc p b{color:var(--k)}
.nrs{position:absolute;left:96px;right:96px;top:742px;display:grid;grid-template-columns:90px 1fr;align-items:center}
.nrs>i{font:800 110px 'Barlow Condensed','Arial Narrow',sans-serif;font-style:normal;color:#fff;text-shadow:0 0 20px #e5262e}
.nrs>div{border:2.5px solid #e5262e;border-radius:20px;background:rgba(40,16,24,.8);padding:22px 36px;box-shadow:0 0 44px rgba(229,38,46,.6),inset 0 0 30px rgba(229,38,46,.14)}
.nrs h1{margin:0;font-weight:800;font-size:96px;line-height:1;color:#fff;text-shadow:0 0 24px rgba(229,38,46,.85)}.nrs p{margin:6px 0 0;font:500 30px Barlow,sans-serif;color:#eef3f7}
.nkey{position:absolute;left:96px;right:96px;top:968px;text-align:center;font:700 italic 40px 'Barlow Condensed','Arial Narrow',sans-serif;color:#f3a817;text-shadow:0 0 16px rgba(243,168,23,.5)}
.dv{position:absolute;border:4px solid #62d6ff;background:#05090d;box-shadow:0 0 34px rgba(98,214,255,.5);overflow:hidden}
.dv.ph{border-radius:34px;padding:14px 8px}.dv.tb{border-radius:26px;padding:14px}.dv.lp{border-radius:16px 16px 0 0;padding:10px}
.lpb{position:absolute;height:18px;border-radius:0 0 18px 18px;background:#62d6ff;box-shadow:0 0 26px rgba(98,214,255,.6)}
.ds{position:relative;width:100%;height:100%;border-radius:inherit;background:#141414;overflow:hidden;font-family:Poppins,sans-serif;color:#F5F3EF}
.dv.ph .ds{border-radius:22px}.dv.tb .ds{border-radius:14px}.dv.lp .ds{border-radius:8px}
.pn{position:absolute;inset:0;padding:1.1em 1em;opacity:0;transform:translateY(8px);transition:opacity .45s,transform .45s;display:flex;flex-direction:column;gap:.6em}
.neo.s0 .pn0,.neo.s1 .pn1,.neo.s2 .pn2,.neo.s3 .pn3{opacity:1;transform:none}
.pn h4{margin:0;font:700 1.25em Lora,serif;color:#F5F3EF}.pn p{margin:0;font-size:.85em;color:#A9A9AD}
.cam{position:relative;flex:1;border-radius:.8em;background:#000;display:grid;place-items:center;overflow:hidden}.cam svg{width:62%;max-height:80%;background:#fff;padding:5%;border-radius:.4em}
.cam i{position:absolute;left:8%;right:8%;height:3px;background:#e5262e;box-shadow:0 0 14px #e5262e;animation:nscan 1.6s ease-in-out infinite alternate}
@keyframes nscan{from{top:14%}to{top:86%}}
.cg{display:grid;grid-template-columns:1fr 1fr;gap:.5em;flex:1}.cg div{border:1.5px solid #3A3A3E;border-radius:.7em;background:#242426;padding:.5em .6em;display:flex;flex-direction:column;justify-content:center}
.cg b{font:700 1.5em Lora,serif}.cg span{font-size:.75em;color:#A9A9AD}.cg .on{border-color:#C8322C;background:#3a1416;box-shadow:0 0 14px rgba(200,50,44,.6)}
.rl{display:flex;flex-direction:column;gap:.32em;flex:1}.rl div{display:flex;align-items:center;gap:.5em;border:1.5px solid #3A3A3E;border-radius:.6em;background:#242426;padding:.22em .5em;font-size:.85em;flex:1;min-height:0}
.rl svg{width:1.5em!important;height:1.9em!important}.rl u{margin-left:auto;text-decoration:none;font-size:.78em;color:#A9A9AD}.rl .on{border-color:#C8322C;background:#3a1416;box-shadow:0 0 14px rgba(200,50,44,.6)}.rl .on u{color:#fff}.rl .tk{opacity:.45}
.okc{width:3.4em;height:3.4em;border-radius:50%;background:#3E6B4F;display:grid;place-items:center;font-size:1.3em;font-weight:700;margin:auto auto .2em;box-shadow:0 0 22px rgba(62,180,110,.7)}
.pn3{text-align:center;justify-content:center}.pn3 b{font:700 1.2em Lora,serif}.pn3 span{color:#E2574F;font-weight:600}
.nst{position:absolute;left:96px;right:96px;top:842px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.nst div{border:1.5px solid rgba(150,185,215,.25);border-radius:16px;background:rgba(18,36,52,.72);padding:16px 20px;display:grid;grid-template-columns:auto 1fr;gap:4px 16px;align-items:center;transition:all .4s}
.nst i{grid-row:span 2;font:800 72px/1 'Barlow Condensed','Arial Narrow',sans-serif;font-style:normal;color:#55708a;transition:all .4s}.nst b{font:700 32px/1 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff}.nst span{font:500 20px/1.2 Barlow,sans-serif;color:#93a8bb}
.neo.s0 .nst .t0,.neo.s1 .nst .t1,.neo.s2 .nst .t2,.neo.s3 .nst .t3{border-color:#62d6ff;box-shadow:0 0 26px rgba(98,214,255,.5)}
.neo.s0 .nst .t0 i,.neo.s1 .nst .t1 i,.neo.s2 .nst .t2 i,.neo.s3 .nst .t3 i{color:#62d6ff;text-shadow:0 0 16px #62d6ff}
.bsc{position:absolute;border:4px solid #93a8bb;border-radius:14px;background:#0b0b0d;box-shadow:0 0 30px rgba(150,185,215,.3);display:grid;grid-template-columns:auto 1fr;gap:26px;align-items:center;padding:24px 28px}
.bsc svg{width:210px;height:210px;background:#fff;padding:12px;border-radius:10px;box-shadow:0 0 30px rgba(255,255,255,.35)}
.bsc small{font:600 18px Poppins,sans-serif;color:#E2574F}.bsc b{display:block;font:700 40px/1.05 Lora,serif;color:#F5F3EF;margin:4px 0 8px}.bsc p{margin:0;font:400 19px/1.3 Poppins,sans-serif;color:#A9A9AD}
.nbm{position:absolute;height:3px;transform-origin:0 50%;background:linear-gradient(90deg,#62d6ff,transparent);opacity:.8;animation:nbm 1.8s ease-in-out infinite}
@keyframes nbm{0%,100%{opacity:.15}50%{opacity:.95}}
.pbn{border-radius:.8em;padding:.6em .7em;border:2px solid;font-size:.8em;line-height:1.3;display:none;color:#F5F3EF}.pbn b{display:block;font:700 1.25em Lora,serif;margin-bottom:.15em}
.neo.s0 .pbn.w,.neo.s1 .pbn.t,.neo.s2 .pbn.t,.neo.s3 .pbn.d{display:block}
.pbn.w{border-color:#E3B23C;background:#2a2412}.pbn.t{border-color:#C8322C;background:#4a1418;box-shadow:0 0 18px rgba(200,50,44,.6)}.pbn.d{border-color:#3E9B67;background:#12301f}
.pq{background:#242426;border-left:4px solid #C8322C;border-radius:.6em;padding:.6em .7em;font-size:.84em}.pq b{display:block;font:700 1.15em Lora,serif;margin-bottom:.4em}
.pq div{display:grid;grid-template-columns:repeat(5,1fr);gap:.3em}.pq u{text-decoration:none;text-align:center;padding:.45em 0;border-radius:.5em;background:#343436;font-weight:600;transition:all .3s}
.neo.s2 .pq u.k,.neo.s3 .pq u.k{background:#C8322C;box-shadow:0 0 12px rgba(200,50,44,.8)}
.psb{margin-top:auto;text-align:center;padding:.7em;border-radius:.7em;background:#343436;color:#8A8A8D;font-weight:700;transition:all .3s}
.neo.s2 .psb{background:#C8322C;color:#fff;box-shadow:0 0 20px rgba(200,50,44,.8);animation:npulse2 1s infinite}.neo.s3 .psb{background:#3E6B4F;color:#fff}
@keyframes npulse2{50%{transform:scale(1.04)}}
.pcr{display:flex;flex-direction:column;gap:.25em;font-size:.8em}.pcr div{display:flex;align-items:center;gap:.5em;padding:.25em .4em;border-radius:.5em;background:#1c1c1e}.pcr svg{width:1.3em!important;height:1.7em!important}
.pcr u{margin-left:auto;text-decoration:none;font-size:.82em;font-weight:600;padding:.15em .6em;border-radius:99px;background:#343436}
.nrl{position:absolute;left:560px;right:96px;top:196px;display:grid;grid-template-columns:repeat(5,1fr);gap:0}
.nrl>div{position:relative;text-align:center;padding:0 8px}
.nrl .rg{width:124px;height:124px;margin:0 auto 10px;border-radius:50%;border:3px solid #55708a;background:rgba(10,23,34,.8);display:grid;place-items:center;transition:all .4s}
.nrl .rg svg{width:60px!important;height:76px!important}
.nrl b{display:block;font:700 30px/1 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff}.nrl span{display:block;font:600 22px/1.15 'Barlow Condensed','Arial Narrow',sans-serif;color:#93a8bb;margin-top:5px}
.nrl>div:not(:last-child)::after{content:"→";position:absolute;right:-18px;top:36px;font:800 44px 'Barlow Condensed',sans-serif;color:#55708a}
.nrl .on .rg{border-color:#62d6ff;box-shadow:0 0 34px #62d6ff,inset 0 0 20px rgba(98,214,255,.3);transform:scale(1.08)}.nrl .on span{color:#62d6ff}
.nrd{position:absolute;left:560px;right:96px;top:470px}
.nrd h3{margin:0 0 12px;font:700 28px 'Barlow Condensed','Arial Narrow',sans-serif;color:#93a8bb}
.nrd>div{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
.nrd>div>div{border:1.5px solid var(--k);border-radius:14px;background:rgba(18,36,52,.75);padding:12px 12px;min-width:0;box-shadow:inset 0 0 20px color-mix(in srgb,var(--k) 12%,transparent)}
.nrd i{font:800 22px 'Barlow Condensed',sans-serif;font-style:normal;color:var(--k);letter-spacing:1px}.nrd b{display:block;font:700 31px/1 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff;margin:2px 0 4px}.nrd span{font:500 18px/1.2 Barlow,sans-serif;color:#93a8bb}
.nru{position:absolute;left:560px;right:96px;top:690px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.nru div{border:1.5px solid rgba(150,185,215,.25);border-radius:16px;background:rgba(18,36,52,.72);padding:18px 22px}
.nru b{display:block;font:700 34px/1.05 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff}.nru b em{font-style:normal;color:#f3a817}.nru span{display:block;font:500 21px/1.25 Barlow,sans-serif;color:#93a8bb;margin-top:6px}
.ip{position:absolute;width:262px;height:566px;border-radius:42px;border:7px solid #0d1620;background:#000;box-shadow:0 0 0 2px #55708a,0 0 22px rgba(98,214,255,.18);overflow:hidden;transition:box-shadow .45s,transform .45s;transform-origin:50% 60%}
.ip.big{width:366px;height:792px;border-radius:56px;border-width:9px;box-shadow:0 0 0 2.5px #62d6ff,0 0 44px rgba(98,214,255,.55)}
.ipb{position:absolute;left:0;right:0;top:0;height:9%;background:#141414;z-index:2}.ipb span{position:absolute;left:11%;top:32%;font:600 .9em Poppins,sans-serif;font-size:calc(100% * .9);color:#F5F3EF}
.ipb i{position:absolute;left:50%;top:22%;width:32%;height:56%;margin-left:-16%;border-radius:99px;background:#000}
.ip img{position:absolute;left:0;top:9%;width:100%;height:91%;object-fit:cover;object-position:50% 0}
.ip .pg{opacity:0;transition:opacity .5s}.neo.s0 .pg0,.neo.s1 .pg1,.neo.s2 .pg2,.neo.s3 .pg3,.neo.s4 .pg4{opacity:1}.neo:not([class*=" s"]) .pg0{opacity:1}
.neo.s0 .ip.i0,.neo.s1 .ip.i1,.neo.s2 .ip.i2,.neo.s3 .ip.i3,.neo.s4 .ip.i4{box-shadow:0 0 0 3px #62d6ff,0 0 50px rgba(98,214,255,.75);transform:scale(1.06)}
.ipc{position:absolute;inset:9% 0 0;background:#0a0a0b;display:flex;flex-direction:column;align-items:center}
.ipc .vf{position:relative;width:100%;height:66%;margin-top:10%;background:linear-gradient(160deg,#27303a,#11161c);display:grid;place-items:center;overflow:hidden}
.ipc .vf svg{width:56%;background:#fff;padding:5%;border-radius:6px;transform:perspective(500px) rotateX(8deg) rotateY(-6deg)}
.ipc .vf i{position:absolute;left:18%;right:18%;top:22%;bottom:22%;border:3px solid #ffd60a;border-radius:14px;animation:npulse2 1.4s infinite}
.ipc .lk{position:absolute;top:66%;background:#ffd60a;color:#141414;font:600 12px Poppins,sans-serif;padding:5px 12px;border-radius:99px;white-space:nowrap}
.ipc .sh{margin-top:auto;margin-bottom:7%;width:52px;height:52px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #0a0a0b,0 0 0 7px #fff}
.ipt{position:absolute;top:826px;width:330px;display:grid;grid-template-columns:auto 1fr;gap:2px 14px;align-items:center}
.ipt i{grid-row:span 2;font:800 78px/1 'Barlow Condensed','Arial Narrow',sans-serif;font-style:normal;color:#55708a;transition:all .4s}.ipt b{font:700 34px/1 'Barlow Condensed','Arial Narrow',sans-serif;color:#fff}.ipt span{font:500 20px/1.2 Barlow,sans-serif;color:#93a8bb}
.neo.s0 .t0 i,.neo.s1 .t1 i,.neo.s2 .t2 i,.neo.s3 .t3 i,.neo.s4 .t4 i{color:#62d6ff;text-shadow:0 0 16px #62d6ff}
.nmap{position:absolute;inset:0;width:100%;height:100%}
.nmap .ld{fill:#12283a;stroke:rgba(150,185,215,.28);stroke-width:1.2}.nmap .us{fill:rgba(98,214,255,.10);stroke:rgba(98,214,255,.5)}.nmap .cb{fill:rgba(243,168,23,.22);stroke:#f3a817}.nmap .la{fill:rgba(53,168,98,.13);stroke:rgba(53,168,98,.55)}.nmap .of{fill:rgba(98,214,255,.4);stroke:#62d6ff;stroke-width:2}
.nmap .arc{fill:none;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:ndraw 1.6s cubic-bezier(.3,.6,.2,1) forwards;filter:drop-shadow(0 0 7px currentColor)}
@keyframes ndraw{to{stroke-dashoffset:0}}
.nmap .dot{animation:fu .6s both}.nmap .ring{fill:none;stroke-width:2.5;transform-box:fill-box;transform-origin:center;animation:nping 2.4s ease-out infinite}
@keyframes nping{from{transform:scale(.4);opacity:1}to{transform:scale(2.4);opacity:0}}
.nmap text{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700}
.nhub{position:absolute;width:300px;height:120px;margin:-60px 0 0 -150px;border-radius:18px;border:2.5px solid #e5262e;background:rgba(8,18,28,.92);box-shadow:0 0 40px rgba(229,38,46,.6);display:grid;place-items:center}.nhub img{height:70px}
.nbox{position:absolute;left:70px;bottom:70px;width:640px;padding:28px 32px;border-radius:18px;background:rgba(8,18,28,.88);border:1.5px solid rgba(150,185,215,.25)}
.nbox h1{margin:16px 0 6px;font-weight:800;font-size:84px;line-height:.95;color:#fff}.nbox p{margin:0 0 14px;font:500 italic 26px/1.3 Barlow,sans-serif;color:#93a8bb}
@media (prefers-reduced-motion:reduce){#cine *{animation:none!important;transition:none!important}}
</style>
<svg id="cw" viewBox="0 280 1300 731" preserveAspectRatio="xMidYMid slice"></svg><canvas id="snow"></canvas><div class="vig"></div><div class="dim" id="cdim"></div>
<div class="bars t"></div><div class="bars b"></div>
<div id="chud"><div>Salt Lake Valley<b id="h-clock">5:42 AM</b></div><div>Outside<b id="h-temp">−8°F</b></div><div>Demand on Bonneville<b id="h-dem">430 MW</b></div><div>Plant output<b id="h-out">750 MW</b></div><div id="h-mw">Available margin<b id="h-mar"></b></div></div>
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
  s+=tag(1,2950,615,2860,360,'ST-1 bearing: vibration gives weeks of warning','→ Condition-based')+tag(2,3060,620,3290,330,'Cooling tower gearbox: wears with hours','→ Time-based PM')+tag(3,3010,600,2870,480,'ST-1 overspeed trip: hidden until needed','→ Failure-finding test')+tag(4,3330,690,3440,500,'Walkway lights: redundant, low impact','→ Run to failure');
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
  addEventListener('resize',fit);fit();
}
let wins=[];
/* ---------------- camera ---------------- */
const BIG=()=>innerWidth*devicePixelRatio>2600;let drift=false;
function setCam(c){if(drift){drift=false;svg.classList.remove('drift')}cam=c;const h=c.w*9/16;svg.setAttribute('viewBox',`${c.x} ${c.y} ${c.w} ${h}`);
  const p1=svg.querySelector('#par1'),p2=svg.querySelector('#par2');if(p1)p1.setAttribute('transform',`translate(${c.x*.55},0)`);if(p2)p2.setAttribute('transform',`translate(${c.x*.3},0)`)}
function camTo(to,dur=2600){
  cancelAnimationFrame(camAnim);const from={...cam};if(RM||dur<=0){setCam(to);return}
  if(dur>=8000&&BIG()){ // a slow move on a 4K screen: the card moves the finished picture instead of drawing it again in every frame
    // U holds both ends of the move, so no edge is ever empty; when they are far apart the picture would be soft, and it is drawn as usual
    const r=9/16,x=Math.min(from.x,to.x),y=Math.min(from.y,to.y),w=Math.max(from.x+from.w,to.x+to.w)-x,h=Math.max(from.y+from.w*r,to.y+to.w*r)-y,U={x,y,w:Math.max(w,h/r)};
    if(U.w/Math.min(from.w,to.w)<=1.25){const W=root.clientWidth,view=c=>{const k=U.w/c.w,p=W/c.w;return `translate(${((U.x+U.w/2-c.x-c.w/2)*p).toFixed(1)}px,${((U.y+U.w*r/2-c.y-c.w*r/2)*p).toFixed(1)}px) scale(${k.toFixed(4)})`};
      setCam(U);svg.style.setProperty('--d0',view(from));svg.style.setProperty('--d1',view(to));svg.style.setProperty('--dd',dur+'ms');void svg.offsetWidth;svg.classList.add('drift');drift=true;cam=to;return}}
  const t0=clk();const e=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2;
  const st=()=>{const k=Math.min(1,(clk()-t0)/dur),q=e(k);setCam({x:from.x+(to.x-from.x)*q,y:from.y+(to.y-from.y)*q,w:from.w+(to.w-from.w)*q});if(k<1)camAnim=requestAnimationFrame(st)};camAnim=requestAnimationFrame(st);
}
/* ---------------- snow ---------------- */
let flakes=[],snowOn=true;
// above 1920 px wide (a 4K TV) the film keeps its 1920 layout and is enlarged: text stays readable from the back of the room. Not inside the console monitor
function fit(){root.classList.toggle('k4',BIG());const w=innerWidth,k=w>1920&&root.parentElement===document.body?w/1920:1;root.style.cssText=k>1?`inset:0 auto auto 0;width:1920px;height:${innerHeight/k}px;transform:scale(${k});transform-origin:0 0`:'';sizeSnow()}
function sizeSnow(){const w=Math.min(1920,innerWidth),h=Math.round(innerHeight*w/innerWidth);snowC.width=w;snowC.height=h;flakes=Array.from({length:Math.round(w/6)},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2.2+.5,v:Math.random()*.8+.4}))}
let fpsT=0,fpsN=0,fps=0,gaps=0,gapBy={},scNow=0,gapAt=0,sizes=0,pxWas=''; // frames per second while the film is on: the console shows it
function snowLoop(){if(root.classList.contains('hide')){raf=0;fpsT=0;gapAt=0;return}
  const n=performance.now();if(gapAt&&n-gapAt>400&&n-gapAt<9000&&!document.hidden){gaps++;gapBy[scNow]=(gapBy[scNow]||0)+1}gapAt=document.hidden?0:n;{const px=innerWidth*devicePixelRatio+'x'+innerHeight*devicePixelRatio;if(pxWas&&px!==pxWas)sizes++;pxWas=px}
  if(document.hidden||!fpsT||n-fpsT>9000){fpsT=n;fpsN=0}else{fpsN++;if(n-fpsT>4000){fps=Math.round(fpsN*1000/(n-fpsT));fpsT=n;fpsN=0}}
  const g=snowC.getContext('2d'),see=snowOn&&!(window.Film&&window.Film.snows)&&!root.classList.contains('touring');snowC.style.display=see?'':'none';
  if(see){g.clearRect(0,0,snowC.width,snowC.height);g.fillStyle='rgba(235,240,250,.8)';const wind=Math.sin(n/4000)*.6+.5;flakes.forEach(f=>{f.y+=f.v*1.4;f.x+=wind*f.v;if(f.y>snowC.height){f.y=-5;f.x=Math.random()*snowC.width}if(f.x>snowC.width)f.x=0;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()})}raf=requestAnimationFrame(snowLoop)}
/* ---------------- helpers ---------------- */
const LITE=navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<1100; // phones and tablets get the lighter effects
let cPaused=false,pend=[],pAt=0,pOff=0;
const clk=()=>(cPaused?pAt:performance.now())-pOff; // film time: stands still while paused
const film=k=>!!(window.Film&&window.Film.ok(k)); // can the photographic layer show this image?
const whenFilm=(k,fn,n=0)=>{if(film(k))fn();else if(n<24&&window.Film&&window.Film.loading(k))later(250,()=>whenFilm(k,fn,n+1))}; // first scene: the image may still be loading
// tour of the plant (scene 4): one silent clip that follows the film clock. Not on phones; without it the drawn tour plays
const TPHONE=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
const tour={v:null,box:null,ok:false,bad:false,on:false,want:false,t0:0,slow:0,back:0,tries:0,good:0,last:-1,seekT:0,why:'',note:'',errs:0,blob:null,pics:[],shot:-1,still:false,
  // the same shots as still pictures with a slow push-in: [start s, zoom, where it goes]. A 4K TV always uses them (on an 86-inch one the clip stalled), other screens when the clip fails
  SHOTS:[[0,1.75,'51% 42%'],[2.5,1.14,'45% 55%'],[4.95,1.16,'46% 62%'],[7.55,1.1,'45% 58%'],[10.85,1.1,'52% 60%'],[14.3,1.3,'46% 60%'],[18.5]],
  big:()=>innerWidth*devicePixelRatio>2600,
  picsOk(){return this.pics.length>0&&this.pics.every(m=>m.complete&&m.naturalWidth>0)},
  getPics(){if(!this.pics.length)this.pics=this.SHOTS.slice(0,-1).map((q,i)=>{const m=new Image();m.alt='';let n=0;m.onerror=()=>{if(++n<5)setTimeout(()=>{m.src='opening/tour-'+(i+1)+'.webp?r='+n},4000*n)};m.src='opening/tour-'+(i+1)+'.webp';return m});return this.pics},
  toPics(){ // from the clip or the drawing to the pictures, at the second where the scene is
    this.still=true;this.on=true;this.shot=-1;this.why='';callouts(null);try{this.v.pause()}catch(e){}root.classList.add('touring');this.box.style.transitionDuration='.5s';this.box.classList.add('on','st');this.pic()},
  pic(){const t=(clk()-this.t0)/1000,S=this.SHOTS;let i=S.length-2;while(i>0&&t<S[i][0])i--;if(i===this.shot)return;this.shot=i;const m=this.pics[i],[a,z,o]=S[i],d=S[i+1][0]-a+.7;
    this.pics.forEach(x=>x.classList.toggle('cur',x===m));m.classList.remove('go');m.style.setProperty('--z',z);m.style.setProperty('--o',o);m.style.setProperty('--d',d+'s');m.style.animationDelay=-Math.max(0,t-a)+'s';void m.offsetWidth;m.classList.add('go')},
  // asked for as soon as a big screen opens, long before scene 4
  get(){return this.blob=this.blob||fetch('opening/tour.mp4').then(r=>{if(!r.ok)throw 0;return r.blob()}).catch(e=>{this.blob=null;throw e})},
  load(){if(this.box||TPHONE)return;const b=this.box=document.createElement('div'),v=this.v=document.createElement('video');b.id='tour';v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
    const g=document.createElement('i'),t=document.createElement('span');t.textContent='Simulated scenario · AI-generated images';b.append(v,...this.getPics(),g,t);(root.querySelector('#filmw')||svg).after(b);
    v.addEventListener('canplaythrough',()=>{this.ok=true});
    // the graphics card can reset when a TV is connected or changes mode: the clip fails once, so load it again before giving up
    v.addEventListener('error',()=>{const n=v.error?v.error.code:0;this.ok=false;this.note='error '+n;if(this.on)this.leave(0,900,'error '+n);else if(this.want&&this.picsOk())this.toPics();if(++this.errs>3||!this.get){this.bad=true;return}
      setTimeout(()=>{const s=v.src;v.removeAttribute('src');v.src=s;v.load()},700)});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.sync()});
    this.get().then(x=>{v.src=URL.createObjectURL(x)}).catch(()=>{v.src='opening/tour.mp4'}); // kept whole in memory: it must survive a lost connection
    setInterval(()=>this.sync(),200)},
  ready(){return this.ok&&!!this.v&&this.v.readyState>=3},
  // want: scene 4 is on. on: the clip is what people see. When it cannot be shown (still loading, paused by the browser in a covered window,
  // stalled) the drawing stands in, and the clip comes back by itself at the second where it should be
  start(from){this.want=true;this.note='';this.t0=from;this.back=0;this.tries=0;this.good=0;this.last=-1;this.still=false;if(this.picsOk()&&(this.big()||this.bad||!this.ready())){if(!this.big())this.note=this.bad?'not available, pictures shown':'still loading, pictures shown';this.toPics();return}this.sync()},
  enter(){this.on=true;this.slow=0;this.seekT=0;this.why='';callouts(null);root.classList.add('touring');const n=Math.max(0,(clk()-this.t0)/1000);if(Math.abs(this.v.currentTime-n)>.3)try{this.v.currentTime=n}catch(e){}this.box.style.transitionDuration='.7s';this.box.classList.add('on')},
  leave(ms,wait,why){if(why&&this.want&&this.picsOk()){this.note=why+', pictures shown';this.toPics();return}this.on=false;this.still=false;this.why=why||'';if(why)this.note=why;this.back=performance.now()+(wait||0);root.classList.remove('touring');this.box.style.transitionDuration=ms/1000+'s';this.box.classList.remove('on');setTimeout(()=>{if(!this.on){try{this.v.pause()}catch(e){}this.box.classList.remove('st');this.pics.forEach(m=>m.classList.remove('cur','go'))}},ms)},
  hide(ms){this.want=false;if(this.box)this.leave(ms)},
  play(){const p=this.v.play();if(p&&p.catch)p.catch(e=>{if(!this.want||!this.on||cPaused||document.hidden)return;this.leave(0,600,(e&&e.name)||'play')})}, // a refusal is not for good: browsers hold silent clips in covered windows
  sync(){const v=this.v;if(!this.want)return;if(this.still){if(!cPaused)this.pic();return}if(this.picsOk()&&(this.big()||this.bad||(!this.on&&!this.ready()))){this.toPics();return} // also when the pictures arrive late or the window is moved to the TV
    if(this.bad)return;const t=(clk()-this.t0)/1000,now=performance.now();if(cPaused){if(!v.paused)v.pause();return}
    if(document.hidden||t>=v.duration)return;
    if(!this.on){if(!this.ready()){if(this.v.readyState<1){this.why='loading';this.note=this.note||'still loading'}return}if(t>14.5||now<this.back||this.tries>1)return;
      if(this.tries){ // after a stall it must prove, out of sight, that it runs again
        const c=v.currentTime,ok=!v.seeking&&!v.paused&&c!==this.last&&Math.abs(t-c)<.4;this.last=c;this.good=ok?this.good+1:0;if(v.paused){const p=v.play();if(p&&p.catch)p.catch(()=>{})}
        if(Math.abs(t-c)>.5&&!v.seeking&&now-this.seekT>900){this.seekT=now;v.currentTime=t}
        if(this.good<4)return}
      this.enter()}
    const d=t-v.currentTime,bad=v.readyState<3||v.seeking||Math.abs(d)>1.2;this.slow=Math.max(0,this.slow+(bad?1:-1));if(this.slow>7){this.tries++;this.good=0;this.leave(300,600,'stalled (state '+v.readyState+(v.seeking?', seeking':'')+(v.paused?', paused':'')+', '+d.toFixed(1)+' s behind)');return} // frozen for about 1.5 s
    if(v.readyState>=2&&!v.seeking){if(Math.abs(d)>1&&now-this.seekT>3000){this.seekT=now;v.currentTime=Math.max(0,t)}else v.playbackRate=1+Math.max(-.2,Math.min(.2,d*.5))} // small drift: a touch faster or slower, no jump
    if(v.paused)this.play()},
  state(){return TPHONE?'':this.still||(this.picsOk()&&(this.big()||this.bad))?'pics':this.bad?'bad':this.ok?(this.want&&!this.on&&this.why?'draw:'+this.why:'ok'):'load'}};
const later=(ms,fn)=>{if(Q){Q.push({L:cur+ms,n:qn++,fn});return}
  const o={fn,at:performance.now()+ms,id:0,done:false};o.id=setTimeout(()=>{o.done=true;fn()},ms);pend.push(o);timers.push(o.id)};
function clearAll(){run++;shotN++;tuned={};Q=null;cur=0;timers.forEach(clearTimeout);timers=[];pend=[];cancelAnimationFrame(peopleRaf);if(cPaused){pOff+=performance.now()-pAt;cPaused=false;if(root)root.classList.remove('paused');try{svg.unpauseAnimations()}catch(e){}}}
function setPaused(v){v=!!v;if(!built||v===cPaused)return;const now=performance.now();if(v)pAt=now;else pOff+=now-pAt;cPaused=v;root.classList.toggle('paused',v);
  if(v){pend=pend.filter(o=>!o.done);pend.forEach(o=>{clearTimeout(o.id);o.rem=Math.max(0,o.at-now)});try{svg.pauseAnimations()}catch(e){}}
  else{pend.forEach(o=>{o.at=now+o.rem;o.id=setTimeout(()=>{o.done=true;o.fn()},o.rem);timers.push(o.id)});try{svg.unpauseAnimations()}catch(e){}}}
function lights(frac,stagger=0){const n=Math.round(wins.length*frac);wins.forEach((w,i)=>{const on=i<n;if(stagger&&on!==w.classList.contains('lit'))later(stagger*Math.random(),()=>w.classList.toggle('lit',on));else w.classList.toggle('lit',on)});svg.querySelector('#cityglow').setAttribute('opacity',frac*.9)}
let run=0; // a counter from a scene already left must not keep writing
function count(el,from,to,dur,fmt){const t0=clk()-lag(),me=run;const st=()=>{if(me!==run)return;const k=Math.min(1,(clk()-t0)/dur),q=1-(1-k)**3;el.textContent=fmt(Math.round(from+(to-from)*q));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
const $h=id=>root.querySelector('#'+id);
function setHud(o){hud.classList.toggle('on',!!o);if(!o)return;
  hud.classList.toggle('only',!!o.only);[...hud.children].forEach((e,i)=>e.classList.toggle('gone',!!o.v&&!o.v.includes('ctdom'[i]))); // v: the lines to show (clock, temperature, demand, output, margin)
  if(o.clock)$h('h-clock').textContent=o.clock;if(o.temp)$h('h-temp').textContent=o.temp;
  const dm=$h('h-dem'),ou=$h('h-out');
  const mar=v=>{$h('h-mar').textContent=750-v+' MW';$h('h-mar').classList.toggle('red',750-v<=20)};$h('h-mw').style.display=o.mar?'':'none';if(o.mar)mar(o.dem[2]?o.dem[0]:o.dem[1]);
  if(o.dem&&o.dem.length)o.dem[2]?count(dm,o.dem[0],o.dem[1],o.dem[2],v=>{if(o.mar)mar(v);return v+' MW'}):dm.textContent=o.dem[1]+' MW';
  if(o.out)o.out[2]?count(ou,o.out[0],o.out[1],o.out[2],v=>v+' MW'):ou.textContent=o.out[1]+' MW';
  ou.classList.toggle('red',!!o.red)}
function caption(k,l,sub,delay=600,by=1){cap.classList.remove('on');const K=cap.querySelector('.k'),L=cap.querySelector('.l'),Sx=cap.querySelector('.s');K.textContent=k||'';Sx.textContent='';L.textContent='';Sx.innerHTML='';
  if(!l)return;later(delay,()=>{cap.classList.add('on');if(lag()>200){L.textContent=l;Sx.innerHTML=sub||'';return}let i=0;const step=()=>{i+=by;L.textContent=l.slice(0,i);if(i<l.length)later(28,step);else later(300,()=>{Sx.innerHTML=sub||''})};step()})}
function title(u,t,facts,delay=400){ttl.classList.remove('on','low');ttl.querySelector('.u').textContent=u||'';ttl.querySelector('.t').innerHTML=t||'';ttl.querySelector('.f').innerHTML=(facts||[]).map((f,i)=>`<div style="transition-delay:${1+i*.25}s"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('');if(t)later(delay,()=>ttl.classList.add('on'))}
function rotors(on,alarm){['gt1rot','gt2rot','strot','bfprot'].forEach(id=>{const r=svg.querySelector('#'+id);if(r){r.classList.toggle('off',!on);r.classList.remove('alarm')}});}
function power(on){svg.querySelectorAll('.pw').forEach(p=>p.classList.toggle('off',!on))}
function callouts(id){svg.querySelectorAll('.callout').forEach(c=>c.classList.toggle('on',c.id==='co-'+id))}
// pictures cut to the sound: at (ms), k (picture), o (how it is shown), fb and fo (what stands in when it is missing), then. The next one is loaded while one is on the screen
// tune: a change during a shot (his screen, a fade). It is kept, so a picture that arrives late comes in as it should look by then
let shotN=0,tuned={},wantT=0;const tune=(k,o)=>{tuned[k]=Object.assign(tuned[k]||{},o);if(film(k))Film.set(k,o)};
function shots(S){if(!window.Film)return;clearTimeout(wantT);Film.want([S[0].k]);S.forEach((s,i)=>later(s.at,()=>{if(S[i+1]&&lag()>=S[i+1].at-s.at&&lag()){if(s.then)s.then();return} // the next one is past too
  const me=++shotN;tuned={};Film.want([s.k,(S[i+1]||s).k,(S[i-1]||s).k].filter((k,j)=>j<2||lag()<1));
  const on=(k,o)=>Film.on(k,Object.assign({},s.o,o,tuned[k])),go=(n,fb)=>{if(me!==shotN)return;if(film(s.k)){on(s.k);return}
    const wait=Film.loading(s.k);if(!fb&&(n>4||!wait)){fb=1;if(s.fb&&film(s.fb))on(s.fb,s.fo)} // a second of patience, then what stands in; the picture still takes its place when it arrives
    if(wait&&n<90)setTimeout(()=>go(n+1,fb),200)};go(0);if(s.then)s.then()}))}
function rings(on){['A','B','C','D'].forEach((k,i)=>{const r=svg.querySelector('#rg-'+k);r.classList.remove('on');if(on)later(500+i*450,()=>{r.classList.add('on');sfx('tick')})})}
function base(){ // neutral state every scene starts from
  if(window.Film){window.Film.off(700);clearTimeout(wantT);wantT=setTimeout(()=>window.Film.want([]),500)}
  root.classList.remove('flash');svg.querySelector('#dawn').setAttribute('opacity',0);$h('cdim').classList.remove('on');
  rotors(true);power(true);callouts(null);['A','B','C','D'].forEach(k=>svg.querySelector('#rg-'+k).classList.remove('on'));
  svg.querySelector('#ppl').innerHTML='';svg.querySelector('#fx').innerHTML='';ovr.innerHTML='';root.classList.remove('rewind');svg.querySelector('#pl2').style.display='';
  ['A','B','C','D'].forEach(k=>{svg.querySelector('#hl-'+k).classList.remove('on');svg.querySelector('#wo-'+k).classList.remove('on')});[1,2,3,4].forEach(k=>svg.querySelector('#tg-'+k).classList.remove('on'));title();caption();snowOn=true;
  root.querySelectorAll('.bars').forEach(b=>b.style.height='7cqh');
  svg.querySelector('#pl1').style.display='';
}
/* ---------------- people ---------------- */
const HAT={re:'#F5F3EF',te:'#E3B23C',op:'#6E93B3',pl:'#5E9E78',su:'#C8322C'},NAMES={re:'Reliability Engineer',te:'Technician',op:'Operator',pl:'Planner',su:'Maintenance Supervisor'};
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
const HERO={f:[.4554,.5515],d:[.9,.02]}; // the green light of the machine stays where it is while the camera goes in: it opens the film and closes the story
const NT={lit:[.6,0],exp:[.8,0],snow:[.7,0]}; // night: less light, some windows off, no traffic
const WIDE={x:1990,y:220,w:1600},DAY1='Monday, February 2, 2026',NIGHT='The following night · Tuesday, February 3'; // the story has its own dates: the date of the event never enters here
const SC=[
 // I · the cold
 ()=>{base();amb({wind:.12});setCam({x:120,y:330,w:1150});lights(0);power(false);setHud(null);
   root.querySelectorAll('.bars').forEach(b=>b.style.height='11cqh');
   // darkness, a breath and one green light. Nobody explains it until the daughter speaks
   if(!film('oxygen'))$h('cdim').classList.add('on');
   later(5000,()=>{$h('cdim').classList.remove('on');amb({wind:.6,city:.04});camTo({x:40,y:300,w:1300},9000)});later(5600,()=>{chapter('I','The cold');lights(.25,4000)});
   caption('Last winter · '+DAY1+' · Salt Lake Valley','5:42 AM. −8°F.','The coldest morning in nine years.',7000);
   later(15000,()=>caption());
   shots([{at:0,k:'oxygen',o:{...HERO,fade:0,z:1,zFrom:1,zMs:0,exp:[0,0],snow:[0,0],lit:[1.2,0]}},
     {at:5000,k:'city',o:{fade:2400,z:.34,zFrom:.06,zMs:26000,lit:[.04,0],exp:[.8,6000,.4],snow:[1,0]},then:()=>later(1200,()=>tune('city',{lit:[.42,4500]}))}, // "about to wake up"
     {at:15200,k:'kitchen',o:{fade:1100,z:.9,zFrom:.1,zMs:10500,exp:[1,0],snow:[0,0],lit:[1.2,0]},fb:'house',fo:{z:.75,zFrom:.3,lit:[.5,0],exp:[.72,0],snow:[.8,0]}}, // one home: radio and coffee, then a daughter and her father
     {at:24200,k:'oxygen',o:{fade:900,z:.6,zFrom:0,zMs:9000,exp:[1,0],snow:[0,0],lit:[1.2,0]}}])},
 ()=>{base();amb({wind:.35,city:.5});setCam({x:40,y:300,w:1300});lights(.25);setHud({clock:'6:00 AM',temp:'−9°F',dem:[430,742,7000],out:[0,750],mar:1,v:'cdm'});
   // the clock runs with the load: 742 MW at 7:00 AM, 78 minutes after 5:42. HUD and caption always show the same time
   count($h('h-clock'),360,420,7000,m=>{const t=Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' AM';cap.querySelector('.k').textContent=t;return t});
   later(7100,()=>sfx('low'));
   lights(.95,6000);later(400,()=>sfx('whoosh'));
   caption('6:00 AM','Every furnace switches on at once.','Demand on one plant climbs from 430 to 742 MW in under two hours.',600);
   if(film('city')){ // the street wakes up, the load runs down the lines, and the picture opens onto the plant
     Film.on('city',{fade:600,z:.62,zMs:10500,exp:[.98,6000],lit:[1.05,6000],snow:[1,0]});later(500,()=>Film.set('city',{wire:[1,900]}));
     if(film('plant')){ // the picture stays with the people while they are heard (12.7 to 32 s); the plant comes when they stop
       later(12400,()=>{caption();setHud({dem:[0,742],mar:1,v:'cm'})}); // with the people, only the hour and the margin
       const on={fade:550,lit:[1.2,0],exp:[1,0],snow:[0,0]},out={snow:[1,0],exp:[.9,0]};
       shots([{at:12400,k:'carehome',o:{...on,z:.9,zFrom:0,zMs:10000},fb:'house',fo:{...out,z:1.05,zFrom:.8}}, // "Arms up. Breathe in."
         {at:20000,k:'school',o:{...on,fade:500,z:.45,zFrom:.05,zMs:3800,exp:[1.1,0],snow:[.7,0]},fb:'house',fo:{...out,z:1.05,zFrom:.8}}, // "Seven AM. Schools are open"
         {at:22100,k:'crossing',o:{...on,fade:400,z:.6,zFrom:.2,zMs:3000,snow:[.7,0],cars:[1,0]},fb:'road',fo:{...out,z:1.25,zFrom:.95}}, // "roads are icy"
         {at:23200,k:'plant',o:{fade:450,z:.75,zFrom:.45,zMs:4500,exp:[.8,0],snow:[1,0]},then:()=>{setHud(null);later(700,()=>{ovr.innerHTML='<div class="mrg"><small>Available margin</small><b>8 MW</b></div>'})}}, // "power demand is near its winter peak"
         {at:26000,k:'breakfast',o:{...on,z:.95,zFrom:.35,zMs:4500},fb:'home',fo:{exp:[.5,0],snow:[.4,0],z:.5,zFrom:.1},then:()=>{ovr.innerHTML=''}},
         {at:28900,k:'home',o:{...on,z:.9,zFrom:.5,zMs:5000,exp:[.5,0],snow:[.4,0]}}, // "Cocoa's ready!"
         {at:31900,k:'plant',o:{fade:1100,z:.62,zFrom:.72,zMs:6000,exp:[.7,0],snow:[1,0]},then:()=>setHud(null)}]); // they all stop. Only the plant, and the breath
       }
     else{later(4600,()=>camTo({x:900,y:260,w:1500},5600));later(7600,()=>Film.off(2200))}}
   else camTo({x:560,y:220,w:1500},8000)},
 // II · the plant
 ()=>{base();amb({wind:.25,hum:.5,city:.15});chapter('II','The plant');lights(.95);setCam({x:900,y:260,w:1500});setHud(null);
   if(film('plant')){ // the photo stays behind the title; the drawing is the backup
     setCam({x:1950,y:230,w:1620});Film.on('plant',{fade:500,z:.1,zMs:16000,exp:[.62,3000],snow:[1,0]})}
   else camTo({x:1950,y:230,w:1620},5200);
   later(300,()=>sfx('whoosh'));
   later(5500,()=>{amb({wind:.15,hum:.25,plant:.55});title('Wasatch Power Cooperative','Bonneville <br>Energy Center',[['750 MW','2×1 combined cycle'],['560,000','homes it keeps warm']]);ttl.classList.toggle('low',film('plant'));sfx('fanfare')})},
 ()=>{base();lights(.95);setCam(WIDE);setHud(null);
   amb({plant:.6,hum:.15});
   const stops=[['gt1',{x:2030,y:380,w:920},'Fuel gas burns at 2,500°F. Two turbines, 250 MW each.','GT-1 · gas turbine'],['hrsg',{x:2230,y:250,w:960},'Their exhaust is still 1,100°F. The HRSG turns it into steam.','HRSG-1 · heat recovery steam generator'],['st',{x:2560,y:360,w:920},'That steam spins a third turbine: 250 MW more from free heat.','ST-1 · steam turbine'],['bfp',{x:2440,y:430,w:820},'The feed pump pushes water back into the boilers at 2,000 psi.','BFP-1A · boiler feed pump'],['gsu',{x:1880,y:420,w:860},'The step-up transformer sends it all to the grid.','GSU-2 · generator step-up transformer']];
   caption('Inside the plant','One fuel. Two cycles. Every asset is a link.','',300);
   if(tour.box&&(!tour.bad||tour.picsOk())){ // the real plant: one clip, cut to the narrator (fire, steam, power); names and functions stay here
     const at=[2450,4900,7500,10800,14200],NEAR={x:1950,y:230,w:1620},T0=clk()-lag();setCam(NEAR);tour.start(T0);
     stops.forEach((s,i)=>later(at[i],()=>{if(!tour.on){camTo(s[1],1500);callouts(s[0])}sfx('tick');caption(s[3],s[2],'',60,3)})); // drawn, if the clip stops
     later(17500,()=>{callouts(null);if(tour.on)setCam(NEAR);tour.hide(1000);camTo(WIDE,3600);caption('Inside the plant','Break one link and the whole chain stops.','',500)});
     return}
   stops.forEach((s,i)=>later(1600+i*3800,()=>{camTo(s[1],1800);callouts(s[0]);sfx('tick');caption(s[3],s[2],'',200)}));
   later(1600+stops.length*3800,()=>{callouts(null);camTo(WIDE,2200);caption('Inside the plant','Break one link and the whole chain stops.','',300)})},
 ()=>{base();lights(.95);setCam({x:1900,y:180,w:1750});camTo({x:1980,y:230,w:1600},9000);setHud(null);
   if(film('plant'))Film.on('plant',{fade:700,z:.42,zFrom:.06,zMs:34000,exp:[.6,0],snow:[1,0]});
   amb({plant:.45,hum:.3,tension:.12});
   caption('The delivery · 7:15 AM','Break one link, and the whole chain stops.','',900);
   // the numbers come with the words: 742, 750, 8
   ovr.innerHTML='<div class="cp8"><div class="r"><b class="a">742 MW<small>demand at the morning peak</small></b><b class="b" style="text-align:right">750 MW<small>all this plant can produce</small></b></div><div class="bx"><i></i><em></em></div><div class="m"><b class="c">8 MW<small>of margin</small></b></div></div>';
   const say=(ms,q,c='on')=>later(ms,()=>{const e=ovr.querySelector('.cp8 '+q);if(e)e.classList.add(c)});
   later(4300,()=>caption());say(4500,'.a');say(4500,'.bx','go');say(8500,'.b');say(10700,'.c');say(10700,'em');
   later(18600,()=>{caption();setHud(null);const e=ovr.firstElementChild;if(e){e.style.transition='opacity .5s';e.style.opacity=0} // the call: his home, not the plant
     const k=film('home')?'home':film('house')?'house':'';if(!k&&!(window.Film&&Film.loading('desk'))&&!film('desk')){if(window.Film)Film.off(700);camTo({x:150,y:280,w:1500},3000)}
   });
   {const on={lit:[1.2,0],exp:[1,0],snow:[0,0]},fo={exp:[.8,0],snow:[.5,0],z:.8,zFrom:.2,zMs:16000};
   shots([{at:18600,k:'desk',o:{...on,fade:800,z:.55,zFrom:0,zMs:9000,call:[0,0]},fb:'home',fo},
     {at:25500,k:'tower',o:{...on,fade:550,z:.4,zFrom:0,zMs:5000,exp:[.92,0]},fb:'house',fo:{...fo,exp:[.95,0]}}, // "The router's blinking, so the internet is up"
     {at:28100,k:'desk',o:{...on,fade:550,z:1.5,zFrom:.9,zMs:8000,call:[0,0]},fb:'home',fo,then:()=>{later(3050,()=>{tune('desk',{call:[1,260]})}); // his screen comes on: "Thank goodness for the power"
       later(5600,()=>{const K=['desk','home','house'];K.forEach(j=>tune(j,{exp:[0,1200],snow:[0,900]}));if(!K.some(film))$h('cdim').classList.add('on')})}}])}}, // the whole picture darkens at once: his lamp does not go out first
 // III · the night it broke
 ()=>{base();amb({plant:.5,wind:.2,tension:.25});chapter('III','The night it broke');lights(.95);setCam({x:2150,y:380,w:820});setHud({clock:'3:17 AM',temp:'−6°F',dem:[0,738],out:[0,750],v:'co'});
   caption(NIGHT,'3:17 AM. GT-2.','',600);
   const rm=film('room')&&film('city'),ann=(c,t)=>{const e=root.querySelector('#an1');if(e){e.className=c;e.textContent=t}};
   if(!rm)ovr.innerHTML=`<div class="ann fu"><span>GT-2 CONTROL</span><span id="an1">EXH SPREAD</span><span>VIBRATION</span><span>LUBE OIL</span><span>FLAME</span></div>`;
   if(rm){Film.state('');Film.mw(750,750);Film.on('room',{fade:500,z:.3,zFrom:0,zMs:6500,exp:[1,0],alarm:[0,0]})}
   camTo({x:2260,y:450,w:600},2600);
   later(900,()=>{ann('am','EXH SPREAD HIGH');sfx('tick');if(rm)Film.state('warn')});
   later(1900,()=>{ann('rd','EXH SPREAD HI-HI');if(rm){Film.state('hihi');Film.set('room',{alarm:[.35,700]})}amb({plant:.5,wind:.15,tension:.5,heart:1});sfx('tick')});
   later(2950,()=>{if(rm){Film.state('trip');Film.set('room',{alarm:[1,500]})}else root.classList.add('flash');const r=svg.querySelector('#gt2rot');r.classList.add('off','alarm');sfx('powerdown');amb({wind:.14});if(!rm){sfx('boom');shake();sparks(2420,600)}svg.querySelector('#pl2').style.display='none';
     root.querySelectorAll('.ann span').forEach((e,i)=>{if(!i)return;if(!rm)e.className='rd';else if(i===4){e.className='am';e.textContent='FLAME OUT'}});ann('rd','TURBINE TRIP');
     caption('','','',0)}); // the turbine runs down and the room goes quiet: the word is Kendrick's
   later(4350,()=>{ovr.insertAdjacentHTML('beforeend',`<div class="slam${rm?' fm':''}"><b>GT-2 TRIPPED</b><span>250 MW GONE IN SECONDS</span></div>`)});
   if(!rm){later(3350,()=>{shake();sparks(2380,570)});later(3800,()=>{sparks(2460,620)})}
   later(3300,()=>{setHud({out:[750,500,1400],red:1,dem:[0,738],v:'co'});if(rm)Film.mw(750,500,1400)});
   // 2×1 combined cycle: without GT-2 there is less steam, so ST-1 comes down too. About 375 MW is this scenario's estimate.
   later(8100,()=>{setHud({out:[500,375,2700],red:1,dem:[0,738],v:'co'});if(rm){Film.state('trip steam');Film.mw(500,375,2700)}count($h('h-clock'),197,205,2700,m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' AM');const e=ovr.querySelector('.slam');if(e)e.innerHTML='<b>ST-1 LOSES STEAM</b><span>MINUTES LATER: ABOUT 375 MW LEFT</span>'});
   later(3700,()=>{svg.querySelectorAll('#lines .pw').forEach((p,i)=>i%2&&p.classList.add('off'))});
   later(11000,()=>{ovr.innerHTML='';setHud(null);camTo({x:150,y:280,w:1500},3200);});
   if(rm)shots([{at:11000,k:'crossing',o:{fade:1700,z:.5,zFrom:.1,zMs:14000,...NT,cars:[0,0]},fb:'city',fo:{z:.12,zFrom:.5,zMs:26000,lit:[1.05,0],exp:[.78,0]}}, // the same places at night: everything still works
     {at:21200,k:'oxygen',o:{fade:1200,z:.7,zFrom:.1,zMs:9000,lit:[1.2,0],exp:[.8,0],snow:[0,0]}}]);
   later(13000,()=>{if(rm&&film('city')){Film.dark(true);Film.set('city',{exp:[.72,3000]});tune('crossing',{exp:[.6,3000]})}
     ovr.innerHTML=`<div class="imp"><div style="animation-delay:1.2s"><small>Time to restore</small><b>31 hours</b></div><div style="animation-delay:3.9s"><small>Estimated replacement power</small><b id="money">$0</b><span>gross value of the lost generation<br>375 MW × 31 h × $210/MWh</span></div></div>`;
     later(1200,()=>sfx('low'));later(3900,()=>{sfx('low');count(root.querySelector('#money'),0,2441250,3600,v=>'$'+v.toLocaleString())})});
   later(21300,()=>{const e=ovr.querySelector('.imp');if(e){e.style.transition='opacity .6s';e.style.opacity=0}if(window.Film)Film.dark(false);if(rm&&film('city')){Film.set('city',{exp:[.86,1500]})}setHud(null);
     caption(NIGHT,'The valley stays on.','No home loses power. The cooperative buys what is missing.',300);later(4300,()=>caption())})},
 ()=>{base();lights(.95);root.classList.add('flash');setCam({x:2150,y:300,w:1000});setHud(null);svg.querySelector('#pl2').style.display='none';rotors(true);svg.querySelector('#gt2rot').classList.add('off');
   if(film('room')){Film.state('trip steam');Film.mw(375,375);Film.on('room',{fade:700,z:.42,zFrom:.3,zMs:18000,exp:[.3,0],alarm:[0,0]})} // the data was in the historian: the chart hangs in the dark control room
   amb({wind:.3,tension:.4,heart:1});
   caption('The investigation','The warning was there for three weeks.','The data was in the historian. Nobody owned the risk.',800);
   ovr.innerHTML=`<div class="trend fu" style="animation-delay:1.4s"><svg viewBox="0 0 700 290">
   <g transform="translate(2,2)"><rect x="5" y="0" width="7" height="15" rx="3.5" fill="none" stroke="#FF5A4F" stroke-width="2"/><circle cx="8.5" cy="18" r="5.5" fill="#FF5A4F"/><line x1="8.5" y1="6" x2="8.5" y2="16" stroke="#FF5A4F" stroke-width="2.5"/></g>
   <text x="24" y="18" font-size="15" font-family="Poppins" font-weight="700" fill="#FF5A4F" letter-spacing="1.5">TEMPERATURE</text><text x="152" y="18" fill="#D9D9DB" font-size="14" font-family="Poppins">GT-2 exhaust temperature spread, in °F</text>
   <line x1="40" y1="250.0" x2="690" y2="250.0" stroke="#ffffff" stroke-opacity=".07"/><text x="33" y="254.5" text-anchor="end" fill="#A9A9AD" font-size="12" font-family="Poppins">20°</text><line x1="40" y1="204.3" x2="690" y2="204.3" stroke="#ffffff" stroke-opacity=".07"/><text x="33" y="208.8" text-anchor="end" fill="#A9A9AD" font-size="12" font-family="Poppins">40°</text><line x1="40" y1="158.6" x2="690" y2="158.6" stroke="#ffffff" stroke-opacity=".07"/><text x="33" y="163.1" text-anchor="end" fill="#A9A9AD" font-size="12" font-family="Poppins">60°</text><line x1="40" y1="112.9" x2="690" y2="112.9" stroke="#ffffff" stroke-opacity=".07"/><text x="33" y="117.4" text-anchor="end" fill="#A9A9AD" font-size="12" font-family="Poppins">80°</text><line x1="40" y1="250" x2="690" y2="250" stroke="#6F7073"/><line x1="40" y1="78" x2="40" y2="250" stroke="#6F7073"/><text x="14" y="170" transform="rotate(-90 14 170)" text-anchor="middle" fill="#A9A9AD" font-size="12" font-family="Poppins">°F</text><line x1="177" y1="250" x2="177" y2="256" stroke="#6F7073"/><text x="177" y="272" text-anchor="middle" fill="#A9A9AD" font-size="12" font-family="Poppins" font-weight="400">Jan 6</text><line x1="300" y1="250" x2="300" y2="256" stroke="#6F7073"/><text x="300" y="272" text-anchor="middle" fill="#D9A23B" font-size="12" font-family="Poppins" font-weight="700">Jan 13</text><line x1="423" y1="250" x2="423" y2="256" stroke="#6F7073"/><text x="423" y="272" text-anchor="middle" fill="#A9A9AD" font-size="12" font-family="Poppins" font-weight="400">Jan 20</text><line x1="547" y1="250" x2="547" y2="256" stroke="#6F7073"/><text x="547" y="272" text-anchor="middle" fill="#A9A9AD" font-size="12" font-family="Poppins" font-weight="400">Jan 27</text><line x1="670" y1="250" x2="670" y2="256" stroke="#6F7073"/><text x="670" y="272" text-anchor="middle" fill="#FF5A4F" font-size="12" font-family="Poppins" font-weight="700">Feb 3</text>
   <line x1="40" y1="204.3" x2="690" y2="204.3" stroke="#D9A23B" stroke-dasharray="6 6"/><text x="48" y="197.3" fill="#D9A23B" font-size="13" font-family="Poppins">Alarm limit 40°F</text>
   <line x1="40" y1="90" x2="690" y2="90" stroke="#C8322C" stroke-dasharray="6 6"/><text x="48" y="83" fill="#FF5A4F" font-size="13" font-family="Poppins">Trip limit 90°F</text>
   <path d="M40 250 L200 246 L300 236 L380 222 L450 200 L520 172 L580 140 L630 112 L670 90" fill="none" stroke="#F5F3EF" stroke-width="4" stroke-dasharray="900" stroke-dashoffset="900" style="animation:draw 3.5s 1.8s forwards"/>
   <circle cx="300" cy="236" r="9" fill="#D9A23B" class="fu" style="animation-delay:4.2s"/><text x="286" y="226" text-anchor="end" fill="#D9A23B" font-size="15" font-family="Poppins" font-weight="600" class="fu" style="animation-delay:4.2s">P · detectable · 26°F</text>
   <circle cx="670" cy="90" r="9" fill="#C8322C" class="fu" style="animation-delay:5.2s"/><text x="606" y="112" text-anchor="end" fill="#FF5A4F" font-size="15" font-family="Poppins" font-weight="600" class="fu" style="animation-delay:5.2s">F · trip · 90°F</text>
   <path d="M300 58 H670 M300 52 V64 M670 52 V64" stroke="#6E93B3" stroke-width="2" fill="none" class="fu" style="animation-delay:5.8s"/><text x="485" y="48" text-anchor="middle" fill="#8FB4D6" font-size="15" font-family="Poppins" class="fu" style="animation-delay:5.8s">21 days to act. Nobody did.</text></svg></div>`;
   later(9000,()=>{const tr=ovr.querySelector('.trend');if(tr){tr.style.animation='none';void tr.offsetWidth;tr.style.transition='opacity .6s';tr.style.opacity=0}ovr.insertAdjacentHTML('beforeend',`<div class="stats" style="position:absolute;top:16cqh;left:5cqw;right:5cqw;max-width:1200px">${[['11','forced outages'],['6.8%','EFOR · target 3%'],['62%','of work was reactive'],['41%','schedule compliance'],['$9.4M','replacement power']].map((x,i)=>`<div class="fu" style="animation-delay:${i*.25}s;background:rgba(20,20,22,.88)"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`);sfx('tick')})},
 // IV · the diagnosis
 ()=>{base();amb({plant:.25,wind:.15});chapter('IV','The diagnosis');lights(.95);setCam({x:2200,y:470,w:880});setHud(null);crowd();
   caption('The diagnosis','The problem is not effort.','',600);
   later(3900,()=>caption('The diagnosis','It is direction.','Everyone works hard. Nobody works on the same risk, until the decisions connect.',0));
   later(8200,()=>{cap.classList.remove('on');cap.querySelector('.l').textContent='';cap.querySelector('.s').textContent='';$h('cdim').classList.add('on');title('Risk-Driven Reliability','Understanding risk is essential<br>to delivery protection.',[]);sfx('fanfare')})},
 // V · the method — ARA
 ()=>{base();amb({plant:.35,hum:.2});chapter('V','The method');lights(.95);setCam({x:1990,y:260,w:1560});setHud(null);halos(true);
   caption('Nobody owned the risk → 1 · Asset Risk Analysis','Where is the risk?','Consequence × Probability = Risk Priority Number. Four assets can stop the delivery. Which one first? <b style="color:#F5F3EF">That will be your first job.</b>',600)},
 // RCM
 ()=>{base();lights(.95);setCam({x:2560,y:250,w:1120});camTo({x:2600,y:240,w:1080},12000);setHud(null);tags(true);
   caption('The warning was detectable → 2 · Reliability-Centered Maintenance','What is worth doing about it?','For every failure mode, the right task: watch it, replace it, test it, or let it run. Here on ST-1 and the cooling tower.',600)},
 // P&S
 ()=>{base();lights(.95);setCam({x:1990,y:300,w:1500});camTo({x:1950,y:330,w:1450},12000);setHud(null);tokens(true);
   caption('There were 21 days → 3 · Planning & Scheduling','Is the work ready, and done on time?','',600);
   const jobs=[['GT-2 · borescope + liner kit',92],['HRSG-1 · drum-level calibration',88],['BFP-1A · vibration route',95],['GSU-2 · bushing thermography',70,'Key blocker: outage window'],['ST-1 · overspeed trip test',86]];
   ovr.innerHTML=`<div class="board fu" style="animation-delay:.8s"><h4>Next week · work packages</h4>${jobs.map((j,i)=>`<div class="jr"><span>${j[0]}${j[2]?`<em>${j[2]}</em>`:''}</span><div class="bar"><i data-w="${j[1]}" style="background:${j[1]>=85?'#5E9E78':'#D9A23B'}"></i></div><b>${j[1]}%</b></div>`).join('')}
   <h4 style="margin-top:16px">Mechanical capacity loaded</h4><div class="bar" style="height:14px"><i data-w="100" id="capb" style="background:#6E93B3"></i></div><div class="sm" id="capt" style="color:#A9A9AD">0%</div></div>`;
   later(1400,()=>ovr.querySelectorAll('.jr i').forEach((x,i)=>later(i*450,()=>{x.style.width=x.dataset.w+'%';sfx('tick')})));
   later(4200,()=>{root.querySelector('#capb').style.width='100%';count(root.querySelector('#capt'),0,105,1800,v=>v+'% · scheduled slightly above capacity')});
   later(5600,()=>caption('There were 21 days → 3 · Planning & Scheduling','Is the work ready, and done on time?','Package to ≥85% readiness, find the key blocker, rank by risk, load the week by capacity.',0))},
 // VI · rewind: travel back three weeks
 ()=>{base();amb({tension:.5,wind:.35,heart:1});chapter('VI','Rewind');
   lights(.95);setCam({x:150,y:280,w:1500});svg.querySelector('#gt2rot').classList.add('off');svg.querySelector('#pl2').style.display='none';svg.querySelectorAll('#lines .pw').forEach((p,i)=>i%2&&p.classList.add('off'));
   setHud({clock:'Feb 4 · 10:17 AM',only:1,out:[375,750,1900]});
   caption('Capacity restored after 31 hours · Lost generation: $2,441,250, gross estimate','One cracked liner. What if we could go back?','',200,2);
   if(film('room')&&film('city')){Film.state('trip steam');Film.mw(375,750,1900);later(1500,()=>Film.state(''));Film.on('room',{fade:500,z:.2,zFrom:.12,zMs:5000,exp:[1,0],alarm:[0,0]})} // it is day outside: the room has no windows
   const T1=3000,TT=4400,T2=T1+TT,T3=T2+2700,T4=T3+1100;
   later(T1,()=>{if(window.Film)Film.off(350);caption('','','',0);root.classList.remove('flash');root.classList.add('warp');sfx('warp');sfx('riser');
     const W=['EST. $2,441,250','31 HOURS','375 MW LOST','3:17 AM · TRIP','ALARM','EXHAUST SPREAD ↑','CRACKED LINER','NOBODY OWNED THE RISK'];
     ovr.innerHTML=`<div class="tt${LITE?' lite':''}"><div class="ttr"></div><div class="ttm"></div><div class="ttg">${(LITE?[0,1,2]:[0,1,2,3]).map(i=>`<i style="animation-delay:${i*(LITE?.4:.3)}s"></i>`).join('')}</div>
       <div class="ttv">${W.map((w,i)=>`<span style="top:${[16,74,30,84,22,66,40,78][i]}%;animation-delay:${.25+i*.45}s">${w}</span>`).join('')}</div>
       <svg class="ttc" viewBox="-50 -50 100 100"><circle r="46" fill="none" stroke="#fff" stroke-width="2.5"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<line x1="0" y1="-40" x2="0" y2="-45" stroke="#fff" stroke-width="2" transform="rotate(${i*30})"/>`).join('')}<line class="hh" x1="0" y1="0" x2="0" y2="-24" stroke="#fff" stroke-width="4" stroke-linecap="round"/><line class="mh" x1="0" y1="0" x2="0" y2="-36" stroke="#FF6A5F" stroke-width="2.5" stroke-linecap="round"/></svg>
       <div class="ttd" id="ttd">FEB 3</div><div class="ttl">◀◀ REWIND</div></div>`;
     if(LITE)later(TT-150,()=>setCam({x:2150,y:300,w:1100}));else camTo({x:2150,y:300,w:1100},TT-300);
     const D=['FEB 3','FEB 2','FEB 1','JAN 31','JAN 30','JAN 29','JAN 28','JAN 27','JAN 26','JAN 25','JAN 24','JAN 23','JAN 22','JAN 21','JAN 20','JAN 19','JAN 18','JAN 17','JAN 16','JAN 15','JAN 14','JAN 13'];
     D.forEach((d,i)=>{const k=i/(D.length-1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;later(300+(TT-700)*e,()=>{const el=root.querySelector('#ttd');if(!el)return;el.textContent=d;el.classList.remove('f');void el.offsetWidth;el.classList.add('f');$h('h-clock').textContent=d[0]+d.slice(1,3).toLowerCase()+d.slice(3);if(i%3===0)sfx('tick')})})});
   later(T2,()=>{sfx('boom');shake();root.classList.remove('warp');svg.querySelector('#gt2rot').classList.remove('off','alarm');svg.querySelector('#pl2').style.display='';svg.querySelectorAll('#lines .pw').forEach(p=>p.classList.remove('off'));lights(.95);
     setHud({clock:'Jan 13',only:1,out:[0,750]});amb({plant:.45,hum:.2,city:.3});
     ovr.innerHTML=`<div class="wht"></div><div class="arr"><small>THREE WEEKS EARLIER</small><b>JANUARY 13</b><i></i><span>The warning has just appeared.</span></div>`;later(500,()=>sfx('warm'));
     if(film('plant'))Film.on('plant',{fade:700,z:.62,zFrom:.3,zMs:16000,exp:[.75,0],snow:[.6,0]})}); // the same plant, and it runs
   later(T3,()=>{ovr.innerHTML='';caption('Same plant. Same warning. Different decisions.','This time, the crew sees it coming.','',0)});
   const steps=[['op','January 13','Operator','Sees the spread rise. Raises the work request.'],['re','January 14','Reliability Engineer','Ranks the risk. Triggers the inspection.'],['pl','January 20','Planner','Liner kit, borescope, permits: 92% ready.'],['su','January 25','Maintenance Supervisor','Books the low-demand window, 1–7 AM.'],['te','January 26','Technician','Replaces the cracked liner. Reports what was found.']];
   later(T4,()=>{ovr.innerHTML=`<div class="tl">${steps.map(x=>`<div class="st" id="st-${x[0]}">${role(x[0])}<div><b>${x[1]} · ${x[2]}</b><span>${x[3]}</span></div></div>`).join('<i class="ar">→</i>')}</div>`;
     steps.forEach((x,i)=>later(600+i*1700,()=>{const e=root.querySelector('#st-'+x[0]);if(e)e.classList.add('on');sfx('tick')}))});
   later(T4+600+5*1700+900, // "And on February third"
     ()=>{
     if(film('room')&&film('city')){ovr.innerHTML='';Film.state('');Film.mw(750,750);Film.on('room',{fade:900,z:.3,zFrom:0,zMs:6500,exp:[1,0],alarm:[0,0]}); // same room, same minute, same frame: nothing on the screens

       // the last picture: the father asleep and his machine. The camera goes to the green light, the room darkens around it, the light and the breath go on into the next scene
       shots([{at:2950,k:'hospital',o:{fade:700,z:.5,zFrom:.1,zMs:5000,...NT},fb:'city',fo:{z:.12,zFrom:.3,zMs:22000,lit:[1.05,0],exp:[.9,0],snow:[1,0]}}, // its lights are on too
         {at:4950,k:'oxygen',o:{...HERO,fade:1200,z:1,zFrom:0,zMs:10500,lit:[1.2,0],exp:[.86,0],snow:[0,0]},fb:'city',fo:{f:undefined,d:undefined,z:.04,zFrom:.42,zMs:22000,lit:[1.05,0],exp:[1,0],snow:[1,0]},then:()=>setHud(null)}]);
       later(10000,()=>['oxygen','city'].forEach(k=>tune(k,{exp:[k==='oxygen'?.05:.2,4200]})))}
     setHud({clock:'3:17 AM',dem:[0,738],out:[0,750],v:'co'});camTo({x:150,y:280,w:1500},3000);amb({city:.2,plant:.2,hum:.1});
     caption('February 3 · 3:17 AM','Nothing happens.','',3150,2);later(4750,()=>{caption('February 3 · 3:17 AM','That is what delivery protection looks like.','',0,2);amb({wind:.06})});later(10200,()=>caption())})},
 // benefits
 ()=>{base();lights(.95);svg.querySelector('#dawn').setAttribute('opacity',.7);amb({city:.4,plant:.3});setCam({x:1990,y:240,w:1600});setHud(null);$h('cdim').classList.add('on');
   const rows=[['Forced outage rate (EFOR)','6.8%','2.9%',68,29],['Reactive work','62%','30%',62,30],['Schedule compliance','41%','88%',41,88],['Replacement power bought','$9.4M','$1.8M',94,18]];
   ovr.innerHTML=`<div style="width:100%;max-width:1100px"><div class="kick fu">What changes</div><div class="h1 fu" style="animation-delay:.3s">From firefighting to delivery protection.</div>
   <div class="ba">${rows.map((r,i)=>`<div class="fu" style="animation-delay:${.9+i*.5}s"><span>${r[0]}</span><div class="bb"><i class="b0" style="width:${r[3]}%"></i><em>${r[1]}</em></div><div class="bb"><i class="b1" data-w="${r[4]}"></i><em>${r[2]}</em></div></div>`).join('')}</div>
   <p class="sm fu" style="animation-delay:3.4s;color:#A9A9AD">Top bar: last winter. Bottom bar: Bonneville’s 2028 targets. Simulated plant data for this workshop.</p></div>`;
   rows.forEach((r,i)=>later(1500+i*500,()=>{const x=ovr.querySelectorAll('.b1')[i];x.style.width=x.dataset.w+'%';sfx('tick')}))},
 // who is guiding the room: VisualK (neon "who we are" format)
 ()=>{base();amb({plant:.3,city:.25});setHud(null);
   const A=[['#62d6ff','Power generation plants','Fleet and plant level','<path d="M8 54h48M12 54V34l12-6v26M24 54V22h12v32M36 54V30l8 4 8-4v24"/><path d="M27 22V10h6v12"/><path d="M30 7c-2-2 2-3 0-5M40 20c3-1 2-4 5-4s3 3 6 2"/><path d="M28 34h4M28 42h4"/>'],
     ['#f26a22','Combined cycle','Gas turbine · HRSG · Steam turbine','<path d="M6 30h8l14-8v28l-14-8H6z"/><path d="M28 28h8v16h-8M36 32h6l6-6V10h8v44H42v-8h-6"/><path d="M46 20h12M46 30h12M46 40h12"/><g class="spin" style="--o:17px 36px"><path d="M17 31v10M12 36h10"/></g>'],
     ['#35a862','Renewables','Solar · Wind · Hydro','<path d="M22 56V26"/><g class="spin" style="--o:22px 26px"><path d="M22 26V8M22 26l15 10M22 26L7 36"/></g><circle cx="22" cy="26" r="2.5"/><path d="M36 56l6-16h16l-6 16zM44 40l-3 16M51 40l-3 16M39 48h17"/><circle cx="50" cy="16" r="6"/><path d="M50 5v3M50 24v3M39 16h3M58 16h3M42 8l2 2M58 8l-2 2"/>'],
     ['#f3a817','Diesel engines','Reciprocating gensets','<rect x="10" y="26" width="30" height="20" rx="2"/><path d="M14 26V16h6v10M22 26V16h6v10M30 26V16h6v10M14 12h22"/><circle cx="50" cy="36" r="9"/><path d="M40 36h1M50 31v10M45 36h10"/><path d="M8 52h50M16 46v6M34 46v6M50 45v7"/>'],
     ['#1fa0b5','Facilities','Buildings and balance of plant','<path d="M8 56h48M12 56V20l20-10 20 10v36"/><path d="M20 28h6v6h-6zM38 28h6v6h-6zM20 40h6v6h-6zM38 40h6v6h-6z"/><path d="M29 56V44h6v12"/>'],
     ['#62d6ff','Transmission and distribution','Lines · towers · transformers','<path d="M24 56l6-44h4l6 44M26 40h12M27.500 30h9M18 20h28M22 28h20"/><path d="M18 20v4M46 20v4M22 28v4M42 28v4M28 40l8-10M36 40l-8-10"/><path d="M2 24c6 6 10 6 16 0M46 24c6 6 10 6 16 0"/>'],
     ['#e5262e','Substations','GSU transformers · breakers','<rect x="16" y="30" width="32" height="22" rx="2"/><path d="M22 30V18M32 30V18M42 30V18M19 18h6M29 18h6M39 18h6M22 14v-4M32 14v-4M42 14v-4M6 10h52"/><path d="M48 36h6v12h-6M22 38h20M22 44h20M12 56h40"/><path d="M31 22l-2 4h4l-2 4"/>']];
   neo(`<div class="nkb fu">WHO WE ARE <span>Your guides today</span></div><div class="nev fu" style="animation-delay:.2s">POWERGEN 2027<small>PGU201 · Room 250A</small></div>
   <img src="logo.png" alt="VisualK" class="fu" style="animation-delay:.3s;position:absolute;left:96px;top:156px;height:120px">
   <div class="fu" style="animation-delay:.7s;position:absolute;left:560px;top:132px;display:flex;gap:56px">
     <div><h2 style="margin:0;font-weight:800;font-size:104px;line-height:.9;color:#fff;text-shadow:0 0 22px rgba(98,214,255,.55)"><span data-n="23">0</span>+</h2><b class="C" style="font-size:30px;color:#b8cbdb">years of operation</b></div>
     <div><h2 style="margin:0;font-weight:800;font-size:104px;line-height:.9;color:#f3a817;text-shadow:0 0 22px rgba(243,168,23,.6)"><span data-n="98">0</span>+</h2><b class="C" style="font-size:30px;color:#b8cbdb">power plants supported</b><div class="C" style="font-weight:600;font-size:25px;line-height:1.1;color:#f3a817">Most of them in Central America and the Caribbean</div></div></div>
   <p class="fu" style="animation-delay:1.1s;position:absolute;left:96px;top:326px;margin:0;font:500 30px Barlow,sans-serif;color:#eef3f7">Reliability and asset management for power generation: strategy, processes and solution implementation.</p>
   <div class="nch cy fu" style="animation-delay:1.4s;position:absolute;left:96px;top:384px">${['RCM','EAM','CMMS','APM','MRO','Risk Analysis','Planning & Scheduling'].map(x=>`<b>${x}</b>`).join('')}</div>
   <div class="C fu" style="animation-delay:1.8s;position:absolute;left:96px;top:462px;font-weight:700;font-size:30px;color:#93a8bb">The assets we protect</div>
   <div class="nas" style="top:524px">${A.map((x,i)=>`<div class="fu" style="--k:${x[0]};animation-delay:${2+i*.18}s"><div class="rg"><svg viewBox="0 0 64 64">${x[3]}</svg></div><b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>
   <div class="ntk" style="top:838px;height:156px">
     <div class="oc fu" style="animation-delay:3.4s"><i style="width:300px;height:120px;line-height:120px"><img src="logos/octave.png" alt="Octave" onerror="this.replaceWith(document.createTextNode('Octave'))"></i><div><small>ENTERPRISE ASSET MANAGEMENT</small><b>PowerGen Edition for Octave Attune EAM</b><p>An EAM edition built around generation assets.</p></div></div>
     <div class="fu" style="animation-delay:3.7s"><i style="width:170px;height:84px;line-height:84px"><img src="logos/verusen.png" alt="Verusen" onerror="this.replaceWith(document.createTextNode('Verusen'))"></i><div><small>MRO CONTROL</small><b>Verusen</b><p>The part on the shelf when the work is ready.</p></div></div>
     <div class="mn fu" style="animation-delay:3.9s">${[['emaint','eMaint'],['infor','Infor']].map(x=>`<i style="width:120px;height:46px;line-height:46px;font-size:16px"><img src="logos/${x[0]}.png" alt="${x[1]}" style="inset:6px 10px;width:calc(100% - 20px);height:calc(100% - 12px)" onerror="this.replaceWith(document.createTextNode('${x[1]}'))"></i>`).join('')}</div></div>`);
   later(900,()=>ovr.querySelectorAll('[data-n]').forEach(e=>count(e,0,+e.dataset.n,1500,v=>v)));
   A.forEach((x,i)=>later(2100+i*180,()=>sfx('tick')));later(300,()=>sfx('whoosh'));later(3500,()=>sfx('chime'))},
 // where we work from
 ()=>{base();amb({plant:.25,city:.3,hum:.15});setHud(null);
   const H=[1430,430],M={"c":{"Canada":"M969,-40L976,-36L1002,-34L1019,-31L1016,-8L1021,19L1033,48L1056,73L1068,64L1077,38L1069,-4L1057,-18L1083,-31L1091,-40L1371,-40L1371,-40L1377,-33L1402,-26L1413,-17L1419,6L1431,9L1437,19L1439,49L1427,58L1416,67L1390,76L1370,97L1343,101L1309,95L1286,95L1269,97L1256,115L1236,125L1213,157L1195,178L1209,174L1234,144L1267,124L1291,121L1305,133L1290,149L1295,174L1300,192L1320,203L1346,200L1362,174L1363,191L1374,199L1354,214L1319,227L1303,236L1286,252L1274,250L1273,231L1301,213L1275,214L1258,217L1247,204L1247,173L1240,166L1230,170L1225,164L1213,181L1208,199L1202,209L1195,213L1190,214L1189,219L1160,219L1136,220L1129,224L1112,240L1110,241L1105,250L1090,250L1075,250L1068,253L1070,258L1072,264L1071,266L1051,277L1035,280L1016,292L1012,292L1007,288L1005,285L1005,283L1009,276L1016,264L1021,251L1018,232L1014,212L998,201L1000,197L998,194L993,194L990,191L989,185L986,188L982,187L983,185L979,183L978,176L965,169L953,161L937,152L922,144L908,150L903,151L884,144L871,147L856,140L840,136L829,135L824,131L821,118L815,118L815,127L783,127L729,127L675,127L628,127L580,127L534,127L486,127L470,127L423,127L378,127L378,127L376,127L346,103L334,92L306,82L297,60L299,44L279,33L276,12L257,-8L257,-22L266,-35L266,-40L969,-40ZM1440,70L1431,86L1421,107L1431,99L1442,104L1436,113L1450,119L1458,113L1473,121L1469,139L1480,134L1482,147L1486,162L1480,182L1473,183L1462,179L1466,160L1461,157L1443,177L1434,176L1445,165L1430,159L1413,161L1382,160L1380,153L1389,145L1383,138L1396,124L1412,85L1422,71L1436,62L1443,63ZM223,-1L238,-3L233,27L247,48L240,48L231,36L225,24L217,16L214,4L215,-5ZM368,139L360,142L334,131L329,123L315,114L312,107L296,103L290,89L291,84L308,89L318,93L332,95L338,104L346,115L361,125ZM1299,106L1305,104L1325,110L1341,120L1342,124L1334,125L1314,117ZM1307,173L1313,185L1324,188L1339,187L1331,196L1325,198L1305,188L1301,180Z","United States of America":"M378,127L423,127L470,127L486,127L534,127L580,127L628,127L675,127L729,127L783,127L815,127L815,118L821,118L824,131L829,135L840,136L856,140L871,147L884,144L903,151L908,150L922,144L937,152L953,161L965,169L978,176L979,183L983,185L982,187L986,188L989,185L990,191L993,194L998,194L1000,197L998,201L1014,212L1018,232L1021,251L1016,264L1009,276L1005,283L1005,285L1007,288L1012,292L1016,292L1035,280L1051,277L1071,266L1072,264L1070,258L1068,253L1075,250L1090,250L1105,250L1110,241L1112,240L1129,224L1136,220L1160,219L1189,219L1190,214L1195,213L1202,209L1208,199L1213,181L1225,164L1230,170L1240,166L1247,173L1247,204L1258,217L1260,224L1244,235L1227,242L1211,249L1202,262L1200,266L1200,278L1205,289L1211,290L1210,282L1214,287L1213,293L1202,296L1195,296L1183,299L1176,300L1167,301L1154,307L1177,303L1182,307L1160,314L1150,314L1150,311L1145,317L1150,318L1147,333L1135,348L1134,343L1131,342L1125,337L1129,348L1132,352L1133,359L1128,367L1119,383L1117,382L1122,369L1114,361L1112,344L1109,353L1113,366L1102,363L1113,369L1114,388L1118,389L1120,396L1122,416L1112,430L1096,436L1085,447L1078,448L1070,455L1067,461L1050,474L1041,482L1034,494L1031,507L1034,519L1039,535L1046,548L1046,555L1054,576L1053,588L1053,595L1049,605L1044,608L1036,605L1034,598L1028,594L1019,579L1012,565L1010,558L1013,546L1008,536L996,521L990,518L974,527L971,526L964,517L954,513L936,515L922,513L910,514L903,517L906,522L906,529L909,533L906,535L900,533L894,536L883,535L871,526L857,528L846,524L836,525L823,529L808,543L793,551L784,559L781,567L780,579L781,588L784,594L778,594L767,590L754,585L750,577L747,564L737,554L732,544L724,531L713,524L700,524L690,539L677,533L669,528L665,518L659,508L650,500L642,494L636,488L609,488L609,495L596,495L565,495L529,482L505,473L507,470L487,472L469,473L466,464L456,453L448,450L447,445L438,444L432,439L417,437L413,434L412,423L396,404L383,376L384,372L377,365L364,348L362,332L354,320L357,303L357,285L352,269L358,248L360,228L362,208L359,177L354,157L349,146L351,142L374,150L382,172L386,166L384,147ZM266,-40L266,-35L257,-22L248,-32L236,-40L266,-40Z","Haiti":"M1186,699L1187,708L1186,715L1182,718L1186,723L1186,727L1175,724L1168,725L1158,724L1151,727L1142,722L1144,717L1158,719L1170,720L1176,717L1169,710L1169,703L1159,701L1162,696L1172,697Z","Dominican Rep.":"M1186,727L1186,723L1182,718L1186,715L1187,708L1186,699L1188,696L1200,696L1209,701L1213,700L1216,706L1225,706L1224,711L1231,712L1239,718L1233,724L1226,721L1219,722L1213,721L1210,724L1204,725L1202,721L1197,723L1190,735L1186,732Z","Bahamas":"M1071,578L1078,576L1089,577L1089,581L1072,584ZM1090,573L1102,581L1099,594L1096,591L1097,582L1090,575ZM1083,605L1088,606L1094,620L1094,631L1090,631L1086,621L1080,616Z","Mexico":"M469,473L487,472L507,470L505,473L529,482L565,495L596,495L609,495L609,488L636,488L642,494L650,500L659,508L665,518L669,528L677,533L690,539L700,524L713,524L724,531L732,544L737,554L747,564L750,577L754,585L767,590L778,594L784,594L778,609L775,622L774,645L773,653L775,662L780,671L783,684L794,696L798,706L804,714L820,718L827,725L841,721L853,719L865,716L875,713L885,706L888,697L890,683L892,678L903,673L920,669L934,670L943,668L947,672L947,680L938,690L934,700L937,703L935,711L931,724L927,719L924,720L921,720L915,730L912,728L910,729L910,731L896,731L881,731L881,740L874,740L880,746L886,750L887,753L890,754L890,760L869,760L862,773L864,776L862,780L862,785L844,767L836,762L823,758L814,759L801,765L793,767L782,762L770,759L756,752L744,749L726,742L713,734L709,729L700,728L684,723L677,715L660,706L652,695L649,687L654,686L652,681L656,676L656,670L651,663L649,656L644,647L630,630L614,617L606,606L593,599L590,595L592,584L584,580L575,571L571,559L563,557L553,548L546,539L545,533L537,520L531,506L531,498L520,491L515,492L506,487L503,494L506,503L507,517L513,525L524,537L527,541L529,543L532,549L534,548L538,560L542,565L546,571L556,580L561,596L566,604L570,612L571,621L578,622L585,630L590,637L590,640L583,647L581,647L576,636L566,626L555,618L547,614L547,601L545,591L537,586L526,578L524,580L520,576L511,571L501,561L502,560L509,561L515,554L515,546L503,533L494,528L488,517L482,505L475,490Z","Brazil":"M1163,1120L1162,1113L1166,1108L1167,1100L1185,1089L1198,1086L1200,1084L1214,1085L1221,1041L1222,1035L1219,1025L1212,1020L1212,1008L1221,1006L1224,1007L1225,1001L1216,1000L1215,990L1246,990L1251,985L1256,990L1259,999L1262,997L1271,1005L1283,1004L1286,1000L1298,996L1304,993L1306,987L1317,982L1316,979L1303,977L1301,967L1302,957L1294,953L1297,951L1309,953L1322,957L1326,953L1338,951L1355,945L1361,939L1359,935L1367,934L1371,938L1369,944L1374,947L1378,954L1373,960L1371,973L1375,981L1376,989L1386,996L1394,997L1395,994L1400,993L1407,990L1412,986L1421,987L1425,987L1434,988L1435,985L1432,982L1434,977L1440,979L1448,977L1457,980L1464,984L1469,979L1472,980L1474,984L1482,983L1488,977L1493,966L1502,951L1508,950L1511,959L1520,987L1529,989L1529,1000L1517,1013L1522,1018L1550,1021L1551,1036L1563,1026L1582,1032L1609,1041L1616,1051L1614,1059L1632,1054L1663,1063L1686,1062L1710,1075L1730,1093L1742,1098L1756,1098L1761,1103L1766,1120L1163,1120Z","Peru":"M1046,1120L1035,1114L1040,1107L1032,1092L1037,1081L1050,1071L1052,1077L1047,1081L1048,1087L1054,1085L1061,1087L1067,1095L1076,1089L1079,1078L1089,1064L1108,1058L1125,1041L1130,1031L1128,1019L1132,1018L1142,1025L1147,1033L1155,1037L1164,1053L1176,1055L1185,1051L1190,1054L1200,1052L1212,1060L1202,1076L1206,1076L1214,1085L1214,1085L1200,1084L1198,1086L1185,1089L1167,1100L1166,1108L1162,1113L1163,1120L1046,1120Z","Colombia":"M1262,997L1259,999L1256,990L1251,985L1246,990L1215,990L1216,1000L1225,1001L1224,1007L1221,1006L1212,1008L1212,1020L1219,1025L1222,1035L1221,1041L1214,1085L1206,1076L1202,1076L1212,1060L1200,1052L1190,1054L1185,1051L1176,1055L1164,1053L1155,1037L1147,1033L1142,1025L1132,1018L1128,1019L1121,1015L1113,1010L1109,1013L1095,1011L1092,1004L1089,1004L1073,995L1071,990L1077,989L1076,981L1080,975L1087,974L1094,964L1100,956L1094,952L1097,943L1094,929L1097,924L1095,911L1088,902L1090,895L1095,896L1098,891L1095,882L1097,879L1105,880L1117,869L1123,867L1123,862L1126,848L1135,841L1145,840L1146,837L1159,838L1171,830L1177,827L1185,819L1190,820L1195,824L1192,830L1181,832L1177,840L1171,845L1167,851L1165,862L1160,872L1169,873L1171,880L1174,884L1175,890L1173,896L1174,899L1178,901L1182,906L1202,905L1211,907L1222,920L1229,919L1240,919L1249,918L1255,920L1252,929L1248,934L1247,946L1250,956L1255,961L1255,964L1247,972L1253,976L1257,981Z","Panama":"M1097,879L1095,882L1098,891L1095,896L1090,895L1088,902L1083,898L1080,889L1083,885L1079,884L1076,879L1069,874L1062,875L1058,881L1052,885L1049,885L1047,889L1055,897L1050,899L1048,902L1041,903L1038,893L1036,896L1031,895L1028,888L1021,887L1017,885L1010,885L1010,889L1008,887L1009,883L1010,880L1009,877L1012,875L1008,873L1008,867L1015,865L1020,871L1020,874L1026,875L1028,874L1032,878L1040,876L1047,872L1056,869L1061,864L1070,865L1070,867L1078,867L1085,870L1091,875Z","Costa Rica":"M1015,865L1008,867L1008,873L1012,875L1009,877L1010,880L1009,883L1008,887L999,883L996,880L998,877L997,873L993,869L987,866L981,864L980,860L976,857L977,861L974,865L970,861L965,859L963,856L963,851L965,846L961,844L965,841L967,839L977,843L981,841L986,842L989,845L993,846L997,843L1001,852L1007,858Z","Nicaragua":"M997,843L993,846L989,845L986,842L981,841L977,843L967,839L965,841L959,836L952,829L948,824L942,819L934,811L935,809L938,811L939,810L944,809L946,806L948,806L948,798L952,797L955,797L958,793L963,796L965,794L968,792L973,788L973,784L975,785L977,781L979,780L981,783L985,783L988,781L992,781L997,779L1000,777L1005,777L1004,779L1003,783L1005,788L1001,794L999,801L999,808L1000,812L1000,819L997,821L996,828L997,832L994,836L995,840Z","Honduras":"M1005,777L1000,777L997,779L992,781L988,781L985,783L981,783L979,780L977,781L975,785L973,784L973,788L968,792L965,794L963,796L958,793L955,797L952,797L948,798L948,806L946,806L944,809L939,810L936,805L932,804L933,797L931,795L927,794L920,796L920,794L915,791L912,788L907,787L910,783L909,779L910,776L918,772L925,765L927,766L930,763L934,763L936,764L938,763L946,765L953,764L958,763L960,761L965,762L969,763L973,762L976,761L983,763L986,764L991,767L995,770L1001,773Z","El Salvador":"M907,787L912,788L915,791L920,794L920,796L927,794L931,795L933,797L932,804L930,807L921,807L915,806L909,802L900,801L895,798L896,795L901,791L904,790L903,788Z","Guatemala":"M862,785L862,780L864,776L862,773L869,760L890,760L890,754L887,753L886,750L880,746L874,740L881,740L881,731L896,731L910,731L910,744L909,763L914,763L919,766L920,763L925,765L918,772L910,776L909,779L910,783L907,787L903,788L904,790L901,791L896,795L895,798L887,795L877,795L870,792Z","Belize":"M910,731L910,729L912,728L915,730L921,720L924,720L924,722L927,722L926,727L924,734L925,736L924,742L925,744L923,752L920,757L917,757L914,763L909,763L910,744Z","Venezuela":"M1359,935L1361,939L1355,945L1338,951L1326,953L1322,957L1309,953L1297,951L1294,953L1302,957L1301,967L1303,977L1316,979L1317,982L1306,987L1304,993L1298,996L1286,1000L1283,1004L1271,1005L1262,997L1257,981L1253,976L1247,972L1255,964L1255,961L1250,956L1247,946L1248,934L1252,929L1255,920L1249,918L1240,919L1229,919L1222,920L1211,907L1202,905L1182,906L1178,901L1174,899L1173,896L1175,890L1174,884L1171,880L1169,873L1160,872L1165,862L1167,851L1171,845L1177,840L1181,832L1192,830L1191,833L1182,835L1187,843L1187,851L1180,860L1186,873L1193,872L1196,860L1191,855L1190,843L1210,836L1208,828L1213,823L1219,835L1230,835L1240,844L1241,849L1255,849L1272,848L1281,855L1293,857L1302,852L1302,848L1322,847L1341,847L1327,851L1333,859L1345,860L1357,868L1360,881L1368,880L1374,884L1362,894L1360,899L1366,905L1362,908L1352,911L1352,918L1348,923Z","Guyana":"M1425,987L1421,987L1412,986L1407,990L1400,993L1395,994L1394,997L1386,996L1376,989L1375,981L1371,973L1373,960L1378,954L1374,947L1369,944L1371,938L1367,934L1359,935L1348,923L1352,918L1352,911L1362,908L1366,905L1360,899L1362,894L1374,884L1385,890L1394,900L1395,909L1401,909L1409,917L1415,922L1413,937L1403,941L1404,944L1401,953L1408,964L1413,964L1415,973Z","Suriname":"M1457,980L1448,977L1440,979L1434,977L1432,982L1435,985L1434,988L1425,987L1415,973L1413,964L1408,964L1401,953L1404,944L1403,941L1413,937L1415,922L1434,926L1436,923L1449,921L1466,926L1458,939L1459,950L1465,960L1462,966L1461,974Z","France":"M1502,951L1493,966L1488,977L1482,983L1474,984L1472,980L1469,979L1464,984L1457,980L1461,974L1462,966L1465,960L1459,950L1458,939L1466,926L1471,928L1483,931L1500,945Z","Ecuador":"M1128,1019L1130,1031L1125,1041L1108,1058L1089,1064L1079,1078L1076,1089L1067,1095L1061,1087L1054,1085L1048,1087L1047,1081L1052,1077L1050,1071L1058,1059L1055,1052L1049,1059L1039,1052L1043,1048L1040,1033L1045,1031L1048,1021L1054,1011L1053,1005L1062,1001L1073,995L1089,1004L1092,1004L1095,1011L1109,1013L1113,1010L1121,1015Z","Puerto Rico":"M1271,719L1279,721L1282,724L1278,728L1266,728L1257,729L1256,722L1258,719Z","Jamaica":"M1093,720L1104,721L1112,725L1115,730L1104,730L1099,733L1090,730L1081,724L1083,720L1089,719Z","Cuba":"M1019,640L1033,642L1045,642L1060,648L1066,654L1081,652L1086,656L1100,666L1110,674L1115,674L1124,677L1123,682L1135,683L1147,690L1145,694L1134,696L1124,697L1113,695L1090,697L1101,688L1094,683L1084,682L1079,677L1075,667L1066,668L1051,664L1047,660L1026,657L1020,654L1026,650L1011,649L1000,658L993,658L991,662L983,664L976,662L985,657L988,651L995,647L1003,644L1015,642Z","Trinidad and Tobago":"M1344,846L1353,844L1356,844L1356,856L1342,858L1340,857L1344,852Z"},"p":{"PR":[1274,721],"ATL":[985,450],"GT":[889,783],"SV":[909,798],"PA":[1062,874],"USA":[771,347],"CAR":[1181,669],"LAT":[1149,969]}},P=M.p,cls=n=>n==='United States of America'?'us':['Cuba','Haiti','Dominican Rep.','Jamaica','Bahamas','Puerto Rico','Trinidad and Tobago'].includes(n)?'cb':['Guatemala','El Salvador'].includes(n)?'of':['Canada','Greenland'].includes(n)?'':'la';
   const arc=(a,b,k,col,dl)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return `<path class="arc" pathLength="1" d="M${a[0]} ${a[1]}Q${Math.round(mx+dy*k)} ${Math.round(my-dx*k)} ${b[0]} ${b[1]}" style="color:${col};stroke:${col};animation-delay:${dl}s"/>`};
   const dot=(p,n,col,dl,dx,dy,an)=>`<g class="dot" style="animation-delay:${dl}s"><circle class="ring" cx="${p[0]}" cy="${p[1]}" r="12" stroke="${col}" style="animation-delay:${dl}s"/><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${col}" style="filter:drop-shadow(0 0 8px ${col})"/><text x="${p[0]+dx}" y="${p[1]+dy}" font-size="30" fill="#fff" text-anchor="${an||'start'}" style="paint-order:stroke;stroke:#0a1722;stroke-width:6px">${n}</text></g>`;
   neo(`<svg class="nmap" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${Object.keys(M.c).map(n=>`<path class="ld ${cls(n)}" d="${M.c[n]}"/>`).join('')}
     ${arc(H,P.ATL,.12,'#62d6ff',1.4)}${arc(H,P.PR,-.22,'#e5262e',1.7)}${arc(H,P.GT,-.16,'#35a862',2)}${arc(H,P.SV,-.24,'#35a862',2.3)}
     <text x="${P.USA[0]}" y="${P.USA[1]}" font-size="62" fill="#62d6ff" text-anchor="middle" class="dot" style="animation-delay:.8s;filter:drop-shadow(0 0 10px #62d6ff)">USA</text>
     <text x="${P.CAR[0]+10}" y="${P.CAR[1]-62}" font-size="52" fill="#f3a817" text-anchor="middle" class="dot" style="animation-delay:1s;filter:drop-shadow(0 0 10px #f3a817)">CARIBBEAN</text>
     <text x="${P.LAT[0]+90}" y="${P.LAT[1]+20}" font-size="62" fill="#35a862" text-anchor="middle" class="dot" style="animation-delay:1.2s;filter:drop-shadow(0 0 10px #35a862)">LATAM</text>
     ${dot(P.ATL,'Atlanta','#62d6ff',2.6,-18,-14,'end')}${dot(P.PR,'Puerto Rico','#e5262e',2.9,20,34)}${dot(P.GT,'Guatemala','#35a862',3.2,-18,-12,'end')}${dot(P.SV,'El Salvador','#35a862',3.5,-14,40,'end')}</svg>
   <div class="nhub fu" style="animation-delay:.6s;left:${H[0]}px;top:${H[1]}px"><img src="logo.png" alt="VisualK"></div>
   <div class="nbox fu" style="animation-delay:.3s"><div class="nkb" style="position:static;font-size:24px;padding:6px 20px">WHO WE ARE <span>Where we work</span></div><h1>Four offices.<br>Three regions.</h1><p>One VisualK team, close to the plants we support.</p>
     <div class="nch"><b>Atlanta</b><b>Puerto Rico</b><b>Guatemala</b><b>El Salvador</b></div></div>`);
   later(300,()=>sfx('whoosh'));[2600,2900,3200,3500].forEach(t=>later(t,()=>sfx('tick')))},
 // the facilitator
 ()=>{base();amb({plant:.3,city:.25});setHud(null);
   neo(`<div class="nkb fu">WHO WE ARE <span>Your facilitator</span></div><div class="nev fu" style="animation-delay:.2s">POWERGEN 2027<small>PGU201 · Room 250A</small></div>
   <div class="fu" style="animation-delay:.3s;position:absolute;left:96px;top:150px;display:flex;gap:36px;align-items:center">
     <img src="saul.jpg" alt="" onerror="this.remove()" style="width:170px;height:170px;border-radius:50%;object-fit:cover;border:4px solid #62d6ff;box-shadow:0 0 30px rgba(98,214,255,.6)">
     <div><h1 style="margin:0;font-weight:800;font-size:138px;line-height:.95;color:#fff;text-shadow:0 0 26px rgba(98,214,255,.35)">Saúl Soto Soto</h1><div class="C" style="font-weight:700;font-style:italic;font-size:42px;color:#93a8bb;margin-top:6px">Customer Success Manager · VisualK</div></div></div>
   <div style="position:absolute;left:96px;right:96px;top:392px;height:270px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px">
     <div class="ncd fu" style="animation-delay:.9s"><h2><span data-n="25">0</span>+</h2><b>years of industrial experience</b></div>
     <div class="ncd fu" style="animation-delay:1.2s"><h2><span data-n="19">0</span>+</h2><b>years at VisualK</b><p>Asset Management and Reliability Engineering</p></div>
     <div class="ncd fu" style="animation-delay:1.5s"><h2><span data-n="19">0</span>+</h2><b>industries</b></div>
     <div class="ncd rd fu" style="animation-delay:1.9s"><h2>MAHI</h2><b>Maintenance Asset Health Index</b><p>Co-inventor · USPTO Patent #12056671</p></div></div>
   <div class="nch fu" style="animation-delay:2.4s;position:absolute;left:96px;top:692px"><span>Specialty</span><b>Risk-based maintenance</b><b>ISO 55000</b><b>CMMS · EAM · APM · ARA</b><b>Power generation</b></div>
   <div class="nch cy fu" style="animation-delay:2.8s;position:absolute;left:96px;right:96px;top:768px"><span>Systems</span>${['Octave EAM','APM','ArcGIS','eMaint','Infor','AVEVA PI','Oracle','IBM Cognos','AI'].map(x=>`<b>${x}</b>`).join('')}</div>
   <div class="fu" style="animation-delay:3.2s;position:absolute;left:96px;right:96px;top:872px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:40px">
     ${[['Education','BS, Industrial Engineering'],['Other passions','Music (guitar), art (painting and sculpture) and sports'],['Contact','saul.soto@visualk.com']].map(x=>`<div><div class="C" style="font-weight:700;font-size:28px;color:#93a8bb">${x[0]}</div><div class="C" style="font-weight:700;font-size:32px;color:#fff;line-height:1.15;margin-top:4px">${x[1]}</div></div>`).join('')}</div>`);
   later(1000,()=>ovr.querySelectorAll('[data-n]').forEach(e=>count(e,0,+e.dataset.n,1400,v=>v)));
   later(300,()=>sfx('whoosh'));later(1900,()=>sfx('chime'))},
 // the method in one line
 ()=>{base();amb({plant:.3,hum:.2});setHud(null);
   const D=[['#62d6ff','STEP 1 · ASSET RISK ANALYSIS','ARA','Which asset can hurt us most?','Output: <b>risk ranking</b><br>Probability × Consequence'],['#f3a817','STEP 2 · RELIABILITY-CENTERED MAINTENANCE','RCM','How does it fail, and what do we do about it?','Output: <b>the right strategy</b><br>for each failure mode'],['#35a862','STEP 3 · PLANNING AND SCHEDULING','P&amp;S','Is the work ready, and when do we do it?','Output: <b>ready work, scheduled</b><br>by risk and crew capacity']];
   neo(`<div class="nkb fu">THE METHOD <span>What you will take home</span></div><div class="nev fu" style="animation-delay:.2s">POWERGEN 2027<small>PGU201 · Room 250A</small></div>
   <div class="C fu" style="animation-delay:.3s;position:absolute;left:96px;top:146px;font-weight:800;font-size:66px;color:#fff">Three disciplines. One line of sight from risk to schedule.</div>
   <div class="neq">${D.map((x,i)=>`<div class="nmc fu" style="--k:${x[0]};animation-delay:${.9+i*1.1}s"><small>${x[1]}</small><h2>${x[2]}</h2><em>${x[3]}</em><p>${x[4]}</p></div>`).join('|').split('|').map((h,i)=>i?`<div class="op fu" style="animation-delay:${.4+i*1.1}s">+</div>`+h:h).join('')}</div>
   <div class="nrs fu" style="animation-delay:4.3s"><i>=</i><div><h1>Risk-Driven Reliability Execution</h1><p>The right work, on the right asset, at the right time, with the crew you actually have.</p></div></div>
   <div class="nkey fu" style="animation-delay:5.4s">Understanding risk is essential to delivery protection.</div>`);
   later(300,()=>sfx('whoosh'));[900,2000,3100].forEach(t=>later(t,()=>sfx('tick')));later(4300,()=>sfx('fanfare'))},
 // how we play: join from your own device (real phone screens)
 ()=>{base();amb({plant:.25,city:.2});setHud(null);
   const qr=(()=>{let r=7,o='';const f=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3"/>`;for(let y=0;y<21;y++)for(let x=0;x<21;x++){r=(r*1103515245+12345)%2147483648;if((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))continue;if(r%100<48)o+=`<rect x="${x}" y="${y}" width="1.05" height="1.05"/>`}return `<svg viewBox="0 0 21 21" fill="#141414" shape-rendering="crispEdges">${o}${f(0,0)}${f(14,0)}${f(0,14)}</svg>`})();
   const T=[['Scan','The QR on the big screen or on your table card'],['Your name','So your crew knows who you are'],['Pick your crew','Four crews, one critical asset each'],['Pick your character','One seat per character, so every crew is complete'],['You are in','Your screen follows the game from here']];
   const X=i=>96+i*366.5;
   neo(`<div class="nkb fu">HOW WE PLAY <span>1 · Join from your own device</span></div><div class="nev fu" style="animation-delay:.2s">POWERGEN 2027<small>PGU201 · Room 250A</small></div>
   <div class="C fu" style="animation-delay:.3s;position:absolute;left:96px;top:140px;font-weight:800;font-size:62px;color:#fff">Phone, tablet or laptop. No app, no account.</div>
   ${T.map((t,i)=>`<div class="ip i${i} fu" style="left:${X(i)}px;top:236px;animation-delay:${.7+i*.3}s"><div class="ipb"><span>1:0${i<2?0:1}</span><i></i></div>${i?`<img src="shots/j${i}.jpg" alt="">`:`<div class="ipc"><div class="vf">${qr}<i></i></div><div class="lk">Open “Bonneville Live Plant”</div><div class="sh"></div></div>`}</div>
   ${i<4?`<div class="C fu" style="animation-delay:${.9+i*.3}s;position:absolute;left:${X(i)+262}px;top:480px;width:104px;text-align:center;font-weight:800;font-size:56px;color:#55708a">→</div>`:''}
   <div class="ipt t${i} fu" style="left:${X(i)-34}px;animation-delay:${.8+i*.3}s"><i>${i+1}</i><b>${t[0]}</b><span>${t[1]}</span></div>`).join('')}`);
   const el=ovr.querySelector('.neo');let i=0;const step=()=>{el.className='neo s'+(i%5);sfx(i%5===4?'join':'tick');i++;later(i%5===0?3200:2300,step)};later(2600,step);
   later(300,()=>sfx('whoosh'))},
 // how we play: what happens on your screen
 ()=>{base();amb({plant:.3,city:.2});setHud(null);
   const chain=[['te','Technician','Field evidence'],['re','Reliability Engineer','Risk and strategy'],['op','Operator','Work requests'],['pl','Planner','Ready work packages'],['su','Maintenance Supervisor','The weekly schedule']];
   const R=[['#62d6ff','ROUND 1','Asset risk','ARA: score the risk'],['#f3a817','ROUND 2','Strategy','RCM: pick the task'],['#35a862','ROUND 3','Operate','Raise work requests'],['#35a862','ROUND 4','Plan','Get the work ready'],['#e5262e','ROUND 5','Schedule','Load the week'],['#e5262e','ROUND 6','Execute','Close out the work']];
   const crew=[['re','Ana (you)',['Waiting','Your turn','Your turn','Submitted ✓'],['#E3B23C','#C8322C','#C8322C','#3E6B4F']],['te','Ben',['Working','Submitted ✓','Submitted ✓','Submitted ✓'],['#C8322C','#3E6B4F','#3E6B4F','#3E6B4F']],['op','Cy',['Next','Next','Next','Next'],['#343436','#343436','#343436','#343436']]];
   neo(`<div class="nkb fu">HOW WE PLAY <span>2 · Your screen, your crew</span></div><div class="nev fu" style="animation-delay:.2s">POWERGEN 2027<small>PGU201 · Room 250A</small></div>
   <div class="ip big fu" style="animation-delay:.5s;left:124px;top:166px"><div class="ipb"><span>1:20</span><i></i></div>${['g1','g2','g3','g3b','g4'].map((g,j)=>`<img class="pg pg${j}" src="shots/${g}.jpg" alt="">`).join('')}</div>
   <div class="C fu" style="animation-delay:.8s;position:absolute;left:124px;top:972px;width:366px;text-align:center;font-weight:700;font-size:26px;color:#62d6ff">YOUR SCREEN · REAL VIEW</div>
   <div class="C fu" style="animation-delay:.6s;position:absolute;left:560px;top:136px;font-weight:700;font-size:28px;color:#93a8bb">Every character's output is the next character's input</div>
   <div class="nrl">${chain.map((x,i)=>`<div class="fu" id="nr${i}" style="animation-delay:${1+i*.25}s"><div class="rg">${role(x[0])}</div><b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>
   <div class="nrd fu" style="animation-delay:2.4s"><h3>Six rounds, one winter week at Bonneville</h3><div>${R.map(x=>`<div style="--k:${x[0]}"><i>${x[1]}</i><b>${x[2]}</b><span>${x[3]}</span></div>`).join('')}</div></div>
   <div class="nru">${[['Your screen tells you <em>whose turn it is</em>','Who you are waiting for, and who depends on you.'],['Answer, then press <em>Submit</em>','You see your crew, their answers, and can message them.'],['Watch <em>the big screen</em>','Every crew’s progress, live. The city is counting on you.']].map((x,i)=>`<div class="fu" style="animation-delay:${3+i*.3}s"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
   <div class="nkey fu" style="animation-delay:4.2s;top:900px;left:560px;text-align:left;font-size:34px">No character left? Join as a Crew Advisor and coach your crew.</div>`);
   const el=ovr.querySelector('.neo');let i=0;const hi=[0,1,1,1,2];const step=()=>{const k=i%5;el.className='neo s'+k;chain.forEach((x,j)=>el.querySelector('#nr'+j).classList.toggle('on',j===hi[k]));sfx(k===4?'stage':'tick');i++;later(k===4?3200:2400,step)};later(1800,step);el.classList.add('s0');
   later(300,()=>sfx('whoosh'))},
 // VII · your mission
 ()=>{base();amb({plant:.45,hum:.3,city:.2});chapter('VII','Your week');lights(.95);setCam({x:1950,y:200,w:1700});camTo({x:2000,y:300,w:1480},6000);svg.querySelector('#dawn').setAttribute('opacity',1);setHud({clock:'7:30 AM',temp:'−7°F',dem:[0,742],out:[0,750]});
   rings(true);later(2600,()=>{caption('Your mission','4 critical assets. 4 crews. 1 winter week.','Understanding risk is essential to delivery protection. Keep Bonneville above <b style="color:#F5F3EF">742 MW</b>.',0);sfx('fanfare')})}
];
function neoFit(){const e=ovr&&ovr.querySelector('.neoi');if(!e)return;const k=Math.min(root.clientWidth/1920,root.clientHeight/1080);e.style.transform='scale('+k+')'}
function neo(h){ovr.innerHTML='<div class="neo"><div class="neoi">'+h+'</div></div>';neoFit();if(!neo.ro&&window.ResizeObserver){neo.ro=new ResizeObserver(neoFit);neo.ro.observe(root)}}
function tripAsset(k){const m={A:'gt1rot',B:'bfprot'}[k];if(m){const e=svg.querySelector('#'+m);e.classList.add('off','alarm')}if(k==='C')svg.querySelector('#pl1').style.display='none';svg.querySelectorAll('#lines .pw').forEach((p,i)=>i%2&&p.classList.add('off'))}
function glow(k,c){const r=svg.querySelector('#rg-'+k);if(r){r.style.stroke=c;r.classList.add('on')}}
window.Cine={n:SC.length,tour:()=>tour.state(),note:()=>[tour.note&&'clip: '+tour.note,window.Film&&window.Film.lost?'graphics reset ×'+window.Film.lost:'',gaps?'picture stopped ×'+gaps+' (scene '+Object.keys(gapBy).map(k=>(+k+1)+': '+gapBy[k]).join(', ')+')':'',sizes?'screen changed ×'+sizes:''].filter(Boolean).join(', '),screen:()=>({px:Math.round(innerWidth*devicePixelRatio)+' × '+Math.round(innerHeight*devicePixelRatio),fps}),
  preload(){if(TPHONE)return;tour.getPics();tour.get().catch(()=>{});['opening/neighborhood','opening/control-room','opening/plant','closing/window'].forEach(k=>{new Image().src=k+'.webp'});new Image().src='opening/desk-call.webp';if(window.Film)Film.fetch()},
  _reset(){clearAll();base()},
  get _r(){return {root,ovr,setCam,camTo,lights,hud:setHud,chapter,caption,title,shake,sparks,tripAsset,glow,dawn:v=>svg.querySelector('#dawn').setAttribute('opacity',v),dim:v=>$h('cdim').classList.toggle('on',v)}},
  show(i,at){if(tour.on||tour.box)tour.hide(0);if(!built){build();if(window.Film)window.Film.init(root,svg,clk)}if(i<4)tour.load();root.classList.remove('hide');if(!raf)snowLoop();if(window.Film)window.Film.start();clearAll();i=Math.max(0,Math.min(SC.length-1,i));scNow=i;gapAt=0;root.querySelector('#chint').textContent=`${i+1} / ${SC.length} · press → or click to continue`;if(at>1500){skew=Math.min(at,6e5);Q=[]}try{SC[i]()}catch(e){console.error(e)}if(Q)catchUp()},
  hide(){if(!built)return;clearAll();tour.hide(0);if(window.Film)window.Film.stop();root.classList.add('hide')},
  setPaused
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
   <div class="podr">${ord.map(x=>{const i=p.rows.indexOf(x);return `<div class="pc" style="--cc:${x.color};--h:${hgt[i]}cqh;animation-delay:${1.2+(2-i)*.6}s"><b>Crew ${esc(x.crew)}</b><span>${esc(x.tag)}</span><div class="pb"><em>#${i+1}</em><strong>${x.score}</strong></div></div>`}).join('')}</div>
   <p class="lead fu" style="animation-delay:3.4s">Replacement power bought across the plant: <b style="color:#F5F3EF">${p.lost.toLocaleString()} MWh · $${p.cost.toLocaleString()}</b>. Understanding risk is essential to delivery protection.</p></div>`;
  amb(p.short?{wind:.45,city:.15,tension:.2}:{city:.55,plant:.35,hum:.2});later(1200,()=>sfx('tick'));later(2400,()=>{if(p.short)sfx('somber');else{sfx('triumph');window.__confetti&&window.__confetti(220)}});
};
})();
