// music and sound effects, all made in code
let ac,mv,fx,echo,hissBuf,muted=false,next=0,beat=0;
try{muted=localStorage.getItem('s3d-mute')=='1'}catch(e){}
function audioStart(){if(muted)return;if(!ac){const X=window.AudioContext||window.webkitAudioContext;if(!X)return;ac=new X();
  mv=ac.createGain();mv.gain.value=.3;mv.connect(ac.destination);fx=ac.createGain();fx.gain.value=.55;fx.connect(ac.destination);
  echo=ac.createDelay();echo.delayTime.value=.45;const back=ac.createGain();back.gain.value=.3;echo.connect(back);back.connect(echo);echo.connect(mv);
  hissBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=hissBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;setInterval(music,100)}
 if(ac.state!='running')ac.resume()}
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,audioStart,true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden||muted?ac.suspend():ac.resume()});
function tone(f,at,len,type,vol,out,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(to,at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+Math.min(.03,len/4));g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g);g.connect(out);o.start(at);o.stop(at+len)}
function hiss(at,len,vol,f,out){const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hissBuf;q.type='bandpass';q.frequency.value=f;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+len);s.connect(q);q.connect(g);g.connect(out);s.start(at,Math.random()*.5,len)}
const hz=n=>440*Math.pow(2,(n-69)/12);
const roots=[50,45,47,45],tune=[74,0,76,78,81,0,78,76,74,0,71,69,71,74,0,0,78,0,81,83,81,0,78,81,76,78,76,74,71,0,74,0];
function madal(at,low,v){tone(low?150:320,at,low?.22:.09,'sine',v,mv,low?75:240);hiss(at,.04,v*.25,low?500:2200,mv)}
function music(){if(ac.state!='running')return;if(next<ac.currentTime)next=ac.currentTime+.05;
 while(next<ac.currentTime+.3){const menuOn=startEl.style.display!='none',i=beat%8,r=roots[(beat>>3)%4],m=tune[beat%32],step=menuOn?.3:.21;
  if(!i){tone(hz(r),next,step*8,'sine',.1,mv);tone(hz(r+7),next,step*8,'sine',.06,mv)}
  if(m&&(!menuOn||!(i%2))){tone(hz(m),next,step*1.8,'sine',.12,mv);tone(hz(m)*1.006,next,step*1.6,'triangle',.04,echo)}
  if(!menuOn){if(i==0||i==3||i==6)madal(next,true,.32);if(i==2||i==4||i==5||i==7)madal(next,false,.14);if(!(i%4))tone(hz(r-12),next,.3,'triangle',.2,mv)}
  beat++;next+=step}}
function sfx(k){if(!ac||muted||ac.state!='running')return;const n=ac.currentTime,p=(f,d,l,y,v,to)=>tone(f,n+d,l,y||'sine',v||.2,fx,to);
 if(k=='click')p(700,0,.06,'square',.06);
 else if(k=='menu'){hiss(n,.14,.12,2500,fx);p(660,0,.09,'triangle',.18,990)}
 else if(k=='go'){[392,523,659,784,1047].forEach((f,i)=>p(f,i*.08,.3,'sawtooth',.06));hiss(n,.6,.1,1200,fx)}
 else if(k=='jump')p(260,0,.25,'square',.09,720);
 else if(k=='step')hiss(n,.07,.22,380+Math.random()*150,fx);
 else if(k=='cash'){hiss(n,.08,.2,3000,fx);p(1320,.06,.15,'triangle');p(1760,.14,.4,'triangle')}
 else if(k=='coin'){p(988,0,.09,'square',.08);p(1319,.08,.25,'square',.08)}
 else if(k=='stock')for(let i=0;i<4;i++)p(300+i*90,i*.07,.08,'triangle',.25);
 else if(k=='no'){p(180,0,.14,'sawtooth',.1);p(130,.14,.22,'sawtooth',.1)}
 else if(k=='door')hiss(n,.5,.12,900,fx);
 else if(k=='horn')[0,.2].forEach(d=>{p(620,d,.14,'square',.11);p(780,d,.14,'sawtooth',.08)});
 else if(k=='musichorn')[784,988,784,988,1175,988].forEach((f,i)=>{p(f,i*.13,.14,'sawtooth',.09);p(f/2,i*.13,.14,'square',.05)});
 else if(k=='found'){[587,740,880,1175].forEach((f,i)=>p(f,i*.12,.5,'triangle',.18));hiss(n+.45,.5,.08,5000,fx)}
 else if(k=='bell'){p(880,0,2,'sine',.12);p(2217,0,1.2,'sine',.05)}
 else if(k=='water'){hiss(n,.8,.1,600,fx);hiss(n+.3,.6,.07,900,fx)}
 else if(k=='grass')hiss(n,.09,.14,2600+Math.random()*600,fx);
 else if(k=='fun')[523,659,784,1047].forEach((f,i)=>p(f,i*.09,.2,'triangle'));
 else if(k=='chirp')for(let i=0;i<3;i++)p(2400,i*.11,.08,'sine',.05,3600);
 else if(k=='quack')for(let i=0;i<2;i++)p(520,i*.18,.14,'sawtooth',.07,300)}
const fail=m=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:8px;right:8px;top:40%;z-index:9;background:#fff;color:#b00;padding:12px';d.textContent='Error: '+m;document.body.append(d)};
addEventListener('error',e=>fail(e.message));
addEventListener('webglcontextlost',e=>{e.preventDefault();try{save()}catch(_){}
 let last=0;try{last=+sessionStorage.getItem('s3d-re')||0;sessionStorage.setItem('s3d-re',Date.now())}catch(_){}
 if(Date.now()-last>30000)setTimeout(()=>location.reload(),1500);else fail('Graphics stopped. Please reload the page')},true);
const T=THREE,R=new T.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=false;R.shadowMap.type=T.PCFSoftShadowMap;
document.body.prepend(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(60,innerWidth/innerHeight,.5,200);
S.background=new T.Color(0xbcd3da);
const sun=new T.DirectionalLight(0xffffff,.6);sun.position.set(8,20,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18});
S.add(sun,sun.target,new T.HemisphereLight(0xcfe0ff,0x6b5a45,.6),new T.AmbientLight(0xffffff,.25));
sun.color.set('#fff1dc');sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
{const c=document.createElement('canvas');c.width=64;c.height=32;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,32);q.addColorStop(0,'#5d86b5');q.addColorStop(.5,'#c9d4da');q.addColorStop(.55,'#6d6a5c');q.addColorStop(1,'#3b372f');g.fillStyle=q;g.fillRect(0,0,64,32);const e=new T.CanvasTexture(c);e.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(R);S.environment=pm.fromEquirectangular(e).texture;pm.dispose()}
const mat=(c,o)=>{const p=Object.assign({color:real(c),roughness:.78,metalness:0},o);p.metalness=Math.min(p.metalness,.35);delete p.roughness;delete p.metalness;return new T.MeshLambertMaterial(p)};
function mesh(g,c,x,y,z,p=S,o){const m=new T.Mesh(g,mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const people=[];
// merge many small parts into one mesh (faster on phones)
const VM=new T.MeshLambertMaterial({vertexColors:true});
const VP=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.35});
const real=c=>{const k=new T.Color(c),h={};k.getHSL(h);k.setHSL(h.h||0,(h.s||0)*.62,(h.l||0)*.94);return k};
// fine surface grain on the static world
const GM=VM;
// cloth and skin grain, shared by all people (no extra draw calls)
const PM=new T.MeshLambertMaterial({vertexColors:true,map:(()=>{const t=canvasTex(128,128,g=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,128,128);for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'#d8d8d8':'#ffffff';g.fillRect(Math.random()*128,Math.random()*128,1,3)}for(let y=0;y<128;y+=4){g.fillStyle='#0000000d';g.fillRect(0,y,128,1)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);return t})()});
const ripple=(()=>{const t=canvasTex(128,128,g=>{const d=g.createImageData(128,128),a=Math.PI/64;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const k=(y*128+x)*4;d.data[k]=128+40*Math.sin(a*(3*x+2*y))+20*Math.sin(a*7*y);d.data[k+1]=128+40*Math.sin(a*(4*y-x))+20*Math.sin(a*9*x);d.data[k+2]=235;d.data[k+3]=255}g.putImageData(d,0,0)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,7);return t})();
function water(m){m.material=new T.MeshStandardMaterial({color:m.material.color,roughness:.08,metalness:.35,normalMap:ripple});m.userData.w=1;m.castShadow=false}
function join(list){const P=[],N=[],U=[],K=[];
 for(const[geo,m,c]of list){const g=geo.index?geo.toNonIndexed():geo.clone();if(m)g.applyMatrix4(m);const a=g.attributes;
  for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));U.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0);
   if(a.color)K.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else K.push(c?c.r:1,c?c.g:1,c?c.b:1)}}
 const g=new T.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]].forEach(([n,d,s])=>g.setAttribute(n,new T.Float32BufferAttribute(d,s)));return g}
function bake(g,bm=VM){const list=[];for(const m of[...g.children]){const q=m.material;if(!m.isMesh||m.userData.w||m.children.length||q.map||q.transparent||(q.emissive&&q.emissive.getHex()))continue;m.updateMatrix();list.push([m.geometry,m.matrix,q.color]);g.remove(m)}
 if(list.length){const m=new T.Mesh(join(list),bm);m.castShadow=m.receiveShadow=true;g.add(m)}}
const SG=new T.CircleGeometry(.45,16).rotateX(-Math.PI/2),SM=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false});
function shadow(g,sx=1,sz=1){const m=new T.Mesh(SG,SM);m.scale.set(sx,1,sz);m.position.y=.02;g.add(m);return m}
function noise(base,dot,n,rx,ry,line){const x=canvasTex(128,128,g=>{g.fillStyle=base;g.fillRect(0,0,128,128);g.fillStyle=dot;for(let i=0;i<n;i++)g.fillRect(Math.random()*126,Math.random()*126,2,2);if(line){g.strokeStyle=line;g.lineWidth=3;g.strokeRect(0,0,128,128)}});x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(rx,ry);x.anisotropy=4;return x}
const box=(w,h,d,c,x,y,z,p,o)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p,o);
const cyl=(a,b,h,c,x,y,z,p,o)=>mesh(new T.CylinderGeometry(a,b,h,12),c,x,y,z,p,o);
const ball=(r,c,x,y,z,p,o)=>mesh(new T.SphereGeometry(r,14,10),c,x,y,z,p,o);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);return t}
function sign(text,x,y,z){const t=canvasTex(256,64,g=>{g.fillStyle='#14312b';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 32px sans-serif';g.textAlign='center';g.fillText(text,128,43)});const s=new T.Sprite(new T.SpriteMaterial({map:t}));s.position.set(x,y,z);s.scale.set(3,.75,1);S.add(s);return s}

// building
const tiles=noise('#ebe7de','#d8d2c4',260,16,14,'#b9b4a8');
const floor=box(28,.2,22,'#b9b9b9',0,-.1,0,S,{roughness:.25,metalness:.1});floor.material.map=tiles;
// four walls with windows, one door, and the outdoors
const walls=[],wallSolids=[];
function wallRun(alongX,at,from,to){const up=new T.Group();S.add(up);walls.push({alongX,at,up});
 const part=(len,h,c,u,y,o,thick=.3,p=up)=>{const m=box(alongX?len:thick,h,alongX?thick:len,c,alongX?u:at,y,alongX?at:u,p,o);m.material.transparent=!!o};
 const n=Math.max(1,Math.round((to-from)/4)),step=(to-from)/n;
 part(to-from,1,'#d9b48f',(from+to)/2,.5,null,.3,S);part(to-from,.9,'#f2ead8',(from+to)/2,4.25);part(to-from,.2,'#1f6f5b',(from+to)/2,4.95,null,.4);
 for(let k=0;k<=n;k++)part(.5,2.6,'#f2ead8',from+k*step,2.3);
 for(let k=0;k<n;k++){const u=from+(k+.5)*step;part(step-.5,2.6,'#9fdcff',u,2.3,{opacity:.25},.06);part(.08,2.6,'#ffffff',u,2.3,null,.14);part(step-.5,.08,'#ffffff',u,2.3,null,.14)}
 bake(up);
 wallSolids.push(alongX?[(from+to)/2,at,(to-from)/2+.3,.45]:[at,(from+to)/2,.45,(to-from)/2+.3])}
wallRun(true,-11,-14,14);wallRun(false,-14,-11,11);wallRun(false,14,-11,11);wallRun(true,11,-14,-2);wallRun(true,11,2,14);
const doors=[-1,1].map(d=>{const m=box(1.75,3,.1,'#9fdcff',d*.9,1.5,11,S,{transparent:true,opacity:.35});m.side=d;return m});
const hdr=new T.Group();S.add(hdr);box(4.2,1.75,.3,'#f2ead8',0,3.98,11,hdr);box(4.6,.5,.45,'#14312b',0,3.3,11,hdr);box(4.2,.2,.4,'#1f6f5b',0,4.95,11,hdr);
for(const z of[14,-23]){const d=z>0?6:3;box(72,.2,d,'#a8a49a',0,-.12,z);for(const x of[-72,72])box(56,.2,d,'#a8a49a',x,-.12,z)}box(400,.2,8,'#3c4046',0,-.14,21);box(440,.1,440,'#ffffff',0,-.5,0).material.map=noise('#6f8f55','#55763f',700,90,90);
for(const x of[-40,40])box(8,.2,400,'#3c4046',x,-.17,0);for(const z of[-30,52])box(400,.2,8,'#3c4046',0,-.16,z);
for(let x=-96;x<=96;x+=6)box(2,.05,.25,'#ffffff',x,-.02,21);
for(let k=0;k<14;k++){const x=(k%2?30+k%3*2:-19-k%3*4),z=-20+(k>>1)*5.5;if(z<10){mesh(new T.CylinderGeometry(.25,.35,2,8),'#6b4a2f',x,1,z);for(const[y,r]of[[2.8,1.5],[4,1.1]])mesh(new T.SphereGeometry(r,14,10),'#2e7d32',x,y,z)}}
for(const[x,c]of[[-21,'#c96f4a'],[-10,'#e8d9a8'],[1,'#7f98a8'],[12,'#b56576'],[23,'#8aa17a']]){box(8,5,5,c,x,2.5,28);mesh(new T.ConeGeometry(6,2.5,4),'#8a3b2e',x,6.2,28).rotation.y=.79;box(1.4,2.4,.1,'#4a2f1b',x,1.2,25.45);for(const a of[-2.5,2.5])box(1.5,1.3,.1,'#9fdcff',x+a,2.6,25.45)}
const col=h=>new T.Color(h);
const WG=join([[new T.CylinderGeometry(.43,.43,.3,14).rotateX(Math.PI/2),null,col('#17181a')],[new T.CylinderGeometry(.24,.24,.33,10).rotateX(Math.PI/2),null,col('#d5dbe0')],[new T.BoxGeometry(.4,.08,.35),null,col('#5b646c')],[new T.BoxGeometry(.08,.4,.35),null,col('#5b646c')]]);
const wheel=(v,x,z,r=.43)=>{const w=new T.Mesh(WG,VM);w.userData.w=1;w.position.set(x,r,z);w.scale.set(r/.43,r/.43,1);v.add(w);return w};
function vehicle(v,k,c){
 const B=(w,h,d,q,x,y,z=0)=>box(w,h,d,q,x,y,z,v),G='#24333f',D='#222222';let W=[[-1.2,.85],[1.2,.85]],r=.43;
 if('car taxi police sport'.includes(k)){const w=makeCar(v,c);if(k=='taxi')B(.6,.25,.5,'#ffffff',-.3,1.95);if(k=='police'){B(.3,.18,.5,'#e53935',-.3,1.9,-.3);B(.3,.18,.5,'#1e88e5',-.3,1.9,.3)}if(k=='sport'){B(.4,.08,1.6,D,-1.75,1.4);B(3,.1,1.75,'#ffffff',0,.75)}return w}
 if(k=='bus'){B(7,2,2,c,0,1.6);B(6.3,.7,2.04,G,-.2,2);B(.08,1,1.8,G,3.5,1.9);B(7.05,.2,2.05,'#ffffff',0,1.2);for(let x=-3;x<3;x+=1.1)B(.1,.75,2.07,c,x,2);W=[[-2.4,1],[2.4,1]];r=.55}
 else if('truck tanker tipper'.includes(k)){B(1.7,1.9,2,c,2.1,1.6);B(.08,.7,1.7,G,2.96,2);B(1,.6,2.04,G,2.2,2);B(5.9,.3,1.6,D,0,.75);
  if(k=='truck'){B(4,2.2,2.1,'#d9a441',-1,2);B(4.05,.3,2.15,'#d9362b',-1,2.4)}else if(k=='tanker')cyl(1,1,4,'#cfd6da',-1,1.9,0,v).rotation.z=Math.PI/2;else{B(4,1,2.1,'#ffb000',-1,1.4);B(3.6,.5,1.8,'#8d8173',-1,2.1)}W=[[-2.3,1],[-1.1,1],[2.1,1]];r=.55}
 else if('van ambulance micro'.includes(k)){B(4.2,1.7,1.8,c,0,1.35);B(1.2,.6,1.84,G,1.3,1.75);B(.08,.7,1.6,G,2.1,1.7);if(k=='ambulance'){B(.9,.25,1.86,'#e53935',-.7,1.5);B(.25,.9,1.86,'#e53935',-.7,1.5);B(.4,.2,.8,'#1e88e5',1,2.3)}else B(2.2,.55,1.84,G,-.7,1.75);if(k=='micro')B(4.25,.18,1.85,'#ffffff',0,1.1)}
 else if('jeep pickup'.includes(k)){B(3.8,.6,1.7,c,0,.85);B(1.5,.9,1.6,c,.2,1.55);B(1.2,.5,1.64,G,.25,1.65);if(k=='jeep'){B(.3,.9,.9,D,-2,1.1);B(1.7,.1,1.7,D,.2,2.1)}else{B(1.4,.45,.1,c,-1.2,1.35,.8);B(1.4,.45,.1,c,-1.2,1.35,-.8);B(1,.6,1.2,'#b88a55',-1.2,1.4)}r=.5}
 else if(k=='tempo'){B(2.6,.8,1.5,c,-.2,.9);B(2.3,.1,1.55,'#ffffff',-.2,2.2);for(const x of[-1.3,.9])for(const z of[-.7,.7])B(.08,1,.08,D,x,1.7,z);B(.5,.7,.6,c,1.3,.9);return[wheel(v,-1,-.75),wheel(v,-1,.75),wheel(v,1.4,0)]}
 else if(k=='tractor'){B(1.8,.7,.9,c,.7,1.1);B(.1,1,.1,D,1.2,1.9);ball(.28,'#c98e68',-.4,2.2,0,v);B(.4,.8,.6,'#1565c0',-.4,1.6);return[wheel(v,-.8,-.8,.8),wheel(v,-.8,.8,.8),wheel(v,1.4,-.65),wheel(v,1.4,.65)]}
 else{const sc=k=='scooter';B(1.2,sc?.5:.3,.35,c,0,.75);B(.2,.8,.3,c,.65,.9);B(.1,.08,.8,D,.65,1.35);B(.4,.7,.5,'#37474f',-.15,1.35);ball(.23,'#c98e68',-.05,1.9,0,v);ball(.27,sc?'#ffd60a':'#e53935',-.1,1.98,0,v);for(const z of[-.2,.2])B(.6,.18,.16,'#27304a',.15,.95,z);W=[[-.75,0],[.75,0]]}
 return W.flatMap(([x,z])=>(z?[-z,z]:[0]).map(a=>wheel(v,x,a,r)))}
function makeCar(v,c){const side=(pts,d,col,b)=>{const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));mesh(new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:3}),col,0,0,-d/2,v)};
 side([[-1.85,.42],[1.85,.42],[1.95,.8],[1.75,.95],[.95,1.08],[-1.75,1.12],[-1.92,.85]],1.5,c,.11);
 side([[-1.3,1.15],[.9,1.12],[.3,1.68],[-.9,1.7]],1.36,'#24333f',.04);
 box(1.3,.1,1.5,c,-.32,1.75,0,v);for(const z of[-.73,.73]){box(.09,.6,.04,c,-.3,1.43,z,v);box(.18,.12,.22,c,.82,1.18,z*1.3,v);box(.25,.05,.04,'#dddddd',-.55,.98,z*1.17,v)}
 box(.12,.2,.8,'#222222',2.04,.66,0,v);for(const x of[-2,2.02])box(.12,.12,1.66,'#c9ced3',x,.46,0,v);
 for(const z of[-.56,.56]){box(.08,.14,.34,'#fff6c0',2.04,.82,z,v);box(.08,.16,.3,'#b31217',-2.02,.86,z,v)}
 for(const x of[-2.09,2.11])box(.04,.16,.5,'#b3261e',x,.62,0,v);for(const z of[-.87,.87]){box(.03,.55,.02,'#1b1b1b',.45,.82,z,v);box(.03,.55,.02,'#1b1b1b',-.75,.82,z,v)}bake(v,VP);shadow(v,4.6,2.4);return[-1.22,1.22].flatMap(x=>[wheel(v,x,-.86),wheel(v,x,.86)])}
const inWall=(x,z)=>wallSolids.some(a=>Math.abs(x-a[0])<a[2]&&Math.abs(z-a[1])<a[3]);
let wasOpen=false,stepT=0,natureT=4;
function scenery(dt){

 const open=people.some(p=>Math.abs(p.position.x)<3&&Math.abs(p.position.z-11)<2.5);
 if(open!=wasOpen){wasOpen=open;sfx('door')}
 for(const m of doors){const goal=m.side*(open?2.6:.9);m.position.x+=(goal-m.position.x)*Math.min(1,dt*8)}
}
S.fog=new T.Fog(0xbcd3da,40,110);
const block=(x,z,a,b)=>wallSolids.push([x,z,a,b]);
for(const x of[-21,-10,1,12,23])block(x,28,4.4,2.9);
for(let k=0;k<14;k++){const x=(k%2?30+k%3*2:-19-k%3*4),z=-20+(k>>1)*5.5;if(z<10)block(x,z,.6,.6)}
for(let k=0;k<28;k++){const x=k<14?[-70,-55,-24,-1,22,55,70][k%7]:(k%2?57:-57),z=k<7?66:k<14?-66:[-53,-42,-16,-4,6,34,43][(k-14)>>1],h=6+k*5%11;
 box(9,h,9,['#c96f4a','#e8d9a8','#7f98a8','#b56576','#8aa17a'][k%5],x,h/2,z);box(9.4,.4,9.4,'#4a4f57',x,h+.2,z);for(let y=2;y<h;y+=2.6)box(9.1,1,9.1,'#31465e',x,y,z);block(x,z,4.8,4.8)}
water(cyl(8,8,.2,'#245a6e',0,-.14,-46));for(let k=0;k<16;k++){const x=Math.cos(k*.393)*11,z=-46+Math.sin(k*.393)*11;cyl(.2,.3,2,'#6b4a2f',x,1,z);ball(1.4,'#2e7d32',x,2.9,z);block(x,z,.5,.5)}
const clouds=[...Array(12)].map((_,k)=>{const c=new T.Group();S.add(c);for(let n=0;n<4;n++)ball(2.2-n%2*.6,'#ffffff',n*2.4,n%2,0,c,{emissive:0x555555});c.position.set(-90+k*16,28+k%3*3,-80+k%4*50);return c});
const FLEET=[['car','#d9362b',2],['bus','#1668c4',3.5],['bike','#111111',1],['truck','#2e7d32',3.1],['taxi','#ffb000',2],['scooter','#e91e63',1],['ambulance','#ffffff',2.1],['tempo','#2fae7a',1.6],['police','#263b80',2],['tanker','#c62828',3.1],['jeep','#556b2f',2],['tractor','#d32f2f',2],['micro','#eeeeee',2.1],['tipper','#ef6c00',3.1],['sport','#7b1fa2',2],['pickup','#0097a7',2]];
const HL=new T.MeshBasicMaterial({color:'#fff4c2'}),TL=new T.MeshBasicMaterial({color:'#ff2a1a'}),LG=new T.SphereGeometry(.13,10,8);
function lamps(v,half,k){for(const z of'bike scooter'.includes(k)?[0]:[-.56,.56])for(const[x,m]of[[half+.08,HL],[-half-.05,TL]]){const l=new T.Mesh(LG,m);l.position.set(x,.9,z);l.userData.w=1;v.add(l)}}
const traffic=FLEET.map(([k,c,half],i)=>{const v=new T.Group(),lane=i%2;S.add(v);v.d=lane?-1:1;v.position.set(-190+(i>>1)*47.5+lane*23,0,lane?23:19);v.rotation.y=lane?Math.PI:0;v.half=half;v.n=i;v.wheels=vehicle(v,k,c);bake(v,VP);lamps(v,half,k);if(!'car taxi police sport'.includes(k))shadow(v,half*2.3,2.4);return v});