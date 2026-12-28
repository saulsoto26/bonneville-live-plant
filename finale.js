/* Closing film: "One job. Done right." A real-time 3D sequence that ends the workshop.
   Everything on screen is a pure function of the film time t (seconds), so it can be synced, paused and tested. */
(function(){
'use strict';
const DUR=106,T_INS=84.5,INS=11,SLOW=3,EPI=T_INS+INS,EPL=31.5,CX=-60,CZ=-430;   // world time runs 0..DUR; the reliability scene is spliced in at T_INS for INS seconds; the narrated ending starts at EPI and lasts EPL
// the storeroom (38.5 to 47) plays SLOW seconds longer: real seconds -> film seconds
const warp=x=>x<38.5?x:x<47+SLOW?38.5+(x-38.5)*8.5/(8.5+SLOW):x-SLOW;
const TOTAL=EPI+SLOW+EPL
let THREE,root,canvas,renderer,scene,camera,O={},H={},on=false,raf=0,t0=0,heldT=null,D={},mini=false,lastBeat=-1,lastTick={},score=null,lastCut=-1;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const sm=(a,b,t)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)};          // smoothstep between two times
const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const sfx=n=>{try{window.__sfx&&window.__sfx[n]&&window.__sfx[n]()}catch(e){}};

/* ---------- small builders ---------- */
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:.15},o));
function mesh(g,m,x=0,y=0,z=0,p){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||scene).add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(r,h,m,x,y,z,p,seg=20,r2)=>mesh(new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg),m,x,y,z,p);
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.redraw=(...a)=>{const g=c.getContext('2d');g.clearRect(0,0,w,h);draw(g,w,h,...a);t.needsUpdate=true};t.redraw();return t}
let glowTex;
function halo(color,size,x,y,z,p){if(!glowTex)glowTex=ctex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.set(size,size,1);s.position.set(x,y,z);(p||scene).add(s);return s}
function sign(text,w,h,x,y,z,p,ry=0){const t=ctex(512,96,(g,W,Hh)=>{g.fillStyle='#141414';g.fillRect(0,0,W,Hh);g.fillStyle='#C8322C';g.fillRect(0,0,14,Hh);g.fillStyle='#F5F3EF';g.font='700 46px Poppins,Arial';g.textBaseline='middle';g.fillText(text,36,Hh/2+2)});
  const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),x,y,z,p);o.castShadow=false;o.rotation.y=ry;return o}

function figure(o){const g=new THREE.Group(),vest=M(o.vest,{roughness:.6}),pants=M(o.pants||0x1d2733),skin=M(0xd9a877,{roughness:.9}),band=M(0xe9efe9,{emissive:0x9aa39a,emissiveIntensity:.5});
  const leg=s=>{const pv=new THREE.Group();pv.position.set(s*.13,.92,0);box(.2,.92,.24,pants,0,-.46,0,pv);box(.22,.1,.32,M(0x101010),0,-.9,.04,pv);g.add(pv);return pv};
  const arm=s=>{const pv=new THREE.Group();pv.position.set(s*.33,1.47,0);box(.15,.62,.17,vest,0,-.3,0,pv);box(.13,.14,.15,skin,0,-.66,0,pv);g.add(pv);return pv};
  g.legL=leg(-1);g.legR=leg(1);g.armL=arm(-1);g.armR=arm(1);
  g.torso=box(.5,.62,.28,vest,0,1.22,0,g);box(.52,.07,.3,band,0,1.08,0,g);box(.52,.07,.3,band,0,1.3,0,g);
  g.head=mesh(new THREE.SphereGeometry(.15,16,12),skin,0,1.7,0,g);
  const hat=mesh(new THREE.SphereGeometry(.18,16,10,0,Math.PI*2,0,Math.PI/2),M(o.hat,{roughness:.4}),0,1.74,0,g);cyl(.22,.025,M(o.hat,{roughness:.4}),0,1.75,.03,g,16);g.hat=hat;
  scene.add(g);return g}
function walk(f,ph,amt){f.legL.rotation.x=Math.sin(ph)*.65*amt;f.legR.rotation.x=-Math.sin(ph)*.65*amt;f.armL.rotation.x=-Math.sin(ph)*.5*amt;f.armR.rotation.x=Math.sin(ph)*.5*amt;f.position.y=Math.abs(Math.cos(ph))*.045*amt}

function pumpSkid(x,z,name){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const steel=M(0x8b929b,{metalness:.65,roughness:.38}),dark=M(0x23272d,{metalness:.5,roughness:.6}),blue=M(0x1f4f80,{metalness:.45,roughness:.45});
  box(5.4,.3,2.1,dark,0,.15,0,g);box(5.6,.08,2.3,M(0xE3A33B,{roughness:.8}),0,.02,0,g);
  const mot=cyl(.68,2,blue,-1.45,1.05,0,g,24);mot.rotation.z=Math.PI/2;for(let i=0;i<7;i++){const f=cyl(.74,.05,blue,-2.2+i*.25,1.05,0,g,24);f.rotation.z=Math.PI/2}
  box(.5,.35,.5,dark,-1.45,1.85,0,g);box(1.6,.4,1.3,dark,-1.45,.5,0,g);
  const fan=cyl(.6,.3,dark,-2.6,1.05,0,g,20);fan.rotation.z=Math.PI/2;
  box(.62,.72,.86,M(0xE3A33B,{roughness:.55}),-.1,.98,0,g);
  const bh=new THREE.Group();bh.position.set(.52,1.02,0);g.add(bh);const bb=cyl(.4,.55,steel,0,0,0,bh,20);bb.rotation.z=Math.PI/2;box(.6,.55,.5,dark,0,-.5,0,bh);g.bearing=bh;
  const pc=cyl(.86,1.5,steel,1.62,1.05,0,g,28);pc.rotation.z=Math.PI/2;const cap=mesh(new THREE.SphereGeometry(.86,24,16),steel,2.37,1.05,0,g);cap.scale.x=.45;box(1.3,.4,1.5,dark,1.62,.5,0,g);
  cyl(.28,1.3,steel,1.62,2.5,0,g);cyl(.42,.08,dark,1.62,1.95,0,g);cyl(.42,.08,dark,1.62,3.1,0,g);
  const dp=cyl(.28,10.2,steel,1.62,3.15,-5.1,g);dp.rotation.x=Math.PI/2;
  const sp=cyl(.32,3.6,M(0x4f7fa8,{metalness:.5,roughness:.4}),4.25,1.05,0,g);sp.rotation.z=Math.PI/2;cyl(.46,.08,dark,2.55,1.05,0,g).rotation.z=Math.PI/2;
  const vb=box(.75,.75,.75,M(0x3b4654,{metalness:.5}),4.3,1.05,0,g);cyl(.06,.9,steel,4.3,1.8,0,g);const hw=mesh(new THREE.TorusGeometry(.38,.05,10,24),M(0xC8322C,{roughness:.5}),4.3,2.25,0,g);hw.rotation.x=Math.PI/2;g.valve=hw;
  cyl(.05,2.7,dark,-2.5,1.35,1.2,g);const b=mesh(new THREE.SphereGeometry(.17,16,12),new THREE.MeshBasicMaterial({color:0xff2a1f}),-2.5,2.78,1.2,g);b.castShadow=false;
  g.beacon=b;g.bl=new THREE.PointLight(0xff2a1f,1.4,9,2);g.bl.position.set(-2.5,2.9,1.2);g.add(g.bl);g.bh=halo(0xff2a1f,2.6,-2.5,2.78,1.2,g);
  const tg=ctex(256,80,(c,W,Hh)=>{c.fillStyle='#F5F3EF';c.fillRect(0,0,W,Hh);c.fillStyle='#141414';c.font='700 44px Poppins,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(name,W/2,Hh/2+2)});
  const pl=mesh(new THREE.PlaneGeometry(.9,.28),new THREE.MeshBasicMaterial({map:tg}),-.1,.62,1.07,g);pl.castShadow=false;return g}
function setBeacon(s,col,k){const c=new THREE.Color(col);s.beacon.material.color.copy(c).multiplyScalar(.55+.45*k);s.bl.color.copy(c);s.bl.intensity=.5+1.5*k;s.bh.material.color.copy(c);s.bh.material.opacity=.35+.65*k}

function room(x,z,w,d,h,wallC,label){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const wall=M(wallC,{roughness:.9}),fl=M(0x2b2f35,{roughness:.95});
  box(w,.16,d,fl,0,.08,0,g);box(w,h,.18,wall,0,h/2,-d/2,g);box(.18,h,d,wall,-w/2,h/2,0,g);box(.18,h,d,wall,w/2,h/2,0,g);box(w+.5,.2,d+.5,M(0x1b1e22),0,h+.1,0,g);
  box(w+.5,.5,.12,M(0x141414),0,h-.15,d/2+.2,g);sign(label,3.4,.42,0,h-.15,d/2+.27,g);return g}

/* ---------- world ---------- */
function build(){
  scene=new THREE.Scene();scene.background=new THREE.Color(0x070b12);scene.fog=new THREE.FogExp2(0x070b12,.0105);
  camera=new THREE.PerspectiveCamera(36,16/9,.1,700);
  O.hemi=new THREE.HemisphereLight(0x33465f,0x060708,.42);scene.add(O.hemi);
  O.moon=new THREE.DirectionalLight(0x8fb0ff,.5);O.moon.position.set(28,46,22);O.moon.castShadow=true;const sc=O.moon.shadow;sc.mapSize.set(mini?1024:2048,mini?1024:2048);sc.camera.left=-34;sc.camera.right=34;sc.camera.top=30;sc.camera.bottom=-30;sc.camera.far=140;sc.bias=-.0006;scene.add(O.moon);
  O.sun=new THREE.DirectionalLight(0xffb070,0);O.sun.position.set(-70,26,-90);scene.add(O.sun);
  // ground
  const gt=ctex(1024,1024,(g,W)=>{g.fillStyle='#2a2d31';g.fillRect(0,0,W,W);for(let i=0;i<5200;i++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()*.035})`;g.fillRect(Math.random()*W,Math.random()*W,2+Math.random()*3,2+Math.random()*3)}g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,W);g.moveTo(0,i*256);g.lineTo(W,i*256);g.stroke()}});
  gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(26,26);const gr=mesh(new THREE.PlaneGeometry(420,420),new THREE.MeshStandardMaterial({map:gt,roughness:.93,metalness:.05}),0,0,0);gr.rotation.x=-Math.PI/2;gr.castShadow=false;
  const wk=M(0xE3A33B,{roughness:.8,emissive:0x3a2a08});[[-4,5.2,26,.14],[9,5.2,.14,9],[-9,5.2,.14,9]].forEach(a=>{const b=box(a[2],.02,a[3],wk,a[0],.012,a[1]);b.castShadow=false});
  // sky
  const sp=new Float32Array(900*3);for(let i=0;i<900;i++){const a=Math.random()*Math.PI*2,e=Math.random()*1.35+.12,r=330;sp[i*3]=Math.cos(a)*Math.cos(e)*r;sp[i*3+1]=Math.sin(e)*r;sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));O.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfd8ff,size:1.5,sizeAttenuation:false,transparent:true,fog:false}));scene.add(O.stars);
  O.dawn=halo(0xff8f3e,560,-90,6,-240);O.dawn.material.fog=false;O.dawn.material.toneMapped=false;O.dawn.material.opacity=0;O.dawn2=halo(0xff6a5a,1000,-40,40,-260);O.dawn2.material.fog=false;O.dawn2.material.toneMapped=false;O.dawn2.material.opacity=0;
  // the two feed pumps
  O.A=pumpSkid(0,0,'BFP-1A');O.B=pumpSkid(0,-5.4,'BFP-1B');
  const spot=(x,y,z,tx,tz,i)=>{const s=new THREE.SpotLight(0xffe0ad,i,46,.5,.65,1.4);s.position.set(x,y,z);s.target.position.set(tx,.8,tz);scene.add(s);scene.add(s.target);cyl(.09,y,M(0x1c1f24),x,y/2,z);box(.7,.16,.4,M(0x111),x-.2,y,z);halo(0xffe0ad,3.4,x-.2,y-.1,z);return s};
  O.key=spot(5.5,9.5,6.5,0,0,1.9);O.key.castShadow=true;O.key.shadow.mapSize.set(1024,1024);O.key.shadow.bias=-.0008;spot(-7,9.5,-2,0,-5.4,1.5);spot(18,10,3,13,8,1.2);spot(-19,10,3,-13,8,1.1);spot(8,10,-13,14,-16,1.3);
  // pipe rack, HRSG, stack, tanks, turbine hall, cooling tower
  const st=M(0x4a5059,{metalness:.5,roughness:.55});for(let x=-24;x<=34;x+=5.8){box(.3,6,.3,st,x,3,-9);box(.3,6,.3,st,x,3,-12);box(.3,.3,3.3,st,x,5.9,-10.5);box(.3,.3,3.3,st,x,3.9,-10.5)}
  [[.3,0xb9c0c8,-9.6,6.35],[.26,0x4f7fa8,-10.5,6.3],[.2,0xE3A33B,-11.4,6.25],[.24,0xb9c0c8,-10.2,4.3]].forEach(a=>{const p=cyl(a[0],60,M(a[1],{metalness:.6,roughness:.35}),5,a[3],a[2]);p.rotation.z=Math.PI/2});
  const hb=M(0x2c3c4e,{roughness:.7,metalness:.3});box(11,15,13,hb,20,7.5,-24);for(let i=0;i<7;i++)box(.25,15,13.3,M(0x223040),15.2+i*1.6,7.5,-24);box(12,.3,14,st,20,15.2,-24);
  cyl(2,32,M(0x3a4654,{roughness:.6,metalness:.4}),29,16,-24,null,28,1.6);O.av=halo(0xff3020,5,29,32.6,-24);box(9,4,4.5,hb,9,3.6,-24);
  box(20,9,11,M(0x25303c,{roughness:.8}),-17,4.5,-26);box(8,5,7,M(0x33404e),-22,11,-26);box(20,.4,11.4,st,-17,9.2,-26);for(let i=0;i<5;i++){const w=box(1.6,.9,.05,new THREE.MeshStandardMaterial({color:0x111,emissive:0xffc978,emissiveIntensity:1.3}),-24+i*3.5,5.5,-20.45);w.castShadow=false}
  box(26,12,14,M(0x202a35,{roughness:.85}),52,6,-30);for(let i=0;i<6;i++){const w=box(2,1.1,.05,new THREE.MeshStandardMaterial({color:0x111,emissive:0x9fd0ff,emissiveIntensity:1.1}),42+i*4,7,-22.95);w.castShadow=false}
  [[40,-4],[40,6]].forEach(p=>{cyl(4.2,7.5,M(0xc9ced4,{roughness:.5,metalness:.3}),p[0],3.75,p[1],null,32);cyl(4.3,.25,st,p[0],7.6,p[1],null,32)});
  const pts=[];for(let i=0;i<=14;i++){const k=i/14;pts.push(new THREE.Vector2(12-7.5*Math.sin(k*Math.PI*.62)+k*1.2,k*30))}
  const tw=mesh(new THREE.LatheGeometry(pts,40),M(0x8d939a,{roughness:.95,side:THREE.DoubleSide}),-52,0,-58);
  O.plume=[];for(let i=0;i<14;i++){const p=halo(0xd9e2ee,16,-52,30,-58);p.material.blending=THREE.NormalBlending;p.material.opacity=.0;O.plume.push(p)}
  // control room
  const cr=room(-13,8,7.4,5,3.3,0x39424c,'CONTROL ROOM');O.cr=cr;box(4.4,.95,1,M(0x1f2429),0,.63,-.5,cr);
  O.scr=ctex(1024,512,(g,W,Hh,ok)=>{g.fillStyle='#06101a';g.fillRect(0,0,W,Hh);if(ok==='a0'||ok==='a1'){g.fillStyle='#7fb6e6';g.font='600 34px Poppins,Arial';g.fillText('OCTAVE APM · BFP-1A · VIBRATION',44,70);g.strokeStyle='rgba(255,70,60,.7)';g.setLineDash([14,10]);g.lineWidth=3;g.beginPath();g.moveTo(44,250);g.lineTo(980,250);g.stroke();g.setLineDash([]);g.lineWidth=7;g.strokeStyle=ok==='a1'?'#5fd08a':'#ff6a5a';g.beginPath();for(let i=0;i<=120;i++){const x=44+i*7.8,hi=150+Math.sin(i*.9)*12+Math.sin(i*.37)*9,lo=410+Math.sin(i*.8)*5,y=ok==='a1'&&i>78?lo:ok==='a1'&&i>72?hi+(lo-hi)*(i-72)/6:hi;if(ok==='a0'&&i>72)break;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.fillStyle=ok==='a1'?'#5fd08a':'#ff6a5a';g.font='700 60px Poppins,Arial';g.fillText(ok==='a1'?'0.07 in/s':'0.32 in/s',660,ok==='a1'?360:130);return}g.fillStyle='#7fb6e6';g.font='600 34px Poppins,Arial';g.fillText('OPERATING WINDOW · BFP-1A',44,70);g.fillStyle='#F5F3EF';g.font='700 92px Poppins,Arial';g.fillText('22:00 – 06:00',44,180);
    g.font='600 40px Poppins,Arial';g.fillStyle=ok?'#5fd08a':'#E3A33B';g.fillText(ok?'● APPROVED BY OPERATIONS':'● REQUESTED BY PLANNING',44,262);g.fillStyle='#b9c6d2';g.font='500 34px Poppins,Arial';g.fillText('BFP-1B (back in service)  →  '+(ok?'IN SERVICE':'ready to start'),44,340);g.fillText('Unit load held at 750 MW',44,394);
    g.strokeStyle=ok?'#5fd08a':'#3d6d94';g.lineWidth=4;g.beginPath();for(let i=0;i<60;i++){const x=620+i*6.2,y=440-Math.sin(i*.4)*10-(ok&&i>30?(i-30)*1.6:0);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()},false);
  const ws=mesh(new THREE.PlaneGeometry(3.6,1.8),new THREE.MeshBasicMaterial({map:O.scr}),0,2.28,-2.38,cr);ws.castShadow=false;
  for(let i=-1;i<=1;i++){const m=mesh(new THREE.PlaneGeometry(1.05,.62),new THREE.MeshBasicMaterial({color:[0x2e7fb8,0x2fa36b,0x2e7fb8][i+1]}),i*1.3,1.45,-.62,cr);m.castShadow=false;box(1.1,.66,.05,M(0x0c0f12),i*1.3,1.45,-.66,cr)}
  const cl2=new THREE.PointLight(0x6fb4ff,1.5,11,2);cl2.position.set(0,2.6,.4);cr.add(cl2);
  O.re=figure({vest:0xA11116,hat:0xf2f2f2});O.re.position.set(-11.3,0,9.1);O.re.rotation.y=Math.PI+.25;O.re.visible=false;
  O.op=figure({vest:0x2f6ea5,hat:0xf2f2f2});O.op.position.set(-13,0,8.9);O.op.rotation.y=Math.PI;O.op.armL.rotation.x=-1.1;O.op.armR.rotation.x=-1.1;
  // storeroom
  const sr=room(13,8,8.4,5,3.4,0x4a4238,'STOREROOM');O.sr=sr;const shM=M(0x30353b,{metalness:.5});
  for(let r=0;r<3;r++){const sx=-2.8+r*2.6;box(.08,2.6,.08,shM,sx-1,1.3,-1.9,sr);box(.08,2.6,.08,shM,sx+1,1.3,-1.9,sr);for(let l=0;l<3;l++){box(2.1,.07,.8,shM,sx,.55+l*.9,-1.9,sr);for(let b=0;b<3;b++){if((r+l+b)%4===3)continue;box(.5,.42+((r*3+l+b)%3)*.09,.55,M([0x9a6b3c,0x3f6a8f,0xa07a4a,0x6f7b52][(r+l*2+b)%4],{roughness:.9}),sx-.65+b*.65,.82+l*.9,-1.9,sr)}}}
  box(3.2,1,.7,M(0x55402c,{roughness:.8}),-1.6,.58,.9,sr);box(3.3,.07,.8,M(0x22262b),-1.6,1.1,.9,sr);
  const binT=ctex(256,96,(g,W,Hh)=>{g.fillStyle='#F5F3EF';g.fillRect(0,0,W,Hh);g.fillStyle='#141414';g.font='700 34px Poppins,Arial';g.fillText('A-14-03',14,40);for(let i=0;i<34;i++){g.fillRect(14+i*6.6,54,(i*7)%3?2:4,32)}});const bl=mesh(new THREE.PlaneGeometry(.42,.16),new THREE.MeshBasicMaterial({map:binT}),-2.15,1.4,-1.49,sr);bl.castShadow=false;
  const fnT=ctex(128,128,(g,W)=>{g.strokeStyle='rgba(205,214,224,.36)';g.lineWidth=1.5;for(let i=-W;i<W*2;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+W,W);g.stroke();g.beginPath();g.moveTo(i,W);g.lineTo(i+W,0);g.stroke()}});fnT.wrapS=fnT.wrapT=THREE.RepeatWrapping;
  const fence=(x0,x1,z0,z1)=>{const L=Math.hypot(x1-x0,z1-z0),m=new THREE.MeshBasicMaterial({map:fnT.clone(),transparent:true,side:THREE.DoubleSide,depthWrite:false});m.map.repeat.set(L*2.4,5);m.map.needsUpdate=true;const f=mesh(new THREE.PlaneGeometry(L,2.2),m,(x0+x1)/2,1.1,(z0+z1)/2,sr);f.rotation.y=-Math.atan2(z1-z0,x1-x0);f.castShadow=false;
    const r=box(L,.06,.06,shM,(x0+x1)/2,2.2,(z0+z1)/2,sr);r.rotation.y=f.rotation.y;const r2=box(L,.05,.05,shM,(x0+x1)/2,.08,(z0+z1)/2,sr);r2.rotation.y=f.rotation.y;const n=Math.max(1,Math.round(L/1.4));for(let i=0;i<=n;i++)cyl(.04,2.2,shM,lerp(x0,x1,i/n),1.1,lerp(z0,z1,i/n),sr,10)};
  fence(-4.2,-3.7,2.5,2.5);fence(-2.3,4.2,2.5,2.5);fence(-3.7,-3.7,2.5,1.15);          // the last one is the gate leaf, swung open
  box(1.5,.34,.08,M(0x141414),-3,2.42,2.5,sr);sign('PARTS ISSUE · GATE',1.4,.24,-3,2.42,2.55,sr);
  const sl=new THREE.PointLight(0xffd9a0,1.6,12,2);sl.position.set(0,2.8,.6);sr.add(sl);
  O.sk=figure({vest:0x6b7f3a,hat:0x2f6ea5});O.sk.position.set(10.85,0,7.05);
  O.kit=new THREE.Group();scene.add(O.kit);box(.62,.4,.46,new THREE.MeshStandardMaterial({color:0xd9772a,roughness:.6,emissive:0xff7a1a,emissiveIntensity:.35}),0,0,0,O.kit);box(.64,.06,.48,M(0x1b1b1b),0,.17,0,O.kit);O.kitH=halo(0xff9a3c,2.2,0,0,0,O.kit);
  const kl=ctex(256,128,(g,W,Hh)=>{g.fillStyle='#F5F3EF';g.fillRect(0,0,W,Hh);g.fillStyle='#141414';g.font='700 40px Poppins,Arial';g.fillText('KIT',20,52);g.font='600 30px Poppins,Arial';g.fillText('WO-B101',20,100)});const kp=mesh(new THREE.PlaneGeometry(.42,.2),new THREE.MeshBasicMaterial({map:kl}),0,-.02,.235,O.kit);kp.castShadow=false;
  // work package (hologram), permit board, barricade, lock, cart, tablet, new bearing
  O.pkgT=ctex(768,1000,(g,W,Hh,n)=>{g.fillStyle='rgba(245,243,239,.97)';g.fillRect(0,0,W,Hh);g.fillStyle='#A11116';g.fillRect(0,0,W,16);g.fillStyle='#A11116';g.font='700 26px Poppins,Arial';g.fillText('WORK ORDER · WO-B101 · PRIORITY INDEX 91.4',44,74);g.fillStyle='#141414';g.font='700 50px Georgia,serif';g.fillText('Replace thrust bearing',44,142);g.fillText('BFP-1A outboard end',44,202);
    g.font='500 26px Poppins,Arial';g.fillStyle='#6F7073';g.fillText('Failure mode: bearing wear · condition-based task',44,256);
    ['Isolate, drain and lock out the pump','Remove coupling guard and bearing cover','Pull the bearing, inspect shaft and housing','Fit the new bearing, set the clearance','Realign, close up and test run'].forEach((s,i)=>{const y=340+i*92,d=i<(n|0);g.fillStyle=d?'#3E6B4F':'#E5E3DF';g.beginPath();g.arc(74,y-10,24,0,7);g.fill();g.fillStyle=d?'#fff':'#343436';g.font='700 28px Poppins,Arial';g.textAlign='center';g.fillText(d?'✓':String(i+1),74,y);g.textAlign='left';g.fillStyle='#141414';g.font='500 28px Poppins,Arial';g.fillText(s,120,y)});
    g.fillStyle='#F3F2F0';g.fillRect(44,800,W-88,150);g.fillStyle='#141414';g.font='700 30px Poppins,Arial';g.fillText('6 h · 1 Mechanic + 1 helper',70,856);g.font='500 27px Poppins,Arial';g.fillStyle='#343436';g.fillText('Hazards: stored pressure, hot surfaces, lifting',70,906)},0);
  O.pkg=mesh(new THREE.PlaneGeometry(1.9,2.47),new THREE.MeshBasicMaterial({map:O.pkgT,transparent:true,side:THREE.DoubleSide}),-2.5,1.95,3.5);O.pkg.castShadow=false;O.pkg.rotation.y=.3;O.pkgH=halo(0xffffff,5,-2.5,1.95,3.3);
  O.perT=ctex(512,640,(g,W,Hh,n)=>{g.fillStyle='#F5F3EF';g.fillRect(0,0,W,Hh);g.fillStyle='#141414';g.fillRect(0,0,W,96);g.fillStyle='#F5F3EF';g.font='700 40px Poppins,Arial';g.fillText('PERMIT TO WORK',28,62);
    ['Permit signed','Energy isolated','Lock out · tag out','Area barricaded'].forEach((s,i)=>{const y=190+i*112,d=i<(n|0);g.fillStyle=d?'#3E6B4F':'#d9d6d1';g.fillRect(30,y-48,64,64);g.fillStyle='#fff';g.font='700 46px Poppins,Arial';if(d)g.fillText('✓',42,y+2);g.fillStyle='#141414';g.font='600 36px Poppins,Arial';g.fillText(s,120,y)})},0);
  const pb=new THREE.Group();pb.position.set(-3.5,0,2.7);pb.rotation.y=.5;scene.add(pb);box(.07,1.9,.07,M(0x333),-.5,.95,0,pb);box(.07,1.9,.07,M(0x333),.5,.95,0,pb);const pp=mesh(new THREE.PlaneGeometry(1.1,1.38),new THREE.MeshBasicMaterial({map:O.perT}),0,1.35,.045,pb);pp.castShadow=false;box(1.16,1.44,.06,M(0x1b1b1b),0,1.35,0,pb);
  O.bar=new THREE.Group();scene.add(O.bar);const tapeT=ctex(256,32,(g,W,Hh)=>{for(let i=-2;i<12;i++){g.fillStyle=i%2?'#141414':'#F2C230';g.beginPath();g.moveTo(i*28,0);g.lineTo(i*28+28,0);g.lineTo(i*28+12,Hh);g.lineTo(i*28-16,Hh);g.fill()}});tapeT.wrapS=THREE.RepeatWrapping;
  const P=[[-3.9,2.3],[0,2.3],[5.6,2.3],[5.6,-2.2],[0,-2.2],[-3.9,-2.2]];P.forEach((p,i)=>{const g=new THREE.Group();g.position.set(p[0],0,p[1]);O.bar.add(g);cyl(.07,1.15,M(0xE8632A,{roughness:.6}),0,.575,0,g,12);cyl(.2,.08,M(0x111),0,.04,0,g,14);cyl(.075,.14,M(0xffffff),0,.92,0,g,12);
    const q=P[(i+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),m=new THREE.MeshBasicMaterial({map:tapeT.clone(),side:THREE.DoubleSide});m.map.repeat.set(L*1.4,1);m.map.needsUpdate=true;const tp=mesh(new THREE.PlaneGeometry(L,.11),m,p[0]+dx/2,1,p[1]+dz/2,O.bar);tp.rotation.y=-Math.atan2(dz,dx);tp.castShadow=false;tp.userData.tape=1});
  O.lock=new THREE.Group();scene.add(O.lock);box(.26,.22,.1,M(0xC8322C,{roughness:.35,metalness:.3,emissive:0x5a0a08}),0,0,0,O.lock);const shk=mesh(new THREE.TorusGeometry(.09,.025,8,16,Math.PI),M(0xcfd4da,{metalness:.9,roughness:.2}),0,.11,0,O.lock);
  const tagT=ctex(128,180,(g,W,Hh)=>{g.fillStyle='#C8322C';g.fillRect(0,0,W,Hh);g.fillStyle='#fff';g.font='700 26px Poppins,Arial';g.textAlign='center';g.fillText('DANGER',W/2,46);g.font='600 18px Poppins,Arial';g.fillText('DO NOT',W/2,96);g.fillText('OPERATE',W/2,124)});const tgm=mesh(new THREE.PlaneGeometry(.22,.32),new THREE.MeshBasicMaterial({map:tagT,side:THREE.DoubleSide}),.02,-.3,.06,O.lock);tgm.castShadow=false;
  O.cart=new THREE.Group();scene.add(O.cart);const red=M(0xB3211B,{roughness:.4,metalness:.4});box(1.1,.75,.6,red,0,.62,0,O.cart);for(let i=0;i<3;i++)box(1.0,.03,.02,M(0xd9dde2,{metalness:.8}),0,.42+i*.2,.31,O.cart);box(1.2,.05,.7,M(0x1b1b1b),0,1.02,0,O.cart);
  [[-.45,.26],[.45,.26],[-.45,-.26],[.45,-.26]].forEach(p=>{const w=cyl(.12,.08,M(0x111),p[0],.12,p[1],O.cart,14);w.rotation.x=Math.PI/2});cyl(.03,.7,M(0xcfd4da,{metalness:.8}),-.62,1.0,0,O.cart).rotation.x=Math.PI/2;
  [[-.3,0,.5],[0,.1,.42],[.28,-.08,.36]].forEach(a=>{const w=cyl(.03,a[2],M(0xcfd4da,{metalness:.9,roughness:.25}),a[0],1.08,a[1],O.cart,8);w.rotation.z=Math.PI/2;w.rotation.y=.4});box(.3,.14,.22,M(0x2e5f8f),.3,1.12,.12,O.cart);
  O.tabT=ctex(900,600,(g,W,Hh,n)=>{g.fillStyle='#0d1319';g.fillRect(0,0,W,Hh);g.fillStyle='#C8322C';g.font='700 30px Poppins,Arial';g.fillText('DIGITAL WORK · WO-B101',40,62);
    [['As found','Degraded: outer race pitted'],['Failure','Bearing wear'],['Cause','Lubricant contamination'],['Action','Bearing replaced, oil flushed'],['Hours','6.0 h worked · 6 h planned'],['Condition','Restored. Vibration 0.07 in/s']].forEach((r,i)=>{const y=128+i*78,d=i<(n|0);g.fillStyle=d?'#17222c':'#121920';g.fillRect(40,y-40,W-80,64);g.fillStyle='#8aa0b3';g.font='600 25px Poppins,Arial';g.fillText(r[0],60,y);if(d){g.fillStyle='#F5F3EF';g.font='600 28px Poppins,Arial';g.fillText(r[1],250,y+1);g.fillStyle='#5fd08a';g.font='700 32px Poppins,Arial';g.fillText('✓',W-90,y+2)}})},0);
  O.tab=new THREE.Group();scene.add(O.tab);box(.5,.34,.02,M(0x0b0b0c,{roughness:.3}),0,0,-.012,O.tab);const tp=mesh(new THREE.PlaneGeometry(.47,.31),new THREE.MeshBasicMaterial({map:O.tabT}),0,0,0,O.tab);tp.castShadow=false;O.tabL=new THREE.PointLight(0x9fd0ff,0,3,2);O.tab.add(O.tabL);
  O.nb=new THREE.Group();scene.add(O.nb);const nbm=cyl(.4,.55,M(0xe6ebf0,{metalness:.95,roughness:.12,emissive:0x223344}),0,0,0,O.nb,24);nbm.rotation.z=Math.PI/2;O.nbH=halo(0x9fd0ff,2.4,0,0,0,O.nb);
  // people
  O.te=figure({vest:0xF08A1C,hat:0xF2C230});
  // storekeeper's handheld scanner and its beam
  O.scan=new THREE.Group();scene.add(O.scan);box(.09,.2,.05,M(0x15181c,{roughness:.4}),0,0,0,O.scan);box(.07,.1,.012,new THREE.MeshBasicMaterial({color:0x58c7ff}),0,.03,.03,O.scan);
  O.beam=mesh(new THREE.CylinderGeometry(.015,.085,1,10,1,true),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}),0,-5,0);O.beam.castShadow=false;O.beamH=halo(0xff3030,1.5,0,-5,0);
  O.flash=halo(0xffffff,7,0,-5,0);O.flashL=new THREE.PointLight(0xffffff,0,14,2);scene.add(O.flashL);
  // flow pulses on the discharge line
  O.flow=[];for(let i=0;i<12;i++){const s=mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:0x7fd0ff,transparent:true}),0,-5,0);s.castShadow=false;s.h=halo(0x4fb8ff,1.6,0,0,0,s);O.flow.push(s)}
  // the city the plant serves: a valley town at first light (generic, not a real place)
  {const C=O.city=new THREE.Group();C.position.set(CX,0,CZ);scene.add(C);let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
   const gp=mesh(new THREE.PlaneGeometry(640,520),M(0x14181d,{roughness:1}),0,.03,20,C);gp.rotation.x=-Math.PI/2;gp.castShadow=false;
   const wt=v=>ctex(64,128,(g,W,Hh)=>{g.fillStyle='#161c24';g.fillRect(0,0,W,Hh);let q=v*97+3;for(let y=0;y<10;y++)for(let x=0;x<4;x++){q=(q*16807)%2147483647;const lit=q/2147483647<.5;g.fillStyle=lit?(q%5?'#ffd79a':'#cfe6ff'):'#1e2732';g.fillRect(4+x*15,5+y*12.3,10,7)}});
   O.cm=[[1,1],[2,2],[2,4],[3,7]].map((r,i)=>{const t=wt(i);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r[0],r[1]);return new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.5,roughness:.8})});
   const roof=M(0x10141a),nb=(w,h,d,x,z)=>{const m=O.cm[h>30?3:h>16?2:h>8?1:0],b=box(w,h,d,m,x,h/2,z,C);b.castShadow=false;const r=box(w+.4,.5,d+.4,roof,x,h+.2,z,C);r.castShadow=false;return b};
   for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){if(R()<.12)continue;const dd=Math.hypot(i*.9,j),h=dd<1.7?26+R()*28:dd<3.1?11+R()*13:4+R()*7;nb(8+R()*3,h,8+R()*3,i*16+(R()-.5)*3,j*16+(R()-.5)*3)}
   // hospital with a lit sign, homes in the foreground
   nb(18,13,12,58,58);const hs=ctex(128,128,(g,W)=>{g.fillStyle='#1f6fb8';g.fillRect(0,0,W,W);g.fillStyle='#fff';g.font='700 104px Poppins,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('H',W/2,W/2+6)});const hp=mesh(new THREE.PlaneGeometry(4.2,4.2),new THREE.MeshBasicMaterial({map:hs}),58,10,64.1,C);hp.castShadow=false;halo(0x6fb4ff,14,58,10,64.6,C);
   const hw=new THREE.MeshBasicMaterial({color:0xffd79a}),hm=[M(0x3a3f47),M(0x4a4038),M(0x34404a)],rf=M(0x23272d);O.hw=[];
   for(let k=0;k<26;k++){const x=-78+(k%13)*12.5+(R()-.5)*3,z=92+Math.floor(k/13)*15+(R()-.5)*3,b=box(6,3.2,5.5,hm[k%3],x,1.6,z,C);b.castShadow=false;const r=mesh(new THREE.ConeGeometry(4.6,2.4,4),rf,x,4.4,z,C);r.rotation.y=Math.PI/4;r.castShadow=false;const w=mesh(new THREE.PlaneGeometry(1.5,1.1),hw.clone(),x+(R()-.5)*2,1.8,z+2.78,C);w.castShadow=false;w.userData.on=R();O.hw.push(w)}
   // street lamps as one cloud of points, traffic, a light-rail train
   const lp=[];for(let i=-5;i<=5;i++)for(let j=-4;j<=5;j++){lp.push(i*16+8,3.2,j*16-8)}for(let k=0;k<14;k++)lp.push(-80+k*12.5,3.2,84);
   const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lp),3));O.lamps=new THREE.Points(lg,new THREE.PointsMaterial({map:glowTex,color:0xffc878,size:7,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));C.add(O.lamps);
   O.cars=[];for(let k=0;k<34;k++){const hz=k%2===0,ln=hz?(Math.floor(R()*10)-4)*16-8:(Math.floor(R()*11)-5)*16+8,dir=R()<.5?1:-1,c=halo(dir>0?0xfff2d0:0xff4030,3.2,0,1,0,C);c.userData={hz,ln:ln+dir*1.2,dir,sp:6+R()*7,of:R()*200};O.cars.push(c)}
   O.train=new THREE.Group();C.add(O.train);for(let k=0;k<3;k++){const b=box(11,2.6,2.6,M(0xd9dde2,{roughness:.5,metalness:.4}),k*11.6,2.1,0,O.train);b.castShadow=false;const w=mesh(new THREE.PlaneGeometry(9.6,.9),new THREE.MeshBasicMaterial({color:0xfff0c8}),k*11.6,2.5,1.32,O.train);w.castShadow=false}halo(0xffffff,6,-6,2,0,O.train);
   const trk=box(260,.12,3.4,M(0x2a2e33),0,.1,76,C);trk.castShadow=false;
   // mountains behind, snow on top; transmission line arriving from the plant
   [[-250,120,110],[-90,150,130],[70,135,120],[240,125,115]].forEach((m,i)=>{const b=mesh(new THREE.ConeGeometry(m[2],m[1],7),M(0x2a3550,{roughness:1,flatShading:true}),m[0],m[1]/2-4,-250,C);b.castShadow=false;b.rotation.y=i*1.7});
   [[-190,64,50],[-120,88,62],[-50,70,56],[20,96,66],[95,74,58],[165,90,64],[230,62,50]].forEach((m,i)=>{const b=mesh(new THREE.ConeGeometry(m[2],m[1],6),M(0x1b2433,{roughness:1,flatShading:true}),m[0],m[1]/2-2,-150-(i%2)*26,C);b.castShadow=false;b.rotation.y=i;const sn=mesh(new THREE.ConeGeometry(m[2]*.3,m[1]*.3,6),M(0xaeb9c9,{roughness:1,flatShading:true}),m[0],m[1]*.85-2,-150-(i%2)*26,C);sn.castShadow=false;sn.rotation.y=i});
   const tw=new THREE.MeshBasicMaterial({color:0x8a94a0,wireframe:true}),TP=[[118,172],[92,138],[68,104],[48,70]];
   TP.forEach((p,i)=>{const t=mesh(new THREE.ConeGeometry(3.4,24,4,5),tw,p[0],12,p[1],C);t.castShadow=false;[17.5,21].forEach(y=>{const a=box(10-(y>20?3:0),.3,.3,M(0x8a94a0),p[0],y,p[1],C);a.castShadow=false;a.rotation.y=.62});
     if(i){const q=TP[i-1],L=Math.hypot(p[0]-q[0],p[1]-q[1]);[-4,0,4].forEach(o=>{const w=cyl(.07,L,M(0x9aa3ad,{metalness:.6}),(p[0]+q[0])/2+o*.8,17.5-(o?0:-3.5)-1,(p[1]+q[1])/2-o*.55,C,5);w.castShadow=false;w.rotation.z=Math.PI/2;w.rotation.y=-Math.atan2(p[1]-q[1],p[0]-q[0])})}});
   O.cd=[halo(0xff8f3e,820,-30,14,-300,C),halo(0xff6a5a,1300,40,60,-330,C)];O.cd.forEach(h=>{h.material.fog=false;h.material.toneMapped=false;h.material.opacity=0});C.visible=false}
  O.sparks=[];for(let i=0;i<16;i++){const s=halo(0xffc46a,.22,0,-5,0);O.sparks.push(s)}
}

/* ---------- camera plan ---------- */
const SH=[ // [start, end, pos0, pos1, look0, look1, fov0, fov1]
 [0,8.5,[46,34,62],[24,12.5,30],[0,3,-6],[0,2,-2],40,36],
 [8.5,15.5,[6.6,1.0,6.2],[-4.4,1.7,6.4],[0,1.15,0],[0,1.1,0],32,30],
 [15.5,23.5,[-18.2,2.35,14.6],[-14.6,1.9,11.6],[-12.6,1.7,6.2],[-12.9,1.8,6],34,30],
 [23.5,30.5,[.4,1.7,10.4],[-.5,1.85,8.9],[-1.1,1.85,3.5],[-1.3,1.9,3.5],30,28],
 [30.5,38.5,[9.4,5.6,10.2],[6.2,2.5,7.6],[.4,1,0],[.8,1.1,0],36,33],
 [38.5,47,[9.4,1.75,16.4],[14.9,2.05,13.4],[9,1.2,8],[11.9,1.2,9.8],34,30],
 [47,54.5,[-4.4,.8,9.3],[-.6,1.15,7.6],[-6,.8,3],[-1.4,.9,2.4],36,32],
 [54.5,66.5,null,null,null,null,34,30],
 [66.5,75.5,[2.25,2.0,2.75],[1.85,1.88,2.4],[.72,1.33,1.3],[.72,1.33,1.3],30,26],
 [75.5,84.5,[7.6,2.5,8.6],[11.5,7.5,15.5],[.5,1.5,-1],[3,3,-6],36,38],
 [84.5,90.5,[12,8,17],[36,17,58],[2,3,-6],[-4,10,-26],38,41],
 [90.5,DUR,[CX+118,50,CZ+204],[CX+56,25,CZ+146],[CX+12,10,CZ+24],[CX-6,17,CZ-14],41,37]];
const TE_P0=[3.9,3.5],TE_C=[11.5,10.05],TE_W=[.62,1.95];
const P_IN=[TE_P0,[7.7,12.1],[10,12.1],[10,10.45],TE_C],P_OUT=[TE_C,[10,10.45],[10,12.1],[7.4,11.6],TE_W];
function poly(P,k){const L=[];let T=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(d);T+=d}let d=cl(k)*T;
  for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const u=cl(d/L[i]),h=Math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);let h0=i?Math.atan2(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]):h,dh=h-h0;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;return [lerp(P[i][0],P[i+1][0],u),lerp(P[i][1],P[i+1][1],u),h0+dh*cl(d/.7)]}d-=L[i]}}
const SK_S=[10.85,7.05],SK_K=[11.4,8.1];
function skAt(t){if(t<41.9)return [SK_S[0],SK_S[1],Math.PI,0];if(t<43.1){const k=eio((t-41.9)/1.2);return [lerp(SK_S[0],SK_K[0],k),lerp(SK_S[1],SK_K[1],k),lerp(Math.PI,0,cl(k*1.6)),1]}return [SK_K[0],SK_K[1],0,0]}
function techAt(t){ // x,z,facing,walking
  if(t<37.2)return [TE_P0[0],TE_P0[1],-2.2,0];
  if(t<44.6){const k=(t-37.2)/7.4,e=k*.75+eio(k)*.25,q=poly(P_IN,e);return [q[0],q[1],k>.97?Math.PI:q[2],k<1?1:0]}
  if(t<46.7)return [TE_C[0],TE_C[1],Math.PI,0];
  if(t<54){const k=(t-46.7)/7.3,e=k*.75+eio(k)*.25,q=poly(P_OUT,e);return [q[0],q[1],k>.96?Math.PI:q[2],k<1?1:0]}
  if(t<76.5)return [TE_W[0],TE_W[1],Math.PI,0];
  if(t<79.5){const k=eio(cl((t-76.5)/3));return [lerp(TE_W[0],3.2,k),lerp(TE_W[1],4.1,k),lerp(Math.PI,Math.PI*1.0-.5,k),k<1?1:0]}
  return [3.2,4.1,Math.PI-.5,0]}

/* ---------- photo layer ---------- */
// Real images (closing/ and opening/) in place of the drawn 3D, shot by shot, with the same times, titles and screens.
// All of them must be loaded; otherwise, and on phones, the 3D film plays. The change happens only at a cut.
const IMG={plant:'opening/plant',room:'opening/control-room',pump:'closing/pump',bearing:'closing/bearing',secured:'closing/secured',parts:'closing/parts',tools:'closing/tools',work:'closing/work',city:'closing/city',window:'closing/window',handover:'closing/handover',scan:'closing/scan',old:'closing/old',fitted:'closing/new',closed:'closing/closed'};
const PS={ // shot: image, view center and zoom at start and end, depth
 0:['plant',[.5,.42],1.02,[.5,.42],1.16,.05],1:['pump',[.5,.5],1.02,[.6,.5],1.24,.1],2:['room',[.53,.42],1.42,[.53,.4],1.62,.05],3:['bearing',[.57,.5],1.16,[.6,.5],1.26,.08],
 4:['secured',[.52,.5],1.05,[.57,.52],1.17,.12],5:['parts',[.46,.55],1.08,[.44,.57],1.2,.1],6:['tools',[.55,.56],1.08,[.58,.58],1.2,.12],7:['work',[.5,.5],1.03,[.58,.5],1.24,.1],
 8:['bearing',[.58,.5],1.1,[.6,.5],1.2,.08],9:['pump',[.58,.5],1.26,[.5,.5],1.03,.1],'5a':['handover',[.5,.58],1.06,[.42,.62],1.22,.08],'5b':['scan',[.583,.583],1.2,[.6,.59],1.25,.06],'7b':['old',[.5,.62],1.35,[.5,.66],1.6,.04],'7c':['fitted',[.52,.5],1.04,[.58,.5],1.14,.08],
 // the narrated ending
 ew:['window',[.56,.5],1.02,[.68,.56],1.5,.08],ec:['city',[.52,.5],1.2,[.5,.5],1.02,.05],eo:['old',[.52,.6],1.6,[.52,.59],1.95,.03],eh:['handover',[.4,.62],1.24,[.36,.64],1.42,.08],en:['fitted',[.56,.5],1.08,[.6,.5],1.2,.08],ed:['closed',[.46,.47],1.09,[.45,.46],1.15,.05],ep:['plant',[.5,.42],1.12,[.5,.42],1.04,.05],
 99:['room',[.36,.4],1.45,[.36,.38],1.58,.04]};
const P={tex:{},n:0,bad:false,on:false,mat:null},NOPH=location.protocol==='file:'||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600);
function photoLoad(){
  if(NOPH||P.mat)return;const L=new THREE.TextureLoader(),flat=t=>{t.encoding=THREE.LinearEncoding;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter};
  const one=(k,u)=>{P.n++;P.tex[k]=L.load(u,t=>{flat(t);P.n--},undefined,()=>{P.bad=true})};
  Object.keys(IMG).forEach(k=>{one(k,IMG[k]+'.webp');one(k+'M',IMG[k]+'-map.png')});
  P.scr=new THREE.CanvasTexture(O.scr.image);flat(P.scr);
  P.mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{im:{value:null},mp:{value:null},sc:{value:P.scr},c:{value:new THREE.Vector2(.5,.5)},z:{value:1},par:{value:0},cov:{value:new THREE.Vector2(1,1)},ex:{value:1},tint:{value:new THREE.Vector3(1,1,1)},scr:{value:0},glow:{value:new THREE.Vector4(0,0,0,0)}},
    vertexShader:'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 v;uniform sampler2D im,mp,sc;uniform vec2 c,cov;uniform float z,par,ex,scr;uniform vec3 tint;uniform vec4 glow;
vec2 f(vec2 u){return vec2(u.x,1.-u.y);}
void main(){vec2 q=(v-.5)*cov/z,u=c+q;float d=texture2D(mp,f(clamp(u,0.,1.))).r;u=clamp(c+q/(1.+par*d),.001,.999);vec3 k=texture2D(im,f(u)).rgb;
if(scr>.5){vec2 w=(u-vec2(.4125,.272))/vec2(.2625,.231);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float m=smoothstep(.25,.6,texture2D(mp,f(u)).g);k=mix(k,texture2D(sc,f(w)).rgb*1.05,m);}}
vec2 g=(u-glow.xy)*vec2(1.78,1.);k=k*tint*ex;k+=vec3(1.,.72,.42)*glow.z*exp(-dot(g,g)*glow.w);gl_FragColor=vec4(k,1.);}`});
  P.scene=new THREE.Scene();P.scene.add(Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2,2),P.mat),{frustumCulled:false}));P.cam=new THREE.Camera()}
const photoReady=()=>!!P.mat&&!P.bad&&P.n===0;
function photoDraw(si,k,tt,ap){
  const s=PS[si],u=P.mat.uniforms,e=k*.7+k*k*(3-2*k)*.3,z=lerp(s[2],s[4],e),A=camera.aspect/(16/9),cv=A>1?[1,1/A]:[A,1],hx=.5*cv[0]/z,hy=.5*cv[1]/z;
  u.im.value=P.tex[s[0]];u.mp.value=P.tex[s[0]+'M'];u.cov.value.set(cv[0],cv[1]);u.z.value=z;u.par.value=s[5]*(.35+.65*(s[4]>s[2]?e:1-e));
  u.c.value.set(cl(lerp(s[1][0],s[3][0],e),hx,1-hx),cl(lerp(s[1][1],s[3][1],e),hy,1-hy));u.scr.value=s[0]==='room'?1:0;
  let ex=1,tn=[1,1,1],gl=[0,0,0,1];
  if(si===0){ex=.72;tn=[.8,.9,1.08]}
  else if(si==='ec'){const d=sm(0,.8,k);ex=lerp(.5,1.02,d);tn=[lerp(.72,1.02,d),lerp(.86,1,d),lerp(1.15,.98,d)];gl=[.735,.265,.34*d,9]}
  else if(si==='ep'){ex=.55;tn=[.8,.95,1.12]}else if(si==='eh'||si==='5a')ex=1.2
  u.ex.value=ex;u.tint.value.set(...tn);u.glow.value.set(...gl);renderer.render(P.scene,P.cam)}

/* ---------- one frame ---------- */
const tmpA=()=>V(0,0,0);let camP,camL;
function frame(tr,rt){
  linesAt(tr);tr=warp(tr);const ep=tr>=EPI?tr-EPI:-1;
  // in the ending the world stays on the city at dawn: it is what the 3D film shows behind the titles
  const ap=tr>=T_INS&&tr<EPI?tr-T_INS:-1,t=tr<T_INS?tr:ap>=0?T_INS-.001:90.6+Math.min(ep*.55,15.3),tt=Math.min(t,DUR);
  // sky and light
  const d=sm(81,99,tt),bg=new THREE.Color(0x070b12).lerp(new THREE.Color(0x3c4a68),d);scene.background.copy(bg);scene.fog.color.copy(bg);scene.fog.density=lerp(.0105,.0062,d);
  O.hemi.intensity=lerp(.42,.78,d);O.sun.intensity=d*2.1;O.moon.intensity=lerp(.5,.25,d);O.stars.material.opacity=1-d;O.dawn.material.opacity=d*.62;O.dawn2.material.opacity=d*.2;O.av.material.opacity=.5+.5*Math.sin(rt*3);
  O.plume.forEach((p,i)=>{const k=((rt*.05+i/O.plume.length)%1);p.position.set(-52+k*14,30+k*34,-58+k*5);p.scale.setScalar(12+k*20);p.material.opacity=(1-k)*k*.55*(.3+.25*d)});
  // beacons: A alarm red -> isolated amber -> restored green; B standby -> running
  const pulse=.5+.5*Math.sin(rt*5);
  if(tt<19)setBeacon(O.A,0xff2a1f,pulse);else if(tt<78)setBeacon(O.A,0xffa51f,.45);else setBeacon(O.A,0x30e070,.7+.3*Math.sin(rt*2));
  if(tt<19)setBeacon(O.B,0x3a8bff,.25);else if(tt<79)setBeacon(O.B,0x30e070,.8);else setBeacon(O.B,0x3a8bff,.3);
  // control room screen, package, permits
  const sOk=ap>=3.85?'a1':ap>=0?'a0':tt>=19;if(O._s!==sOk){O._s=sOk;O.scr.redraw(sOk);if(P.scr)P.scr.needsUpdate=true}
  O.re.visible=ap>=0;if(ap>=0){O.re.armR.rotation.x=-1.9+Math.sin(rt*2)*.06;O.re.armL.rotation.x=-.5}
  const pk=sm(23.6,24.6,tt)*(1-sm(30,30.6,tt));O.pkg.visible=O.pkgH.visible=pk>.01;O.pkg.scale.setScalar(.5+.32*pk);O.pkg.material.opacity=pk;O.pkg.position.y=1.95+Math.sin(rt*1.4)*.03;O.pkgH.material.opacity=pk*.16;
  const pn=tt<24.6?0:Math.min(5,Math.floor((tt-24.6)/.85)+1);if(O._p!==pn){O._p=pn;O.pkgT.redraw(tt<56?pn:5)}
  const pr=tt<31.2?0:tt<32.6?1:tt<34?2:tt<35.6?3:4;const prn=tt>79?0:pr;if(O._r!==prn){O._r=prn;O.perT.redraw(tt>79?4:pr)}
  // barricade rises, lock drops; both clear at return to service
  const b=sm(34,36.4,tt)*(1-sm(77,78.6,tt));O.bar.visible=b>.01;O.bar.children.forEach((c,i)=>{if(c.userData.tape){c.position.y=1*b;c.scale.y=b}else{const k=cl(b*1.6-i*.1);c.scale.y=Math.max(.001,k)}});
  const lk=cl((tt-32.6)/.7),bounce=lk<1?1-Math.pow(1-lk,2):1,lf=1-sm(77,77.8,tt);O.lock.visible=tt>32.6&&lf>.01;O.lock.position.set(4.3,lerp(4.4,2.05,bounce)+(lk>=1&&tt<33.8?Math.abs(Math.sin((tt-33.3)*14))*.05*(33.8-tt)*2:0)+(1-lf)*1.5,.42);O.lock.rotation.z=Math.sin(rt*2)*.05;
  // technician, kit, cart
  const te=techAt(tt);O.te.position.x=te[0];O.te.position.z=te[1];O.te.rotation.y=te[2];walk(O.te,rt*8.2,te[3]);
  if(!te[3]){O.te.armL.rotation.x=0;O.te.armR.rotation.x=0;O.te.position.y=0}
  const carry=tt>=46.4&&tt<54,sk=skAt(tt);O.sk.position.x=sk[0];O.sk.position.z=sk[1];O.sk.rotation.y=sk[2];walk(O.sk,rt*8.2,sk[3]);if(!sk[3]){O.sk.position.y=0;O.sk.armL.rotation.x=O.sk.armR.rotation.x=0}
  const hx=sk[0]+Math.sin(sk[2])*.42,hz=sk[1]+Math.cos(sk[2])*.42,SH0=[10.85,1.72,6.2],CT=[11.5,1.36,8.75];
  if(tt<41.5){O.kit.position.set(SH0[0],SH0[1],SH0[2]);O.kit.rotation.y=0}
  else if(tt<41.9){const k=eio((tt-41.5)/.4);O.kit.position.set(lerp(SH0[0],hx,k),lerp(SH0[1],1.12,k),lerp(SH0[2],hz,k))}
  else if(tt<43.1){O.kit.position.set(hx,1.12+O.sk.position.y,hz);O.kit.rotation.y=sk[2]}
  else if(tt<43.5){const k=eio((tt-43.1)/.4);O.kit.position.set(lerp(hx,CT[0],k),lerp(1.12,CT[1],k),lerp(hz,CT[2],k));O.kit.rotation.y=0}
  else if(tt<45.4){O.kit.position.set(CT[0],CT[1],CT[2]);O.kit.rotation.y=0}
  else if(tt<46.4){const k=eio((tt-45.4)/1);O.kit.position.set(CT[0],lerp(CT[1],1.12,k),lerp(CT[2],TE_C[1]-.42,k))}
  else if(carry){O.kit.position.set(te[0]+Math.sin(te[2])*.42,1.1+O.te.position.y,te[1]+Math.cos(te[2])*.42);O.kit.rotation.y=te[2];O.te.armL.rotation.x=O.te.armR.rotation.x=-1.05}
  else{O.kit.position.set(1.75,.2,2.55);O.kit.rotation.y=.3}
  O.kitH.material.opacity=tt<46.4?.45+.3*Math.sin(rt*4):.12;
  // the storekeeper: scan the bin, pick, scan the part ID, key the quantity, issue, hand over
  const sBin=tt>=40.2&&tt<41.5,sPart=tt>=43.6&&tt<44.6,sQty=tt>=44.6&&tt<45.3,hold=tt>=41.5&&tt<43.5;
  if(hold){O.sk.armL.rotation.x=O.sk.armR.rotation.x=-1.05}else if(sBin||sPart){O.sk.armR.rotation.x=-1.7;O.sk.armL.rotation.x=-.4}else if(sQty){O.sk.armR.rotation.x=-1.5;O.sk.armL.rotation.x=-1.35+Math.sin(rt*14)*.12}else if(tt>=45.4&&tt<46.4){O.sk.armL.rotation.x=O.sk.armR.rotation.x=-1.15}
  O.scan.visible=tt>=38&&tt<47&&!hold;const sa=sBin?V(11.1,1.62,6.75):sPart||sQty?V(11.78,1.8,8.36):V(sk[0]+.33*Math.cos(sk[2]),1.0,sk[1]-.33*Math.sin(sk[2]));O.scan.position.copy(sa);O.scan.rotation.set(sBin?-1.1:sPart||sQty?1.1:0,0,0);O.scan.scale.setScalar(sBin||sPart||sQty?1.5:1);
  const bm=(tt>=40.4&&tt<41.4)||(tt>=43.7&&tt<44.5);O.beam.visible=O.beamH.visible=bm;if(bm){const b2=sBin?V(10.85+Math.sin(rt*9)*.14,1.4,6.53):V(11.5+Math.sin(rt*9)*.22,1.58,8.78),a2=sa.clone(),mid=a2.clone().add(b2).multiplyScalar(.5);O.beam.position.copy(mid);O.beam.scale.set(1,a2.distanceTo(b2),1);O.beam.lookAt(b2);O.beam.rotateX(Math.PI/2);O.beamH.position.copy(b2);O.beamH.material.opacity=.6+.4*Math.sin(rt*30)}
  if(tt>=45.4&&tt<46.4){O.te.armL.rotation.x=O.te.armR.rotation.x=-1.05*sm(45.4,46.2,tt)}
  const ck=eio(cl((tt-47.3)/5.6));O.cart.position.set(lerp(-7.4,-1.55,ck),0,lerp(4.3,3.35,ck));O.cart.rotation.y=.12;O.cart.visible=tt>46.8;
  // execution: wrench arm, sparks, bearing swap
  if(tt>=54.5&&tt<66.5){O.te.armR.rotation.x=-1.25+Math.sin(rt*7)*.42;O.te.armL.rotation.x=-.9;O.te.torso.rotation.x=.12}else O.te.torso.rotation.x=0;
  const out=sm(57.5,59.3,tt),inn=sm(60.2,62,tt);O.A.bearing.position.set(.52,1.02+out*.25,out*1.5);O.A.bearing.visible=out<.99;
  O.nb.visible=tt>=59.4;O.nb.position.set(.52,1.02+(1-inn)*.25,(1-inn)*1.5);O.nbH.material.opacity=(tt>=59.4?.75:0)*(1-sm(64,66,tt)*.8);
  O.sparks.forEach((s,i)=>{const act=(tt>55&&tt<57.4)||(tt>62.2&&tt<64.6),k=((rt*1.9+i*.137)%1);s.material.opacity=act?(1-k):0;const a=i*2.4;s.position.set(.55+Math.cos(a)*k*.9,1.25+k*(1.1-k*1.6),.55+Math.sin(a)*k*.5+k*.5)});
  // the tablet with Digital Work: tap Start, take a photo, close out
  const tStart=tt>=54.7&&tt<57.4,tPhoto=tt>=62.9&&tt<65.7,tClose=tt>=66.5&&tt<76.3;O.tab.visible=tStart||tPhoto||tClose;O.tabL.intensity=O.tab.visible?.9:0;
  if(tStart){O.tab.position.set(TE_W[0],1.32,TE_W[1]-.46);O.tab.rotation.set(-.6,0,0);O.tab.scale.setScalar(1.15);O.te.armL.rotation.x=-1.1;O.te.armR.rotation.x=-1.1+(tt>56&&tt<56.5?-.18:0)}
  if(tPhoto){O.tab.position.set(TE_W[0],1.52,TE_W[1]-.5);O.tab.rotation.set(.12,Math.PI,0);O.tab.scale.setScalar(1.15);O.te.armL.rotation.x=O.te.armR.rotation.x=-1.5;O.te.torso.rotation.x=0}
  if(tClose){O.tab.position.set(TE_W[0]+.12,1.34,TE_W[1]-.62);O.tab.rotation.set(-.75,.62,0,'YXZ');O.tab.scale.setScalar(1.55);O.te.armL.rotation.x=O.te.armR.rotation.x=-1.15}
  const fl=Math.max(0,1-Math.abs(tt-63.85)/.16);O.flash.position.set(TE_W[0],1.5,TE_W[1]-.7);O.flash.material.opacity=fl;O.flashL.position.set(TE_W[0],1.6,TE_W[1]-.6);O.flashL.intensity=fl*9;
  const tn=[67.2,67.7,68.8,69.9,73.7,74.5].filter(x=>tt>=x).length;if(O._t!==tn){O._t=tn;O.tabT.redraw(tn)}
  if(tt>=80.5){O.te.armR.rotation.x=-2.75;O.te.armR.rotation.z=-.25}else O.te.armR.rotation.z=0;
  // flow: B carries the load during the window, A returns after
  O.flow.forEach((s,i)=>{const onA=tt>=79.5,onB=tt>=19&&tt<81,src=i%2?(onA?O.A:null):(onB?O.B:(onA?O.A:null));if(!src){s.visible=false;return}s.visible=true;const k=((rt*.33+i/O.flow.length)%1),z0=src.position.z;
    if(k<.12)s.position.set(1.62,1.9+k/.12*1.25,z0);else if(k<.55)s.position.set(1.62,3.15,z0-(k-.12)/.43*(10.2+ (z0?-5.4:0)));else s.position.set(1.62+(k-.55)/.45*17,3.15+(k-.55)/.45*3.1,-10.2);s.material.opacity=Math.sin(k*Math.PI)});
  // the city: lights come on house by house, traffic and the first train of the day
  const cty=tt>=90.3;O.city.visible=cty;if(cty){scene.fog.density=.0026;const c=sm(90.5,99,tt);O.cm.forEach((m,i)=>m.emissiveIntensity=.55+.75*sm(90.5+i*.8,96+i*.8,tt));O.hw.forEach(w=>{w.material.color.setHex(tt>91+w.userData.on*6.5?0xffd79a:0x20242a)});
    O.lamps.material.opacity=1-c*.35;O.cars.forEach(v=>{const u=v.userData,q=((rt*u.sp*u.dir+u.of)%190+190)%190-95;u.hz?v.position.set(q,1.1,u.ln):v.position.set(u.ln,1.1,q*.8)});
    O.train.position.set(lerp(120,-150,cl((tt-90.5)/15.5)),0,76);O.cd[0].material.opacity=.3+d*.4;O.cd[1].material.opacity=.1+d*.16}
  // camera
  let si=SH.findIndex(s=>tt>=s[0]&&tt<s[1]);if(si<0)si=SH.length-1;const s=SH[si],k=cl((tt-s[0])/(s[1]-s[0])),e=si===0||si===10||si===11?1-Math.pow(1-k,2.2):eio(k)*.6+k*.4;
  if(si===7){const a=lerp(-.95,.9,e),R=lerp(5.4,4.1,e);camP=V(.7+Math.sin(a)*R,lerp(1.55,2.7,e),.9+Math.cos(a)*R);camL=V(.6,1.2,.6)}
  else{camP=V(lerp(s[2][0],s[3][0],e),lerp(s[2][1],s[3][1],e),lerp(s[2][2],s[3][2],e));camL=V(lerp(s[4][0],s[5][0],e),lerp(s[4][1],s[5][1],e),lerp(s[4][2],s[5][2],e));
    if(si===5){const k1=sm(39.4,40.2,tt),k2=sm(43,44,tt),sx=lerp(lerp(te[0],O.sk.position.x,k1),11.5,k2),sz=lerp(lerp(te[1]-1,O.sk.position.z-.4,k1),9.1,k2);camL.set(sx,lerp(1.2,1.35,k1),sz)}
    if(si===6){camL.set(O.cart.position.x+.4,.85,O.cart.position.z-.2)}}
  if(ap>=0){const e2=eio(ap/INS)*.5+ap/INS*.5;camP=V(lerp(-9.9,-11.0,e2),lerp(2.3,2.05,e2),lerp(13.2,11.4,e2));camL=V(-12.7,2.05,6)}
  if(t>DUR){const x=(t-DUR)*.35;camP.x+=x;camP.y+=x*.3;camP.z+=x*.5}
  camP.x+=Math.sin(rt*.9)*.035;camP.y+=Math.sin(rt*1.3+1)*.028;
  camera.position.copy(camP);camera.fov=ap>=0?lerp(35,31,ap/INS):lerp(s[6],s[7],e);camera.updateProjectionMatrix();camera.lookAt(camL);
  O.key.intensity=lerp(1.9,1.0,d);
  const er=ep>=0?EC.filter(c=>ep>=c[0]).length-1:-1,ec=er<0?null:EC[er],sh=ec?ec[1]:ap>=0?99:si===5?(tt<41?'5a':tt<45.1?'5b':5):si===7?(tt<62.6?7:tt<64.95?'7b':'7c'):si,wait=sh===0&&tt<5&&!!P.mat&&!P.bad&&P.n>0;   // the title may start on black while the images arrive
  if(P.shot!==sh||P.wait){P.shot=sh;P.wait=wait;P.on=photoReady();H.fin.classList.toggle('fph',P.on);H.fin.dataset.s=ec?'e':ap>=0?99:si}
  const SB={'5a':[38.5,41],'5b':[41,45.1],5:[45.1,47],7:[54.5,62.6],'7b':[62.6,64.95],'7c':[64.95,66.5]}[sh],kk=ec?cl((ep-ec[0])/((EC[er+1]||[EPL])[0]-ec[0])):SB?cl((tt-SB[0])/(SB[1]-SB[0])):ap>=0?ap/INS:k;
  if(P.on&&PS[sh])photoDraw(sh,kk,tt,ap);else if(P.on)renderer.clear();else if(wait)renderer.clear();else renderer.render(scene,camera);
  show(H.wo,P.on&&pk>.3,true);show(H.pw,P.on&&sh===4&&tt>31,true);
  hudAt(ep>=0?90.4:tt,ep>=0?10:si,k,rt,ap,tr);endAt(ep,ec,kk);
  return {si:ep>=0?10:ap>=0?99:si,t,ap,ep}}

/* ---------- titles, captions, readiness and risk ---------- */
const CMT='Outer race pitted. Oil sample sent to the lab. Recheck vibration in 30 days.';
const T_START=56.2,T_STOP=73.6;
const hms=s=>{s=Math.max(0,Math.round(s));const p=n=>String(n).padStart(2,'0');return p(Math.floor(s/3600))+':'+p(Math.floor(s/60)%60)+':'+p(s%60)};
function devAt(t,rt){
  const mode=t>=39.9&&t<47?'issue':t>=54.8&&t<58.6?'start':t>=62.8&&t<66.3?'photo':t>=66.9&&t<75.3?'close':'';
  show(H.dev,!!mode,true);
  const run=cl((t-T_START)/(T_STOP-T_START)),clk=hms(run*21600);
  show(H.clk,t>=T_START&&t<77.5);H.clk.innerHTML=t<T_STOP?`<i></i>TIME WORKED · ${clk}`:'<i class="d"></i>COMPLETED · 6 h 00 min worked';
  if(!mode)return;let key=mode,b='',hd,gr=mode==='issue';
  const f=(l,v,c='')=>`<div class="fzf ${c}"><i>${l}</i><b>${v}</b></div>`,bar=c=>`<div class="fzs"><div><u></u><b>${c}</b></div><s></s></div>`,ok='<em class="fzk">✓</em>';
  if(gr){const st=t<41.1?0:t<42.6?1:t<43.8?2:t<45?3:4;key+=st+(t>40.8&&t<41.1?'p':'')+(t>=44.2?'q':'');hd=st?'Transaction':'Issue Transaction';
    if(st===0)b=`<h6>Issue from</h6><div class="fzl"><p>Store<b>STR1</b></p><p>WO - Activity<b>WO-B101</b></p><p>Activity<b>10</b></p></div><div class="fzr">${ok}<span><b>Reserved and ready</b>Thrust bearing kit</span></div><div class="fzb bl${t>40.8?' pr':''}">Start Part Scan</div>`;
    else if(st<4)b=(st<3?bar(st===1?'7316-BECBM':'A-14-03'):'<div class="fzs q"><div><b>Quantity</b></div></div>')+f('Part',st>1?'7316-BECBM':'&nbsp;',st===1?'on':'y')+f('Bin',st>2?'A-14-03':'&nbsp;',st===2?'on':st>2?'y':'')+f('Transaction Qty.',t>=44.2?'1':'&nbsp;',st===3?(t>=44.2?'y':'on'):'');
    else b=`<div class="fzd">${ok}<b>Part issued</b><span>7316-BECBM · Thrust bearing kit</span></div><div class="fzn"><i>Stock on hand in A-14-03</i><b>2 <u>→</u> 1</b></div>`+f('Charged to','WO-B101 · BFP-1A ✓','g')}
  else if(mode==='start'){const run2=t>=T_START;key+=run2?clk:t>55.9?'p':'';hd='WO-B101';
    b=`<div class="fza"><img alt="" src="closing/pump.webp"><span><i>Asset</i><b>BFP-1A</b>HP boiler feed pump</span></div><div class="fzg">${f('Crew','1 Mechanic + 1 helper')}${f('Planned','6 h')}${f('Permit · LOTO','Complete ✓','g')}${f('Parts · tools','At the job ✓','g')}</div>`+(run2?`<div class="fzb on">In progress · ${clk}</div>`:`<div class="fzb gn${t>55.9?' pr':''}">▶ Start activity</div>`)}
  else if(mode==='photo'){const n=t<64.95?0:1,sh=(t>=63.8&&t<64)||(t>=65.7&&t<65.9),sv=n?t>=65.9:t>=64;key+=n+(sh?'s':'')+(sv?'v':'');hd='Add photo · '+(n+1)+' of 2';
    b=`<div class="fzc${sh?' sh':''}"><img alt="" src="closing/${n?'new':'old'}.webp"><i></i><i></i><i></i><i></i></div><p class="fzt">${n?'New bearing fitted':'Old bearing · pitted outer race'}</p><div class="fzo${sv?' ok':''}">${sv?'✓ Photo saved':'<u></u>'}</div>`}
  else{const n=[70.4,71.1,71.8,72.5].filter(x=>t>=x).length,cm=CMT.slice(0,Math.floor(cl((t-67.3)/2.2)*CMT.length)),done=t>=T_STOP,tab=t<70;key+=n+'|'+cm.length+'|'+(done?1:0)+(t>73.3?'p':'')+(tab?'t':'');hd=done?'WO-B101 · Completed':'Record the work';gr=done;
    const nav=`<nav><span>✓ Photos</span><span class="${tab?'on':''}">${tab?'':'✓ '}Comment</span><span class="${tab?'':'on'}">Closing codes</span></nav>`;
    b=done?`<div class="fzd">${ok}<b>Work completed</b><span>BFP-1A · Replace thrust bearing</span></div><div class="fzg">${f('Actual','6 h 00 min')}${f('Planned','6 h')}</div>`+f('Photos · Comment · Closing codes','Recorded ✓','g')+'<div class="fze">Sent to the Reliability Engineer</div>'
      :tab?nav+`<div class="fzm"><div><img alt="" src="closing/old.webp">Old bearing</div><div><img alt="" src="closing/new.webp">New bearing</div></div><div class="fzw"><i>Closing comment</i>${cm||'&nbsp;'}${cm.length<CMT.length?'<em></em>':''}</div>`
      :nav+[['Problem','High vibration'],['Failure','Bearing wear'],['Cause','Lubricant contamination'],['Action','Bearing replaced, oil flushed']].map((r,i)=>f(r[0],i<n?r[1]+' ✓':'&nbsp;',i<n?'g':i===n?'on':'')).join('')+`<div class="fzb st${t>73.3?' pr':''}">■ Stop and complete</div>`}
  if(H._h!==hd+gr){H._h=hd+gr;H.devh.textContent=hd;H.dev.classList.toggle('gr',!!gr)}
  if(H._d!==key){H._d=key;H.devb.innerHTML=b}}
/* ---------- the narrated ending: it answers the opening ("eight degrees below zero... they trust the heat will be there") ---------- */
// one recording (voice/closing.mp3) starts at VO. EC, CUE and SAY follow its words: move them together
const VO=1,EC=[[0,'ew'],[5.3,'ec'],[13.35,'chart'],[16.2,'eo'],[17.75,'eh'],[18.62,'en'],[19.75,'ed'],[21.25,'ep'],[24.2,'end']];
const STEP={eo:['ASSET RISK · RCM','Know the risk.'],eh:['PLAN · SCHEDULE','Ready the work.'],en:['EXECUTE','Do it right.'],ed:['CLOSE OUT · CONTROL','Close the loop.']};
const SAY=[[1.4,'Eight below zero outside. Inside, the heat is on.'],[5.5,'The city wakes up. Nobody noticed a thing.'],[8.4,'750 megawatts delivered. Zero interruptions. A good day.'],[13.5,'It wasn’t luck. It was a sequence.'],[16.3,''],[21.3,'Everything you practiced today can run in your plant.'],[24.2,'']];
const VPATH=(()=>{let d='';for(let i=0;i<=200;i++){const u=i/200,v=(u<.2?.07:u<.58?.07+.25*Math.pow((u-.2)/.38,1.7):u<.62?.32:.32-.25*Math.min(1,(u-.62)/.05))+.005*Math.sin(i*1.8)*(.5+.5*Math.sin(i*.46));d+=(i?'L':'M')+(60+u*900).toFixed(1)+' '+(380-v*850).toFixed(1)}return d})();
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function crews(){let l=[];try{l=D.crews?D.crews():[]}catch(e){}
  H.crew.innerHTML='<h2>What you practiced today</h2><div class="fer">'+l.map(c=>{const n=c.names.slice(0,8),m=c.names.length-n.length;return `<div style="--c:${c.color}"><b>Crew ${c.id}</b><i>${esc(c.tag)}</i><p${n.length>5?' class="tw"':''}>${n.map(x=>`<span>${esc(x)}</span>`).join('')}${m>0?`<span>+${m} more</span>`:''}</p></div>`}).join('')+'</div><div class="fes"><span>Know the risk</span><span>Ready the work</span><span>Do it right</span><span>Close the loop</span></div>'}
function endAt(ep,ec,k){
  const on2=ep>=0;if(H._e!==on2){H._e=on2;H.epi.style.display=on2?'':'none';H.fin.classList.toggle('fepi',on2);if(on2)crews()}
  if(!on2)return;const n=ec[1],st=STEP[n],a=EC.findIndex(c=>c===ec),fade=[0,1,2,3,7,8].includes(a)?.3:0,q=(ep-ec[0]);
  H.cut.style.opacity=a===0?cl(1-ep/.8):fade&&q<fade?1-q/fade:a+1<EC.length&&[1,2,3,7,8].includes(a+1)&&EC[a+1][0]-ep<.18?1-(EC[a+1][0]-ep)/.18:ep>EPL+4?0:0;
  show(H.mw,n==='ec'&&ep>8.4&&ep<13.2);show(H.zi,n==='ec'&&ep>10.85&&ep<13.2);
  if(st&&H._s!==n){H._s=n;H.stp.innerHTML=`<small>${st[0]}</small><b>${st[1]}</b>`}H.stp.style.display=st?'':'none';
  H.vib.style.display=n==='chart'?'':'none';if(n==='chart'){const p=cl(k*1.15),g=s=>H.vib.querySelector(s).style;g('.fvl').strokeDashoffset=1-p;g('.fva').opacity=p>.585?1:0;g('.fvw').opacity=p>.67?1:0;g('.fvz').opacity=p>.9?1:0}
  H.crew.style.display=n==='ep'?'':'none';H.fin2.style.display=n==='end'?'':'none';if(n==='end'){show(H.f2h,ep>24.35);show(H.f2p,ep>26.2);show(H.f2l,ep>26.8)}
  // without the voice, its words are written on the screen
  const w=voiceOk()?'':(SAY.filter(x=>ep>=x[0]).pop()||[0,''])[1];if(H._w!==w){H._w=w;H.say.textContent=w}show(H.say,!!w)}
// the crew speaks during the job: [start, length, file, who, words], in seconds of the finished film. The words are also written in the lower bar
const LINES=[[9.1,6,'c01','Reliability Engineer','BFP-1A is above its vibration alert. We need to replace that bearing before it fails.'],
 [16.2,6.4,'c02','Operator','Operations confirms the window. 10 PM to 6 AM. BFP-1B carries the load.'],
 [24,3.4,'c03','Planner','Storeroom, maintenance: are parts and tools ready for tonight?'],
 [27.6,2.55,'c04','Storekeeper','Storeroom here. Bearing kit is reserved.'],
 [31.2,2.9,'c05','Operator','Pump is isolated, drained and locked out.'],
 [34.4,3.6,'c06','Technician','My lock is on. Zero energy verified. Area secured.'],
 [39.2,3.1,'c07','Storekeeper','Here it is. One thrust bearing kit, ready for you.'],
 [47.2,2.3,'c08','Technician','Part scanned. Issued to the job.'],
 [53.2,2.5,'c09','Technician','Tools are staged. We’re ready to start.'],
 [73.6,3.9,'c10','Technician','New bearing fitted. Photos and findings recorded. Work complete.'],
 [81,5.2,'c11','Operator','Locks removed. BFP-1A is running normally. The system is back up.'],
 [93,4.4,'c12','Reliability Engineer','Vibration is back to normal. The risk on BFP-1A is mitigated.']];
const CUES=[...LINES.map(l=>[l[0],l[1],l[2]]),[EPI+SLOW+VO,25,'closing']],vo={};let duck=1; // vo: file -> {st, buf, dec, on}
function linesAt(x){const l=LINES.find(q=>x>=q[0]-.05&&x<q[0]+q[1]+.35),n=l?l[2]:'';if(H._l===n)return;H._l=n;H.lin.innerHTML=l?`<b>${l[3]}</b>${l[4]}`:'';show(H.lin,!!l)}
const vMine=()=>{try{return !!(window.__audible&&window.__audible()&&(!window.__finVoice||window.__finVoice()))}catch(e){return false}},voiceOk=()=>!!(vo.closing&&vo.closing.on);
function voiceLoad(){CUES.forEach(([, ,f])=>{const v=vo[f]=vo[f]||{st:''};if(v.st==='load'||v.st==='ok')return;v.st='load';fetch('voice/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{v.buf=b;v.st='ok'}).catch(()=>{v.st='bad'})})}
function voiceStop(){Object.values(vo).forEach(v=>{const n=v.on;v.on=null;if(n&&n.src)try{const t=window.__actx().currentTime;n.g.gain.setTargetAtTime(0,t,.05);n.src.stop(t+.3)}catch(e){}});duck=1}
// only the screen that has the sound speaks; a screen that joins or reloads picks the sentence up where it should be
function voiceAt(){
  const ac=window.__actx&&window.__actx();if(!ac||!vMine()){if(Object.values(vo).some(v=>v.on))voiceStop();return}
  const x=Finale._time();duck=LINES.some(l=>x>l[0]-.35&&x<l[0]+l[1]&&vo[l[2]].on)?.4:1;
  CUES.forEach(([at,len,f])=>{const v=vo[f];if(!v)return;const due=x>=at-.6&&x<at+len;
    if(!due){if(v.on&&(x<at-.6||x>at+len+1))v.on=null;return}
    if(v.on||v.st!=='ok'||ac.state!=='running')return;const tk=v.on={};
    const play=b=>{v.dec=b;if(v.on!==tk||!on)return;const w=at-Finale._time(),src=ac.createBufferSource(),g=ac.createGain();if(-w>=b.duration)return;src.buffer=b;src.connect(g).connect(ac.destination);src.start(ac.currentTime+Math.max(0,w),Math.max(0,-w));tk.src=src;tk.g=g};
    if(v.dec)play(v.dec);else{const bad=()=>{v.st='nodec';if(v.on===tk)v.on=null},p=ac.decodeAudioData(v.buf.slice(0),play,bad);if(p&&p.catch)p.catch(()=>{})}})}
const CH=[['',''],['THE ASSET','BFP-1A feeds the boiler. If it stops, the megawatts stop.'],['01 · OPERATING WINDOW','Operations confirms the window. BFP-1B, back from its rebuild, carries the load.'],['02 · THE TASK','One clear scope. Five steps. Six hours. No surprises.'],['03 · PERMITS AND AREA','Permit signed. Energy isolated and locked. Area secured.'],['04 · PARTS','Reserved before the job. Scanned, issued and charged to the work order.'],['05 · TOOLS','Tools staged at the job before the first bolt turns.'],['EXECUTION','Start is tapped at the job. The clock measures work, not searching.'],['CLOSE-OUT','Photos, comments and closing codes, captured at the job.'],['RETURN TO SERVICE','Lock off. Area cleared. BFP-1A is back in service.'],['','']];
const TK=[19.4,26.2,35.8,46.3,52.9],RL=['Operating window','Task defined','Permits · area secured','Parts kitted','Tools staged'];
function hudBuild(){
  root.innerHTML=`<style>
#fin{position:absolute;inset:0;background:#000;overflow:hidden;font-family:Poppins,Arial,sans-serif;color:#F5F3EF;z-index:60}
#fin canvas.gl{position:absolute;inset:0;width:100%;height:100%;display:block}
#fin .fvg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(0,0,0,.62) 100%)}
#fin .fbar{position:absolute;left:0;right:0;height:9.2%;background:#000;z-index:3}#fin .fbar.t{top:0}#fin .fbar.b{bottom:0}
#fin .fcut{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:2}
#fin .fu{position:absolute;inset:0;font-size:calc(var(--u)*1px)}
#fin .feye{position:absolute;left:4.2%;top:12.2%;font-weight:700;font-size:.92em;letter-spacing:.22em;text-transform:uppercase;color:#C8322C;text-shadow:0 2px 12px #000;transition:opacity .6s}
#fin .feye b{color:#D9D9DB;font-weight:600}
#fin .fcap{position:absolute;left:4.2%;bottom:13.2%;max-width:60%;transition:opacity .45s,transform .45s}
#fin .fcap small{display:block;font-weight:700;font-size:1em;letter-spacing:.24em;color:#C8322C;margin-bottom:.5em;text-shadow:0 2px 10px #000}
#fin .fcap span{display:block;font:700 2.5em/1.18 Lora,Georgia,serif;text-shadow:0 3px 22px #000,0 0 3px #000}
#fin .frd{position:absolute;right:3.6%;top:31%;width:19.5em;background:rgba(14,16,19,.72);border:1px solid rgba(255,255,255,.14);border-radius:1em;padding:1.1em 1.2em;backdrop-filter:blur(6px);transition:opacity .6s,transform .6s}
#fin .frd h5{margin:0;font-weight:700;font-size:.78em;letter-spacing:.2em;color:#A9A9AD}
#fin .frd .fpc{font:700 3.3em/1 Lora,Georgia,serif;margin:.12em 0 .25em;transition:color .5s}
#fin .frd .frow{display:flex;align-items:center;gap:.7em;padding:.36em 0;font-size:1em;color:#8A8A8D;transition:color .4s}
#fin .frd .frow i{flex:none;width:1.35em;height:1.35em;border-radius:50%;border:2px solid #55585d;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.8em;font-weight:700;color:transparent;transition:all .4s}
#fin .frd .frow.on{color:#F5F3EF}#fin .frd .frow.on i{background:#3E9B62;border-color:#3E9B62;color:#fff;transform:scale(1.15)}
#fin .frk{position:absolute;right:3.6%;top:12.2%;width:19.5em;display:flex;align-items:center;gap:1em;background:rgba(14,16,19,.72);border:1px solid rgba(255,255,255,.14);border-radius:1em;padding:.8em 1.2em;transition:opacity .6s}
#fin .frk b{font:700 2.9em/1 Lora,Georgia,serif;min-width:2.1em}
#fin .frk div{flex:1}#fin .frk small{display:block;font-weight:700;font-size:.72em;letter-spacing:.2em;color:#A9A9AD}
#fin .frk em{display:inline-block;font-style:normal;font-weight:700;font-size:.82em;letter-spacing:.1em;border-radius:.4em;padding:.18em .6em;margin-top:.3em}
#fin .frk u{display:block;height:.34em;border-radius:.2em;background:#2a2d31;margin-top:.5em;overflow:hidden}#fin .frk u s{display:block;height:100%;border-radius:.2em}
#fin .fttl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:1;pointer-events:none}
#fin .fttl h1{margin:0;font:700 5.6em/1.05 Lora,Georgia,serif;letter-spacing:.01em;text-shadow:0 6px 40px #000,0 0 6px #000}
#fin .fttl p.fl{margin-top:1.5em;font:italic 500 1.75em Lora,Georgia,serif;letter-spacing:.02em;text-transform:none;color:#F5F3EF}#fin .fttl p{margin:.9em 0 0;font-weight:600;font-size:1.25em;letter-spacing:.32em;text-transform:uppercase;color:#D9D9DB;text-shadow:0 2px 14px #000}
#fin .fend{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,.5),rgba(0,0,0,.05) 70%);pointer-events:none}
#fin .fend h2{margin:0;max-width:17em;font:700 4.3em/1.14 Lora,Georgia,serif;text-shadow:0 6px 40px #000,0 0 8px #000}
#fin .fend h2 i{font-style:normal;color:#FF5A4F}
#fin .fend .fmth{margin-top:1.5em;display:flex;gap:.8em;align-items:center;font-weight:700;font-size:1.25em;letter-spacing:.16em}
#fin .fend .fmth span{border:1.5px solid rgba(255,255,255,.4);border-radius:.6em;padding:.4em .9em;background:rgba(14,16,19,.55)}#fin .fend .fmth span.r{background:#A11116;border-color:#C8322C}
#fin .fend img{height:3.4em;margin-top:1.8em;filter:drop-shadow(0 4px 18px #000)}
#fin .fend .fmw{margin-top:1.1em;font-weight:600;letter-spacing:.2em;font-size:1em;color:#D9D9DB;text-shadow:0 2px 12px #000}
#fin .fgr{position:absolute;inset:-50%;pointer-events:none;opacity:.07;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");animation:fingr .5s steps(4) infinite}
@keyframes fingr{25%{transform:translate(3%,-2%)}50%{transform:translate(-2%,3%)}75%{transform:translate(2%,2%)}}
#fin .fdev{position:absolute;left:4.2%;top:21.5%;width:21em;font-size:1.34em;border-radius:1.5em;background:#0b0c0e;border:.42em solid #1c1e22;box-shadow:0 1.4em 3.4em rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.12);transform:perspective(60em) rotateY(9deg) rotateX(2deg);transform-origin:0 50%;transition:opacity .45s,transform .45s;overflow:hidden}
#fin .fdev.dn{transform:perspective(60em) rotateY(22deg) translateX(-2em)}
#fin .fdev header{display:flex;align-items:center;gap:.55em;padding:.6em .9em;background:#F5F3EF;color:#141414}#fin .fdev header img{height:1.25em}#fin .fdev header b{font-size:.82em;font-weight:700}#fin .fdev header span{margin-left:auto;font-size:.56em;letter-spacing:.08em;color:#6F7073;text-transform:uppercase}
#fin .fdb{padding:.85em .95em 1em;min-height:13.6em;background:#12161b}
#fin .fdb h6{margin:0 0 .5em;font-size:.72em;letter-spacing:.16em;text-transform:uppercase;color:#7fb6e6;font-weight:700}
#fin .fdw{font-size:.8em;color:#A9A9AD;margin-bottom:.6em}
#fin .fdi{position:relative;background:#1b222a;border-radius:.6em;padding:.65em .8em;margin-bottom:.55em;overflow:hidden}#fin .fdi b{display:block;font-size:1.02em}#fin .fdi span{display:block;font-size:.74em;color:#A9A9AD;margin-top:.15em}
#fin .fdi.sc u{position:absolute;left:0;right:0;height:2px;background:#ff3b30;box-shadow:0 0 12px 3px #ff3b30;animation:fdsc .7s ease-in-out infinite alternate}@keyframes fdsc{from{top:8%}to{top:92%}}
#fin .fdh{font-size:.8em;color:#D9A23B;margin-top:.3em}
#fin .fdok{background:#1f6b43;color:#fff;border-radius:.6em;padding:.55em .8em;font-weight:700;font-size:.92em;margin:.2em 0 .45em;animation:fdpop .4s cubic-bezier(.2,1.6,.4,1)}@keyframes fdpop{from{transform:scale(.8);opacity:0}}
#fin .fdr{display:flex;justify-content:space-between;gap:1em;font-size:.8em;padding:.3em .1em;color:#A9A9AD;border-bottom:1px solid #222a33}#fin .fdr b{color:#F5F3EF;font-weight:600;text-align:right}#fin .fdr.f b{color:#5b6570}#fin .fdr.f.on b{color:#5fd08a}
#fin .fdbtn{margin-top:.7em;border-radius:.7em;padding:.7em;text-align:center;font-weight:700;font-size:1.02em;background:#2E9B5C;color:#fff;transition:transform .15s,filter .15s}#fin .fdbtn.pr{transform:scale(.94);filter:brightness(1.35)}#fin .fdbtn.on{background:#17222c;color:#5fd08a;border:1.5px solid #2E9B5C;font-variant-numeric:tabular-nums}#fin .fdbtn.stop{background:#C8322C;font-variant-numeric:tabular-nums}
#fin .fdcam{position:relative;height:7.6em;border-radius:.6em;background:linear-gradient(135deg,#39424c,#1d242b 60%,#55606b);overflow:hidden;display:flex;align-items:flex-end;justify-content:center}#fin .fdcam span{font-size:.74em;background:rgba(0,0,0,.55);padding:.2em .6em;border-radius:.4em;margin-bottom:.5em}
#fin .fdcam i{position:absolute;width:1.1em;height:1.1em;border:2px solid #fff}#fin .fdcam i:nth-child(1){left:.6em;top:.6em;border-right:0;border-bottom:0}#fin .fdcam i:nth-child(2){right:.6em;top:.6em;border-left:0;border-bottom:0}#fin .fdcam i:nth-child(3){left:.6em;bottom:.6em;border-right:0;border-top:0}#fin .fdcam i:nth-child(4){right:.6em;bottom:.6em;border-left:0;border-top:0}#fin .fdcam.sh{background:#fff}
#fin .fdth{display:flex;gap:.5em;margin-top:.55em;min-height:3.1em}#fin .fdth div{flex:1;background:#1b222a;border-radius:.5em;padding:.4em .55em;font-size:.68em;color:#A9A9AD;animation:fdpop .35s}#fin .fdth b{display:block;color:#F5F3EF;font-size:1.1em}
#fin .fdcm{background:#1b222a;border-radius:.6em;padding:.5em .7em;margin-top:.55em;font-size:.8em;min-height:4.6em;line-height:1.35}#fin .fdcm small{display:block;font-size:.82em;color:#7fb6e6;margin-bottom:.2em}#fin .fdcm em{display:inline-block;width:2px;height:1em;background:#F5F3EF;vertical-align:-.15em;margin-left:1px;animation:fdbl .6s steps(2) infinite}@keyframes fdbl{50%{opacity:0}}
#fin .fdsim{font-size:.56em;letter-spacing:.1em;text-transform:uppercase;color:#6F7073;text-align:center;padding:.35em;background:#0b0c0e}
#fin .fclk{position:absolute;left:4.2%;top:15.6%;display:flex;align-items:center;gap:.6em;font-weight:700;font-size:.92em;letter-spacing:.12em;font-variant-numeric:tabular-nums;background:rgba(14,16,19,.72);border:1px solid rgba(255,255,255,.16);border-radius:2em;padding:.4em 1em;transition:opacity .4s}
#fin .fclk i{width:.7em;height:.7em;border-radius:50%;background:#ff3b30;animation:fdbl 1s steps(2) infinite}#fin .fclk i.d{background:#5fd08a;animation:none}
#fin .fap{position:absolute;left:4.2%;top:17.5%;font-size:1.2em;width:45em;background:#f4f5f7;color:#141414;border-radius:1.1em;overflow:hidden;box-shadow:0 1.4em 3.5em rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.18);transition:opacity .5s,transform .5s cubic-bezier(.2,1.1,.4,1)}
#fin .fap header{display:flex;align-items:center;gap:.7em;background:#fff;border-bottom:1px solid #d9dde3;padding:.6em 1em}#fin .fap header img{height:1.5em}#fin .fap header b{font-size:.95em}#fin .fap header span{margin-left:auto;font-size:.78em;color:#6b7785;font-weight:600}
#fin .fapb{display:grid;grid-template-columns:1.6fr 1fr;gap:.8em;padding:.8em 1em}#fin .fap small{display:block;font-size:.62em;font-weight:700;letter-spacing:.1em;color:#6b7785}
#fin .fapc{background:#fff;border:1px solid #d9dde3;border-radius:.7em;padding:.6em .7em}#fin .fapc svg{display:block;width:100%;height:9.4em;margin-top:.3em}
#fin .ftr{fill:none;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke .4s}#fin .fmk{transition:opacity .4s}
#fin .fvs{display:grid;grid-template-columns:repeat(3,1fr);gap:.5em;margin-top:.6em}#fin .fvs div{background:#fff;border:1px solid #d9dde3;border-radius:.7em;padding:.5em .6em}#fin .fvs b{display:block;font:700 1.25em/1.2 Lora,Georgia,serif;color:#C8322C;transition:color .4s}#fin .fvs b.g{color:#1f8a55}
#fin .fring{display:flex;align-items:center;gap:.8em;background:#fff;border:1px solid #d9dde3;border-radius:.7em;padding:.5em .7em}#fin .fring svg{width:5.4em;height:5.4em;flex:none}#fin .fring circle{fill:none;stroke-width:10}#fin .fring .bg{stroke:#e5e8ec}#fin .fring .fg{stroke-linecap:round;transition:stroke .4s}#fin .fring b{font:700 2.9em/1 Lora,Georgia,serif}
#fin .fadv{margin-top:.6em;background:#fff;border:1px solid #d9dde3;border-left:.35em solid #C8322C;border-radius:.7em;padding:.5em .7em;transition:border-color .4s}#fin .fadv.g{border-left-color:#3fbf7a}#fin .fadv b{display:block;font-size:.86em;margin:.15em 0 .3em}#fin .fadv em{display:inline-block;font-style:normal;font-size:.66em;font-weight:700;letter-spacing:.06em;color:#fff;background:#C8322C;border-radius:.4em;padding:.25em .55em;transition:background .4s}#fin .fadv.g em{background:#1f8a55}
#fin .ffr{margin-top:.6em;background:#16212c;color:#fff;border-radius:.7em;padding:.55em .7em;transition:opacity .5s,transform .5s}#fin .ffr.o0{transform:translateX(1.5em)}#fin .ffr small{color:#8fb4d6}#fin .ffr span{display:block;font-size:.78em;line-height:1.4;margin-top:.2em;font-weight:500}
#fin .fap footer{font-size:.58em;color:#8a94a0;text-align:center;padding:0 0 .6em}
#fin .fvs{grid-template-columns:repeat(3,minmax(0,1fr))}#fin .fvs b.fv3{font-size:1.02em;line-height:1.47}
#fin .fpap{display:none;position:absolute;left:4.2%;top:15.5%;border-radius:.5em;overflow:hidden;box-shadow:0 1.2em 3em rgba(0,0,0,.6);transition:opacity .45s,transform .45s}#fin .fpap canvas{display:block;width:100%;height:auto}#fin.fph .fpap{display:block}
#fin .fwo{width:19.8em}#fin .fpw{width:16.5em;left:26%;top:31%}
#fin.fph[data-s="4"] .frd,#fin.fph[data-s="6"] .frd{right:auto;left:4.2%}#fin.fph .fcap small,#fin.fph .feye{color:#FF6A5F;text-shadow:0 0 .5em #000,0 1px 4px #000,0 0 1.2em #000}#fin.fph[data-s="5"] .fdev{left:49.5%}
#fin.fph .fend{background:radial-gradient(ellipse at 50% 50%,rgba(4,8,16,.62),rgba(4,8,16,.12) 75%)}
#fin .fdev{background:#1c1e22}#fin .fdev header{background:#2A6FC4;color:#fff;padding:.72em 1em}#fin .fdev header b{font-size:1.02em}#fin .fdev.gr header{background:#1E8E56}#fin .fdb{background:#EEF0F2;color:#1B1D21;padding:.7em .8em .8em;min-height:17.2em;display:flex;flex-direction:column;gap:.48em}#fin .fdb h6{color:#5C6067;margin:0}#fin .fdb i{font-style:normal}#fin .fdsim{display:flex;align-items:center;justify-content:center;gap:.7em;background:#EEF0F2;color:#5C6067;text-transform:none;letter-spacing:.02em;font-size:.6em;padding:.1em 0 .8em}#fin .fdsim img{height:1.5em}
#fin .fzf{background:#fff;border:.12em solid #fff;border-radius:.5em;padding:.32em .7em .4em}#fin .fzf i{display:block;font-size:.66em;color:#5C6067}#fin .fzf b{display:block;font-size:.95em;font-weight:600}#fin .fzf.on{border-color:#D6453C}#fin .fzf.y{border-color:#1F8A5B}#fin .fzf.y b,#fin .fzf.g b{color:#14633F}
#fin .fzl{background:#fff;border-radius:.5em}#fin .fzl p{margin:0;display:flex;justify-content:space-between;padding:.62em .8em;border-left:.22em solid #D6453C;border-bottom:1px solid #e3e5e8;font-size:.92em}#fin .fzl b{font-weight:600}
#fin .fzk{flex:none;display:flex;align-items:center;justify-content:center;width:1.7em;height:1.7em;border-radius:50%;background:#1F8A5B;color:#fff;font-style:normal;font-weight:700}#fin .fzr{display:flex;gap:.7em;align-items:center;background:#E2F3EA;border:.12em solid #1F8A5B;border-radius:.5em;padding:.55em .7em}#fin .fzr span{font-size:.8em}#fin .fzr span b{display:block;font-size:1.25em;color:#14633F}
#fin .fzb{margin-top:auto;border-radius:.6em;padding:.62em;text-align:center;font-weight:700;color:#fff;transition:transform .15s,filter .15s;font-variant-numeric:tabular-nums}#fin .fzb.bl{background:#0A6BD8}#fin .fzb.gn{background:#1F8A5B}#fin .fzb.st{background:#C8302B}#fin .fzb.on{background:#fff;color:#14633F;border:.12em solid #1F8A5B}#fin .fzb.pr{transform:scale(.94);filter:brightness(1.3)}
#fin .fzs{position:relative;background:#1B1D21;border-radius:.6em;height:6em;display:flex;align-items:center;justify-content:center;overflow:hidden}#fin .fzs div{background:#fff;border-radius:.35em;padding:.5em .9em .2em;text-align:center}#fin .fzs u{display:block;width:11em;height:2.8em;background:repeating-linear-gradient(90deg,#111 0 .12em,#fff .12em .26em,#111 .26em .5em,#fff .5em .6em,#111 .6em .68em,#fff .68em .9em)}#fin .fzs b{font-size:.92em;font-weight:600}#fin .fzs.q div{background:none;color:#fff}#fin .fzs.q b{font-size:1.4em}#fin .fzs s{position:absolute;left:6%;right:6%;height:.16em;background:#ff3b30;box-shadow:0 0 .8em .2em #ff3b30;animation:fdsc .7s ease-in-out infinite alternate}
#fin .fzd{text-align:center;padding:.3em 0 .1em}#fin .fzd .fzk{margin:0 auto .15em;font-size:1.75em;animation:fdpop .4s cubic-bezier(.2,1.6,.4,1)}#fin .fzd b{display:block;font-size:1.4em}#fin .fzd span{font-size:.76em;color:#3b3f46}#fin .fzn{background:#fff;border-radius:.5em;text-align:center;padding:.4em}#fin .fzn i{font-size:.72em;color:#5C6067}#fin .fzn b{display:block;font-size:2.5em;line-height:1.1}#fin .fzn u{text-decoration:none;color:#1F8A5B}
#fin .fza{display:flex;gap:.7em;align-items:center;background:#fff;border-radius:.5em;padding:.5em;font-size:.95em}#fin .fza img{width:8em;height:4.6em;object-fit:cover;object-position:80% 50%;border-radius:.35em}#fin .fza span{font-size:.76em}#fin .fza i{color:#5C6067}#fin .fza b{display:block;font-size:1.9em;line-height:1.15;color:#8A5200}#fin .fzg{display:grid;grid-template-columns:1fr 1fr;gap:.48em}
#fin .fzc{position:relative;height:10.6em;margin:-.7em -.8em 0;overflow:hidden;background:#000}#fin .fzc img{width:100%;height:100%;object-fit:cover}#fin .fzc i{position:absolute;width:1.5em;height:1.5em;border:.14em solid #fff}#fin .fzc i:nth-of-type(1){left:1.6em;top:1.2em;border-right:0;border-bottom:0}#fin .fzc i:nth-of-type(2){right:1.6em;top:1.2em;border-left:0;border-bottom:0}#fin .fzc i:nth-of-type(3){left:1.6em;bottom:1.2em;border-right:0;border-top:0}#fin .fzc i:nth-of-type(4){right:1.6em;bottom:1.2em;border-left:0;border-top:0}#fin .fzc.sh:after{content:"";position:absolute;inset:0;background:#fff}#fin .fzt{margin:0;text-align:center;font-weight:600;font-size:.98em}#fin .fzo{margin:auto;height:3em;display:flex;align-items:center;font-weight:700;color:#14633F}#fin .fzo u{width:2.8em;height:2.8em;border-radius:50%;background:#1B1D21;border:.28em solid #fff;box-shadow:0 0 0 .16em #1B1D21}
#fin .fdb nav{display:grid;grid-template-columns:1fr 1fr 1.25fr;gap:.35em}#fin .fdb nav span{background:#fff;border-radius:.45em;padding:.45em .1em;text-align:center;font-size:.72em;font-weight:600;color:#14633F;white-space:nowrap}#fin .fdb nav .on{background:#1D3F66;color:#fff}#fin .fzm{display:grid;grid-template-columns:1fr 1fr;gap:.48em}#fin .fzm div{background:#fff;border-radius:.45em;overflow:hidden;font-size:.76em;padding-bottom:.3em;text-indent:.6em}#fin .fzm img{display:block;width:100%;height:6.2em;object-fit:cover;margin-bottom:.25em}#fin .fzw{flex:1;background:#fff;border:.12em solid #2A6FC4;border-radius:.5em;padding:.5em .8em;font-size:1.02em;line-height:1.4}#fin .fzw i{display:block;font-size:.68em;color:#5C6067}#fin .fzw em{display:inline-block;width:.12em;height:1.1em;background:#2A6FC4;vertical-align:-.18em;margin-left:.1em}#fin .fze{text-align:center;font-weight:700;font-size:.94em;color:#1D5FB0;margin-top:auto}
#fin.fph[data-s="5"] .fdev{left:auto;right:3.6%;top:25%;transform-origin:100% 50%;transform:perspective(60em) rotateY(-7deg) rotateX(2deg)}#fin.fph[data-s="5"] .frd{opacity:0}#fin[data-s="7"] .fcap,#fin[data-s="8"] .fcap{left:34.5%;max-width:46%}#fin.fph .fvg{background:linear-gradient(0deg,rgba(0,0,0,.72) 9%,transparent 36%),radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(0,0,0,.62) 100%)}#fin.fepi .fvg{background:none}
#fin .fepx{position:absolute;inset:0;z-index:1}#fin .femw{position:absolute;left:0;right:0;top:9.2%;padding:3.2% 0 12%;text-align:center;font:700 5.6em/1 Lora,Georgia,serif;background:linear-gradient(rgba(6,12,24,.72),rgba(6,12,24,0));transition:opacity .4s}#fin .fezi{position:absolute;left:0;right:0;top:26.5%;text-align:center;font:600 2.9em/1 Lora,Georgia,serif;text-shadow:0 2px 14px #000;transition:opacity .4s}
#fin .fest{position:absolute;left:0;right:0;bottom:9.2%;padding:9em 4.2% 2.6em;background:linear-gradient(0deg,rgba(0,0,0,.82),rgba(0,0,0,0))}#fin .fest small{display:block;font-weight:700;font-size:1.25em;letter-spacing:.2em;color:#FF7A6E}#fin .fest b{display:block;font:700 5.4em/1.12 Lora,Georgia,serif}
#fin .fevb{position:absolute;left:14%;right:14%;top:14%;background:#fff;color:#1B1D21;border-radius:.9em;overflow:hidden}#fin .fevb header{display:flex;justify-content:space-between;align-items:center;background:#16191e;color:#fff;padding:.75em 1.4em}#fin .fevb header b{font-size:1.35em}#fin .fevb header span{font-size:1em;color:#c9ccd1}#fin .fevb svg{display:block;width:100%;font-family:Poppins,Arial}#fin .fvl{fill:none;stroke:#1D5FB0;stroke-width:5;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}#fin .fevb g,#fin .fvz{transition:opacity .25s}
#fin .fecr{position:absolute;inset:0;background:rgba(5,8,13,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2em}#fin .fecr h2{margin:0;font:700 3.5em/1 Lora,Georgia,serif}#fin .fer{display:flex;gap:1.3em;width:86%;justify-content:center}#fin .fer>div{flex:1;max-width:24em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-top:.4em solid var(--c);border-radius:.8em;padding:1.1em 1.3em 1.2em;min-width:0}#fin .fer b{display:block;font-size:1.8em;line-height:1.2}#fin .fer i{font-style:normal;font-size:1.2em;color:#FFD9A8}#fin .fer p{margin:.7em 0 0;font-size:1.4em;line-height:1.5}#fin .fer p.tw{display:grid;grid-template-columns:1fr 1fr;gap:0 .7em;font-size:1.15em}#fin .fer span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#fin .fes{display:flex;gap:1em;font-weight:600;font-size:1.5em}#fin .fes span{border:.1em solid #FF7A6E;border-radius:2em;padding:.4em 1.2em}
#fin .fef2{position:absolute;inset:0;background:#02050a url(closing/end.webp) center/cover;display:flex;flex-direction:column;align-items:center;justify-content:center}#fin .fef2 h2{margin:0;font:700 6em/1.1 Lora,Georgia,serif;transition:opacity .7s}#fin .fef2 h2 i{font-style:normal;color:#FF7A6E}#fin .fef2 p{margin:1.1em 0 0;font-weight:500;font-size:1.7em;color:#D9D9DB;transition:opacity .8s}#fin .fef2 img{position:absolute;top:69%;height:4.2em;filter:brightness(0) invert(.95);transition:opacity .9s}
#fin .fesy{position:absolute;left:10%;right:10%;bottom:11.5%;text-align:center;font-weight:600;font-size:1.7em;text-shadow:0 0 .4em #000,0 2px 6px #000}
#fin .flin{position:absolute;left:4.2%;right:4.2%;bottom:0;height:9.2%;z-index:4;display:flex;align-items:center;justify-content:center;gap:.8em;font-weight:500;font-size:calc(var(--u)*1.55px);color:#F5F3EF;transition:opacity .25s}#fin .flin b{flex:none;font-weight:700;font-size:.8em;letter-spacing:.08em;text-transform:uppercase;color:#FFC98A}
#fin .o0{opacity:0}#fin .dn{transform:translateY(14px)}
</style><div id="fin"><canvas class="gl"></canvas><div class="fvg"></div><div class="fgr"></div><div class="fcut"></div>
<div class="fu"><div class="feye o0">Bonneville Energy Center <b>· HP boiler feed pump BFP-1A · window 22:00–06:00</b></div>
<div class="frk o0"><b>–</b><div><small>ASSET RISK · RPN</small><em></em><u><s></s></u></div></div>
<div class="frd o0"><h5>JOB READINESS</h5><div class="fpc">0%</div>${RL.map(l=>`<div class="frow"><i>✓</i>${l}</div>`).join('')}</div>
<div class="fap o0 dn"><header><img alt="Octave" src="logos/octave.png"><b>APM · Asset health</b><span>BFP-1A · HP boiler feed pump</span></header><div class="fapb"><div><div class="fapc"><small>VIBRATION · OUTBOARD BEARING · in/s</small><svg viewBox="0 0 400 130" preserveAspectRatio="none"><line x1="0" y1="62" x2="400" y2="62" stroke="#C8322C" stroke-width="1.500" stroke-dasharray="6 5"/><text x="4" y="57" font-size="10" fill="#C8322C" font-family="Poppins,Arial" font-weight="600">Alert 0.30</text><g class="fmk" opacity="0"><line x1="260" y1="6" x2="260" y2="124" stroke="#16212c" stroke-width="1.500"/><text x="266" y="16" font-size="10" fill="#16212c" font-family="Poppins,Arial" font-weight="700">WO-B101 closed</text></g><path class="ftr" pathLength="1" d="${APTH}"/></svg></div><div class="fvs"><div><small>VIBRATION</small><b class="fv1">0.32 in/s</b></div><div><small>BEARING TEMP</small><b class="fv2">190 °F</b></div><div><small>LUBE OIL</small><b class="fv3">Contaminated</b></div></div></div><div><div class="fring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42" stroke-dasharray="${(2*Math.PI*42).toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div><small>ASSET HEALTH</small><b>61</b></div></div><div class="fadv"><small>ADVISORY</small><b>Bearing wear · outboard end</b><em>OPEN · HIGH</em></div><div class="ffr o0"><small>FAILURE RECORD · FROM THE WO-B101 CLOSE-OUT</small><span>Bearing wear · Lubricant contamination · Replaced · 6 h · 2 photos</span></div></div></div><footer>Simulated screen for this workshop</footer></div>
<div class="fpap fwo o0 dn"></div><div class="fpap fpw o0 dn"></div><div class="fclk o0"></div><div class="fdev o0 dn"><header><b></b></header><div class="fdb"></div><div class="fdsim"><img alt="Octave" src="logos/octave.png">Attune EAM · simulated screen for this workshop</div></div>
<div class="fcap o0"><small></small><span></span></div>
<div class="fttl o0"><h1>One job. Done right.</h1><p>What your six rounds were building toward</p><p class="fl">Later, after BFP-1B has returned to service</p></div>
<div class="fepx" style="display:none"><div class="femw o0">750 MW delivered</div><div class="fezi o0">Zero interruptions</div><div class="fest"></div>
<div class="fevb"><header><b>BFP-1A · Outboard bearing vibration</b><span>in/s · simulated data</span></header><svg viewBox="0 0 1000 410"><g stroke="#e3e6ea" stroke-width="1.500"><path d="M60 380H960M60 295H960M60 210H960M60 40H960"/></g><g fill="#5C6067" font-size="17" text-anchor="end"><text x="50" y="386">0.0</text><text x="50" y="301">0.1</text><text x="50" y="216">0.2</text><text x="50" y="46">0.4</text></g><path d="M60 125H960" stroke="#C8322C" stroke-width="2" stroke-dasharray="8 6"/><text x="68" y="116" font-size="19" font-weight="600" fill="#C8322C">Alert 0.30</text><path class="fvl" pathLength="1" d="${VPATH}"/><g class="fva"><circle cx="586" cy="108" r="8" fill="#C8322C"/><text x="570" y="90" font-size="26" font-weight="700" text-anchor="end" fill="#C8322C">0.32 in/s</text></g><g class="fvw"><path d="M665 24V380" stroke="#1F8A5B" stroke-width="3"/><text x="677" y="42" font-size="23" font-weight="700" fill="#1F8A5B">WO-B101 completed</text></g><text class="fvz" x="960" y="296" font-size="38" font-weight="700" text-anchor="end" fill="#1F8A5B">0.07 in/s</text></svg></div>
<div class="fecr"></div><div class="fef2"><h2 class="o0">Start with one <i>job.</i></h2><p class="o0">Understanding risk is essential to delivery protection.</p><img class="o0" alt="VisualK" src="${D.logo||'logo.png'}"></div><div class="fesy o0"></div></div>
<div class="fend o0" style="display:none"><h2>Understanding risk is essential to <i>delivery protection.</i></h2><div class="fmth"><span>ARA</span>+<span>RCM</span>+<span>PLANNING &amp; SCHEDULING</span>=<span class="r">RISK-DRIVEN RELIABILITY EXECUTION</span></div><img alt="VisualK" src="${D.logo||'logo.png'}"><div class="fmw">UNIT LOAD HELD AT 750 MW · ZERO MEGAWATTS LOST</div></div></div>
<div class="fbar t"></div><div class="fbar b"></div><div class="flin o0"></div></div>`;
  const q=s=>root.querySelector(s);H={ap:q('.fap'),fin:q('#fin'),cut:q('.fcut'),eye:q('.feye'),rk:q('.frk'),rkb:q('.frk b'),rke:q('.frk em'),rks:q('.frk u s'),rd:q('.frd'),pc:q('.frd .fpc'),rows:[...root.querySelectorAll('.frd .frow')],cap:q('.fcap'),cs:q('.fcap small'),ct:q('.fcap span'),epi:q('.fepx'),mw:q('.femw'),zi:q('.fezi'),stp:q('.fest'),vib:q('.fevb'),crew:q('.fecr'),fin2:q('.fef2'),f2h:q('.fef2 h2'),f2l:q('.fef2 img'),f2p:q('.fef2 p'),say:q('.fesy'),lin:q('.flin'),devh:q('.fdev header b'),ttl:q('.fttl'),end:q('.fend'),u:q('.fu'),dev:q('.fdev'),devb:q('.fdb'),clk:q('.fclk'),wo:q('.fwo'),pw:q('.fpw')};canvas=q('canvas.gl')}
const show=(el,v,dn)=>{el.classList.toggle('o0',!v);if(dn)el.classList.toggle('dn',!v)};
function hudAt(t,si,k,rt,ap,tr){
  const s=SH[si],edge=Math.min(t-s[0],s[1]-t),cut=si===0&&t<1.2?1-t/1.2:(si<11&&s[1]-t<.28?1-(s[1]-t)/.28:(si>0&&t-s[0]<.32?1-(t-s[0])/.32:0));H.cut.style.opacity=cl(ap>=0?(ap<.32?1-ap/.32:INS-ap<.28?1-(INS-ap)/.28:0):cut);
  show(H.ttl,t>1.6&&t<7.4);show(H.eye,t>8.8&&t<84);show(H.rk,t>10.2&&t<85.5);
  const capOn=ap>=0?(ap>.9&&INS-ap>.55):(si>0&&si<10&&t-s[0]>.9&&s[1]-t>.55)||(si===11&&t>91.3&&t<97.1&&!(t>94.2&&t<94.6)),ck=ap>=0?'apm':si===11?(t<94.4?'c1':'c2'):si;if(H._c!==ck&&capOn){H._c=ck;H.cs.textContent=ap>=0?'RELIABILITY · OCTAVE APM':si===11?'06:00 · THE CITY':CH[si][0];H.ct.textContent=ap>=0?'Good data closes the loop. The Reliability Engineer sees the condition restored.':ck==='c1'?'The city wakes up. Nobody noticed a thing.':ck==='c2'?'750 MW delivered. Zero interruptions. A good day.':CH[si][1]}show(H.cap,capOn,true);
  // readiness panel
  const n=TK.filter(x=>t>=x).length;show(H.rd,t>16.5&&t<(P.on?58.4:84));if(H._n!==n){H._n=n;H.rows.forEach((r,i)=>r.classList.toggle('on',i<n));H.pc.textContent=Math.round(n/5*100)+'%';H.pc.style.color=n===5?'#5fd08a':'#F5F3EF'}
  // risk: before -> after
  const r0=D.rpn0||19.4,r1=D.rpn1||4.9,m=ap>=0?sm(5.6,8.2,ap):tr>=T_INS?1:0,v=lerp(r0,r1,m),col=v>=15?'#C8322C':v>=7?'#D9A23B':'#3E9B62';H.rkb.textContent=v.toFixed(1);H.rkb.style.color=col;H.rke.textContent=v>=15?'HIGH':v>=7?'MEDIUM':'LOW';H.rke.style.background=col;H.rke.style.color=v>=7&&v<15?'#111':'#fff';H.rks.style.width=(v/25*100)+'%';H.rks.style.background=col;
  show(H.end,t>97.8);devAt(t,rt);apmAt(ap)}

/* ---------- Octave APM: the reliability engineer's view ---------- */
const APTH=(()=>{let d='';for(let i=0;i<=80;i++){const x=i*5,hi=30+Math.sin(i*.9)*5+Math.sin(i*.37)*4,lo=104+Math.sin(i*.8)*2,y=i<50?hi:i<54?hi+(lo-hi)*(i-50)/4:lo;d+=(i?'L':'M')+x+' '+y.toFixed(1)}return d})();
function apmAt(ap){
  const onp=ap>.5&&ap<INS-.5;show(H.ap,onp,true);if(ap<0)return;
  const p=cl((ap-1.6)/3.6),fixed=ap>=3.85,q=s=>H.ap.querySelector(s);
  q('.ftr').style.strokeDashoffset=1-p;q('.ftr').style.stroke=fixed?'#3fbf7a':'#ff6a5a';q('.fmk').style.opacity=fixed?1:0;
  const set=(sel,v,good)=>{const e=q(sel);if(e.textContent!==v)e.textContent=v;e.classList.toggle('g',!!good)};
  set('.fv1',fixed?'0.07 in/s':'0.32 in/s',fixed);set('.fv2',ap>=4.3?'147 °F':'190 °F',ap>=4.3);set('.fv3',ap>=4.7?'Clean':'Contaminated',ap>=4.7);
  q('.ffr').classList.toggle('o0',ap<1);const cl2=ap>=5.1,ad=q('.fadv');ad.classList.toggle('g',cl2);set('.fadv em',cl2?'CLOSED BY WO-B101':'OPEN · HIGH');
  const h=Math.round(lerp(61,94,sm(5.4,7.8,ap))),C=2*Math.PI*42;q('.fring b').textContent=h;q('.fring .fg').style.strokeDashoffset=C*(1-h/100);q('.fring .fg').style.stroke=h>=85?'#3fbf7a':h>=70?'#D9A23B':'#ff6a5a'}

/* ---------- score ---------- */
function music(t,si,tr,ap,ep){
  voiceAt();
  const ac=window.__actx&&window.__actx(),ok=ac&&window.__audible&&window.__audible();
  if(!ok){if(score){try{score.g.gain.setTargetAtTime(0,ac?ac.currentTime:0,.2)}catch(e){}}return}
  if(!score){const g=ac.createGain();g.gain.value=0;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=240;f.Q.value=.7;f.connect(g).connect(ac.destination);const os=[73.42,73.9,110,36.71].map((fr,i)=>{const o=ac.createOscillator();o.type=i===3?'sine':'sawtooth';o.frequency.value=fr;const og=ac.createGain();og.gain.value=i===3?.5:.16;o.connect(og).connect(f);o.start();return o});score={g,f,os}}
  const now=ac.currentTime;score.g.gain.setTargetAtTime(ep>EPL+3?0:ep>=0?(ep>25.6?.09:.03):lerp(.05,.11,sm(8,60,t))*duck,now,duck<1?.12:.4);score.f.frequency.setTargetAtTime(lerp(220,1500,sm(15,86,t)),now,.6);
  const note=(fr,dur,vol,type='triangle',at=.01)=>{try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=fr;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(vol*duck,now+at);g.gain.exponentialRampToValueAtTime(.0008,now+dur);o.connect(g).connect(ac.destination);o.start(now);o.stop(now+dur+.05)}catch(e){}};
  const beat=Math.floor(tr/.5);if(beat!==lastBeat&&t>15.5&&ep<0){lastBeat=beat;const seq=[146.83,220,146.83,174.61,146.83,220,196,174.61],v=lerp(.012,.05,sm(15.5,66,t));note(seq[beat%8],.32,v);if(beat%4===0)note(73.42,.5,v*1.6,'sine');if(t>54&&beat%2===1)note(seq[beat%8]*2,.2,v*.55)}
  if(si!==lastCut){lastCut=si;if(si>0)sfx('whoosh');if(si===0)sfx('boom');if(si===10&&ep<4)[146.83,220,293.66].forEach((fr,i)=>note(fr,14,.022,'sine',2.4+i*.25))}
  if(ep>=25.6&&ep<26.4&&!lastTick.end){lastTick.end=1;[146.83,220,293.66,369.99,440,587.33].forEach((fr,i)=>note(fr,9,.06,i<2?'sine':'triangle',.5+i*.12));sfx('boom')}
  [[42.5,1760,'s1'],[43.7,1760,'s2'],[45,1320,'s3'],[T_START,988,'g'],[63.8,2400,'p'],[65.7,2400,'p2'],[T_STOP,1318,'e']].forEach(a=>{if(t>=a[0]&&t<a[0]+.4&&!lastTick[a[2]]){lastTick[a[2]]=1;note(a[1],.16,.07,'square');if(a[2][0]!=='p')setTimeout(()=>sfx('tick'),120)}});
  TK.forEach((x,i)=>{if(t>=x&&t<x+.5&&!lastTick[i]){lastTick[i]=1;note(880,.5,.06,'sine');note(1320,.7,.045,'sine')}});
  if(ap>=7.7&&!lastTick.r){lastTick.r=1;[523.25,659.25,783.99,1046.5].forEach((fr,i)=>setTimeout(()=>{const n2=ac.currentTime;try{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=fr;g.gain.setValueAtTime(.07,n2);g.gain.exponentialRampToValueAtTime(.001,n2+.9);o.connect(g).connect(ac.destination);o.start(n2);o.stop(n2+1)}catch(e){}},i*130))}}
function quiet(){voiceStop();if(score){try{const ac=window.__actx();score.g.gain.setTargetAtTime(0,ac.currentTime,.15);const s=score;setTimeout(()=>{try{s.os.forEach(o=>o.stop())}catch(e){}},900)}catch(e){}score=null}lastBeat=-1;lastTick={};lastCut=-1}

/* ---------- lifecycle ---------- */
function size(){if(!renderer||!H.fin)return;const w=H.fin.clientWidth,h=H.fin.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();H.fin.style.setProperty('--u',(w/100).toFixed(2))}
function loop(){if(!on)return;raf=requestAnimationFrame(loop);const now=performance.now()/1000,t=heldT!=null?heldT:(Date.now()-t0)/1000;try{const f=frame(Math.max(0,t),now);if(heldT==null)music(f.t,f.si,Math.max(0,t),f.ap,f.ep)}catch(e){console.error(e);on=false}}
window.Finale={DUR:TOTAL,
  preload(){voiceLoad();if(!NOPH)Object.values(IMG).forEach(u=>['.webp','-map.png'].forEach(x=>{new Image().src=u+x}))},get on(){return on},
  show(parent,o={}){THREE=window.THREE;if(!THREE)return false;D=o.data||{};mini=!!o.mini;
    if(!root){root=document.createElement('div');root.id='finroot';root.style.cssText='position:'+(o.fixed===false?'absolute':'fixed')+';inset:0;z-index:60'}
    if(root.parentElement!==parent)parent.appendChild(root);root.style.position=o.fixed===false?'absolute':'fixed';
    if(!renderer){hudBuild();try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){root.innerHTML='<div style="position:absolute;inset:0;background:#000;color:#F5F3EF;display:flex;align-items:center;justify-content:center;font:600 22px Poppins,Arial">This screen cannot draw 3D. Play the closing film on the presentation window.</div>';return false}
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mini?(root.clientWidth<800?2:1):1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;build();H.wo.appendChild(O.pkgT.image);H.pw.appendChild(O.perT.image);photoLoad();addEventListener('resize',size)}
    root.style.display='';t0=o.start||Date.now();heldT=o.at!=null?o.at:null;quiet();H._c=H._n=H._d=H._h=H._e=H._s=H._w=H._l=null;P.shot=null;voiceLoad();size();if(!on){on=true;loop()}return true},
  hide(){on=false;cancelAnimationFrame(raf);quiet();if(root)root.style.display='none'},
  _at(t){heldT=t},_time(){return heldT!=null?heldT:(Date.now()-t0)/1000}};
})();
