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
// each vehicle: wave, gap, then notes (0 = silence)
const HORNS=[['square',.18,620,620],['sawtooth',.4,147,147],['square',.1,950,0,950],['sawtooth',.14,233,175,233,175],['triangle',.12,880,1175,880],['square',.07,1200,0,1200,0,1200],['sine',.3,960,720,960,720],['sawtooth',.09,330,392,330,392,330],['square',.22,500,800,500,800],['sawtooth',.5,110],['square',.12,440,554,659],['sawtooth',.16,98,0,98,98],['triangle',.09,784,988,1175,988,784],['sawtooth',.25,196,262],['square',.06,523,659,784,1047,784,1047],['triangle',.15,392,392,523]];
function horn(i,d){if(!ac||muted||ac.state!='running')return;const[w,g,...f]=HORNS[i],vol=.14*Math.max(.15,1-d/40);f.forEach((n,k)=>{if(n){tone(n,ac.currentTime+k*g,g*1.1,w,vol,fx);tone(n*1.26,ac.currentTime+k*g,g*1.1,w,vol*.6,fx)}})}
let down=null,safeT=0;
const stars=new T.Group();stars.visible=false;S.add(stars);for(let i=0;i<3;i++)ball(.12,'#ffd60a',Math.cos(i*2.1)*.45,0,Math.sin(i*2.1)*.45,stars,{emissive:0xaa8800});
function hitAnim(dt){const o=me.position;safeT-=dt;
 if(!down&&safeT<0&&air<1.2){const v=traffic.find(v=>Math.abs(o.z-v.position.z)<1.4&&Math.abs(o.x-v.position.x)<v.half+.4&&!(v.spd<2));
  if(v){down={t:0,d:v.d,z:o.z>=v.position.z?1:-1};emote='';air=vy=0;sfx('no');horn(v.n,0);note='Ouch! Watch the road';if(set.vib&&navigator.vibrate)navigator.vibrate(200)}}
 if(!down)return;const a=down.t+=dt,L=me.legs,K=me.joints,cl=v=>Math.max(0,Math.min(1,v));
 if(a<.5){o.x+=down.d*9*dt;o.z+=down.z*5*dt}
 const fall=cl(a/.35),up=cl((a-1.8)/.7),rise=cl((a-2.7)/.8),dust=a>3.5;
 me.rotation.set(-1.5*fall*(1-up),-down.d*1.571,0,'YXZ');
 o.y=a<.5?Math.sin(a*6.28)*1.3+.3*fall:.3*(1-up)-.65*up*(1-rise);
 L[0].rotation.x=L[1].rotation.x=a<.6?Math.sin(a*25)*.8:-1.5*up*(1-rise);
 K[0].rotation.x=K[1].rotation.x=Math.sin(rise*3.14)*1.6;
 L[2].rotation.x=L[3].rotation.x=a<1.8?-2.6:dust?-.5+Math.sin(a*22)*.45:.6*up*(1-rise);
 if(dust)me.rotation.y+=Math.sin(a*14)*.15;
 stars.visible=a>.5&&a<2.7;stars.position.set(o.x+down.d*1.8*(1-up),1+up,o.z);stars.rotation.y=a*6;
 if(a>4.2){down=null;safeT=2;o.y=0;me.rotation.x=0;K[0].rotation.x=K[1].rotation.x=0}}
const set={g:1,cam:1,size:1,vib:1};try{Object.assign(set,JSON.parse(localStorage.getItem('s3d-set2')))}catch(e){}
const startEl=document.createElement('div');startEl.id='start';document.body.append(startEl);
const OPT=[['g','Graphics',['Low','Medium','High']],['cam','Camera speed',['Slow','Normal','Fast']],['size','Button size',['Small','Normal','Large']],['vib','Vibration',['Off','On']]];
function applySet(){R.setPixelRatio(Math.min(devicePixelRatio||1,[.7,1,1.6][set.g]));R.setSize(innerWidth,innerHeight);S.fog.far=[75,100,135][set.g];const hi=set.g>1;if(R.shadowMap.enabled!=hi){R.shadowMap.enabled=hi;S.traverse(o=>{if(o.material)o.material.needsUpdate=true})}document.body.style.setProperty('--bs',[.85,1,1.18][set.size]);try{localStorage.setItem('s3d-set2',JSON.stringify(set))}catch(e){}}
function showStart(page='main'){document.body.classList.add('home');startEl.style.display='flex';startEl.innerHTML='<div class="panel"><h1>SUPERMARKET <em>3D</em></h1></div>';const panel=startEl.firstChild;
 const btn=(label,f,cls,par=panel)=>{const b=document.createElement('button');b.textContent=label;b.className=cls||'';b.onclick=f;par.append(b)},line=html=>{const d=document.createElement('p');d.innerHTML=html;panel.append(d);return d};
 if(page=='main'){btn('▶  PLAY',()=>{sfx('go');landscape();startEl.innerHTML='<div class="load"><h1>SUPERMARKET 3D</h1><i><b></b></i><p>Loading the store…</p></div>';setTimeout(()=>{startEl.style.display='none';document.body.classList.remove('home')},1900)},'play');btn('⚙  SETTINGS',()=>showStart('set'));btn('?  HOW TO PLAY',()=>showStart('help'))}
 else{if(page=='set')for(const[key,name,list]of OPT){const d=line(`<b>${name}</b>`);list.forEach((l,i)=>btn(l,()=>{set[key]=i;applySet();showStart('set')},set[key]==i?'on':'',d))}
  else for(const x of['Order goods at the computer.','Take the trolley by the door to the parking and load the boxes.','Take a box from the trolley or storage and carry it to its shelf.','Ride the scooter to deliver to homes.'])line(x);
  btn('‹  BACK',()=>showStart())}}
async function landscape(){if(!matchMedia('(pointer:coarse)').matches)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}}
const turn=document.createElement('div');turn.id='turn';turn.innerHTML='<b>⟳</b><p>Turn your phone sideways to play</p><button>Go landscape</button>';document.body.append(turn);turn.lastChild.onclick=landscape;
startEl.addEventListener('click',e=>{if(e.target.tagName=='BUTTON'&&e.target.className!='play'){sfx('menu');landscape()}},true);
applySet();showStart();
let walkers,air=0,vy=0,running=false,emote='',until=0,view=0;
function jump(){if(!down&&!sit&&!ride&&!push&&!air&&!vy){vy=6.5;sfx('jump')}}
jb.onpointerdown=jump;
rb.onpointerdown=()=>{sfx('click');running=!running;rb.classList.toggle('on',running)};
wb.onpointerdown=()=>{sfx('fun');emote='wave';until=t+2};
db.onpointerdown=()=>{sfx('fun');emote='dance';until=t+4};
cb.onpointerdown=()=>{sfx('click');view=(view+1)%3;tilt=0};
sb.classList.toggle('off',muted);sb.onclick=()=>{muted=!muted;sb.classList.toggle('off',muted);try{localStorage.setItem('s3d-mute',muted?'1':'0')}catch(e){}if(muted){if(ac)ac.suspend()}else audioStart()};
function world(dt){
 walkers=walkers||[...Array(8)].map((_,k)=>{const p=person(`hsl(${k*47},55%,45%)`,-60+k*16,k%2?14:-23);p.d=k%3?1:-1;return p});
 for(const p of walkers){p.position.x+=p.d*2.2*dt;if(Math.abs(p.position.x)>65)p.d=Math.sign(-p.position.x);p.rotation.y=p.d*1.57;swing(p)}
 for(const v of traffic){const max=v.d>0?8:7,me_=me.position,gap=(me_.x-v.position.x)*v.d,lane=Math.abs(me_.z-v.position.z)<2;
  let room=lane&&gap>0&&gap<14?gap-v.half-1:99;
  for(const o of traffic)if(o!==v&&o.position.z==v.position.z)room=Math.min(room,((o.position.x-v.position.x)*v.d+380)%380-v.half-o.half-1.5);
  if(truck.visible){const across=Math.abs(Math.sin(truck.rotation.y))>.5,g=(truck.position.x-v.position.x)*v.d;if(g>0&&g<16&&Math.abs(truck.position.z-v.position.z)<(across?3.9:2))room=Math.min(room,g-v.half-(across?1.1:3.1)-1.5)}
  const goal=max*Math.max(0,Math.min(1,room/6));if(v.spd==null)v.spd=max;const braking=goal<v.spd-.5;
  if(lane&&gap>0&&gap<13&&!(v.honk>t)){v.honk=t+2.5;horn(v.n,gap)}
  if(braking&&lane&&v.spd>4&&!(v.sq>t)){v.sq=t+2;snd(1500,.45,'sawtooth',.05,700)}
  v.spd=braking?Math.max(goal,v.spd-18*dt):Math.min(goal,v.spd+5*dt);v.rotation.z+=((braking?-.05:0)-v.rotation.z)*Math.min(1,dt*8);
  v.position.x+=v.d*v.spd*dt;for(const w of v.wheels)w.rotation.z-=v.spd*dt*2;if(v.position.x*v.d>190)v.position.x-=380*v.d}
 for(const c of clouds){c.position.x+=dt;if(c.position.x>100)c.position.x=-100}
 if(vy||air){vy-=18*dt;air+=vy*dt;if(air<=0){air=vy=0}}
 const arm=me.legs[2];arm.rotation.z=0;me.legs[3].rotation.z=0;
 if(air){me.position.y=air;me.joints[0].rotation.x=me.joints[1].rotation.x=.9;me.legs[0].rotation.x=-.7;me.legs[1].rotation.x=.4;me.legs[2].rotation.x=me.legs[3].rotation.x=-2.4}
 else if(t<until){if(emote=='wave'){arm.rotation.x=0;arm.rotation.z=2.6+Math.sin(t*12)*.35}
  else{me.rotation.y+=dt*4;me.position.y=Math.abs(Math.sin(t*8))*.25;arm.rotation.z=2+Math.sin(t*8)*.6;me.legs[3].rotation.z=-2+Math.sin(t*8)*.6;me.legs[0].rotation.x=Math.sin(t*8)*.6;me.legs[1].rotation.x=-Math.sin(t*8)*.6}}
 hitAnim(dt);pose(dt);
}

const P=[['Rice',600,800,'#e8d9a8'],['Noodles',15,25,'#d9362b'],['Biscuit',30,45,'#f08a24'],['Milk',50,70,'#f4f7ff'],['Cold Drink',60,90,'#1668c4'],['Soap',40,65,'#2fae7a'],['Eggs',18,25,'#a8743c'],['Oil',220,290,'#c99700']];
const fresh=()=>({money:5000,open:3,stock:[12,12,12,0,0,0,0,0],store:[18,18,18,0,0,0,0,0],cashier:false,stocker:false,sold:0,coins:[],found:[],orders:[],hand:null,crates:[],load:[],carry:null});
let s=fresh();
try{Object.assign(s,JSON.parse(localStorage.getItem('supermarket3d')))}catch(e){}
for(const k of['stock','store'])while(s[k].length<P.length)s[k].push(0);
const save=()=>{try{localStorage.setItem('supermarket3d',JSON.stringify(s))}catch(e){}};
const solids=[[10,4.5,1.2,1.7]];
const at=(g,x,y,z,ry=0,rz=0)=>g.rotateY(ry).rotateZ(rz).translate(x,y,z);
function model(i,c){const l=[],k=[],B=(w,h,d,y,x=0)=>at(new T.BoxGeometry(w,h,d),x,y,0),Y=(a,b,h,y,n=14,open)=>at(new T.CylinderGeometry(a,b,h,n,1,open),0,y,0),add=(g,col)=>k.push([g,null,new T.Color(col)]),lab=g=>l.push([g,null,null]);
 if(i==0){lab(Y(.2,.26,.4,.2).rotateY(-1.57));add(Y(.07,.19,.1,.45),'#d8c89a');add(Y(.11,.05,.1,.54),'#d8c89a');add(Y(.08,.08,.03,.5),'#8a5a32')}
 else if(i==1){lab(B(.52,.36,.2,.2));for(const y of[.01,.4])add(B(.56,.04,.05,y),c)}
 else if(i==2){for(const y of[.13,.4]){lab(B(.54,.24,.3,y));for(const x of[-.29,.29])add(B(.04,.25,.31,y,x),'#f3c677')}}
 else if(i==3){lab(B(.3,.4,.3,.2));add(at(new T.CylinderGeometry(.173,.173,.3,3).rotateY(1.5708),0,.487,0,0,1.5708),'#f4f7ff');add(Y(.045,.045,.06,.6).translate(0,0,.08),c=='#f4f7ff'?'#1668c4':c)}
 else if(i==4){add(new T.LatheGeometry([[0,0],[.14,0],[.15,.05],[.15,.4],[.06,.52],[.055,.6],[0,.6]].map(([x,y])=>new T.Vector2(x,y)),14),'#5a1f12');lab(Y(.155,.155,.18,.22,14,true).rotateY(-1.57));add(Y(.065,.065,.06,.63),'#d9362b')}
 else if(i==5)for(const y of[.08,.24]){lab(B(.5,.15,.32,y));add(B(.06,.155,.325,y,.15),'#ffffff')}
 else if(i==6){lab(B(.56,.14,.36,.07));for(const x of[-.18,0,.18])for(const z of[-.09,.09])add(new T.SphereGeometry(.08,8,6).translate(x,.18,z),'#fff1dc')}
 else{lab(B(.32,.36,.24,.18));add(Y(.05,.11,.12,.42),'#f2c200');add(Y(.055,.055,.05,.5),'#d9362b')}
 return[join(l),join(k)]}
const shelves=P.map((p,i)=>{
 const x=[-8,0,8][i%3],z=i<3?-6:i<6?-1:4,g=new T.Group();g.position.set(x,0,z);S.add(g);solids.push([x,z,2.9,.9]);
 box(5,2.3,.15,'#5c6b73',0,1.15,-.4,g);for(const y of[.2,1,1.8]){box(5,.08,1,'#cfd6da',0,y,0,g);box(5,.1,.03,'#ffb000',0,y,.5,g)}for(const a of[-2.5,2.5])box(.1,2.3,1,'#3d4a52',a,1.15,0,g);
 bake(g);
 const label=new T.MeshStandardMaterial({map:canvasTex(256,128,c=>{const n=i==0||i==4?2:1,w=256/n;for(let j=0;j<n;j++){const o=j*w;c.fillStyle=p[3];c.fillRect(o,0,w,128);c.fillStyle='#fff';c.fillRect(o,30,w,68);c.fillStyle=i==3?'#1668c4':'#ffb000';c.fillRect(o,98,w,8);c.fillStyle='#14312b';c.textAlign='center';c.font='bold 30px sans-serif';c.fillText(p[0],o+w/2,66,w-10);c.font='20px sans-serif';c.fillText('Rs '+p[2],o+w/2,90)}})});
 const one=model(i,p[3]),stock=one.map((base,n)=>{const m=new T.Mesh(join([...Array(18)].map((_,k)=>[base.clone().translate(-2+(k%6)*.8,.24+(k/6|0)*.8,.15),null,null])),n?VM:label);g.add(m);return{m,per:base.attributes.position.count}});
 g.add(sign(p[0],0,2.9,0));
 return{g,set:n=>stock.forEach(a=>a.m.geometry.setDrawRange(0,n*a.per)),stand:{x,z:z+1.5}};
});
box(1.6,1.1,2.6,'#8a5a32',10,.55,4.5);box(1.7,.1,2.7,'#222a2e',10,1.15,4.5,S,{metalness:.5});box(.6,.5,.1,'#111111',10,1.5,4,S,{emissive:0x1a5577});
sign('Counter',10,2.6,4.5);
for(let i=0;i<8;i++)box(1.2,1,1.2,'#b88a55',-12.5+(i%2)*1.3,.5+(i/4|0),3+(i%4>>1)*1.3);solids.push([-11.8,3.7,1.6,1.6]);

let pn=0;
function person(c,x,z,keep){const g=new T.Group(),pick=a=>a[Math.random()*a.length|0],skin=keep?'#e0ac84':pick(['#c98e68','#a86f4c','#e0ac84']),hair=keep?'#4a2410':pick(['#1c1310','#3a2213','#111111']),pants=keep?'#3a567a':pick(['#27304a','#3b3b42','#5a4632']),style=keep?0:Math.random()*3|0;
 mesh(new T.LatheGeometry([[0,.78],[.24,.8],[.23,1],[.31,1.36],[.28,1.52],[.1,1.6],[0,1.6]].map(([a,b])=>new T.Vector2(a,b)),16),c,0,0,0,g).scale.z=.65;
 cyl(.245,.25,.12,'#222222',0,.82,0,g).scale.z=.68;
 cyl(.09,.1,.14,skin,0,1.66,0,g);if(!keep){ball(.24,skin,0,1.93,0,g).scale.y=1.12;
 mesh(new T.SphereGeometry(.26,14,8,0,6.3,0,1.35),hair,0,1.97,-.02,g);
 if(style==1)box(.42,.42,.14,hair,0,1.8,-.18,g);if(style==2)ball(.13,hair,0,2.12,-.2,g);
 for(const a of[-.085,.085]){ball(.028,'#e8e4de',a,1.96,.205,g);ball(.016,'#20140c',a,1.96,.245,g);box(.1,.022,.02,hair,a,2.03,.235,g);ball(.055,skin,a*2.8,1.92,0,g)}
 ball(.038,skin,0,1.89,.245,g);box(.1,.022,.02,'#8a3b38',0,1.81,.225,g);}
 if(!keep){const k=pn++%10,B=(w,h,d,q,x,y,z)=>box(w,h,d,q,x,y,z,g);
  if(k==1||k==6){cyl(.24,.4,.55,c,0,.62,0,g);B(.4,.55,.12,hair,0,1.72,-.22)}
  if(k==2){ball(.265,'#e8e8e8',0,2.02,-.05,g).scale.y=.75;for(const a of[-.09,.09])B(.13,.09,.02,'#222222',a,1.96,.27);B(.22,.14,.08,'#e8e8e8',0,1.75,.2)}
  if(k==3){cyl(.17,.25,.25,'#c2185b',0,2.2,0,g);B(.4,.05,.4,'#222222',0,2.13,0)}
  if(k==4){ball(.27,'#1e88e5',0,2.05,0,g).scale.y=.65;B(.3,.04,.22,'#1e88e5',0,2.08,.3);B(.42,.5,.2,'#ff7043',0,1.25,-.27)}
  if(k==5){B(.08,.55,.02,'#b71c1c',0,1.25,.22);B(.3,.22,.14,'#4e342e',.5,.75,0)}
  if(k==6){B(.13,.95,.04,'#ffd54f',0,1.2,.22).rotation.z=.65;ball(.15,hair,0,2.1,-.24,g);ball(.03,'#e53935',0,2.06,.24,g)}
  if(k==7){ball(.29,'#f57c00',0,2.08,-.02,g).scale.y=.7;B(.3,.28,.1,'#3a2213',0,1.76,.2)}
  if(k==8){ball(.3,c,0,1.96,-.07,g);B(.45,.2,.06,'#ffffff',0,1.05,.2)}
  if(k==9)B(.5,.6,.04,'#ffffff',0,1.1,.21);
  const w=[1,.95,1,1.2,.9,1,1,1.1,.95,1.15][k],h=[1,.96,.93,1,.76,1.08,.98,1.03,.8,1][k];g.scale.set(w,h,w)}
 const limb=(p,x,y)=>{const l=new T.Group();l.position.set(x,y,0);p.add(l);return l};g.legs=[];g.joints=[];
 for(const a of[-.14,.14]){const l=limb(g,a,.74),k=limb(l,0,-.34);cyl(.125,.095,.36,pants,0,-.17,0,l);cyl(.095,.075,.32,pants,0,-.15,0,k);ball(.095,pants,0,0,0,k);box(.18,.1,.34,keep?'#e8e6e0':'#26201d',0,-.33,.07,k);box(.19,.04,.36,'#eeeeee',0,-.39,.07,k);bake(l,PM);bake(k,PM);g.legs.push(l);g.joints.push(k)}
 for(const a of[.38,-.38]){const l=limb(g,a,1.46),k=limb(l,0,-.34);ball(.12,c,0,0,0,l);cyl(.095,.075,.34,c,0,-.17,0,l);cyl(.07,.05,.3,skin,0,-.15,0,k);ball(.07,skin,0,-.33,0,k);ball(.035,skin,a>0?-.05:.05,-.32,.05,k);bake(l,PM);bake(k,PM);g.legs.push(l);g.joints.push(k)}
 if(!keep)bake(g,PM);shadow(g);g.position.set(x,0,z);S.add(g);people.push(g);return g}

const me=person('#23262b',3,6,true),buyers=[];
const SK='#e0ac84',HR='#17100c';
ball(.23,SK,0,1.92,0,me).scale.set(.95,1.15,1);
mesh(new T.SphereGeometry(.245,20,12,0,6.3,0,1.25),HR,0,1.97,-.025,me);ball(.13,HR,.03,2.17,.07,me).scale.set(1.5,.55,1.2);
for(const a of[-.08,.08]){ball(.026,'#e8e4de',a,1.95,.205,me);ball(.015,'#20140c',a,1.95,.229,me);box(.09,.022,.02,HR,a,2.005,.222,me);ball(.05,SK,a*2.8,1.91,0,me)}
box(.045,.09,.06,SK,0,1.89,.23,me);box(.11,.022,.02,'#8a4a42',0,1.81,.215,me);ball(.15,'#6b4a3c',0,1.79,.07,me).scale.set(1.05,.6,.95);
box(.16,.62,.04,'#eceae4',0,1.22,.2,me);for(const a of[-.11,.11]){box(.07,.62,.05,'#15171b',a,1.22,.215,me).rotation.z=-a*1.2;box(.14,.08,.06,'#15171b',a,1.53,.19,me)}
box(.015,.5,.02,'#b9bec4',.09,1.15,.245,me);box(.48,.07,.34,'#2a1d17',0,.84,0,me);box(.09,.07,.02,'#c9a227',0,.84,.18,me);bake(me,PM);me.scale.setScalar(1.08);
me.rotation.y=Math.PI;
const myShadow=me.children.find(m=>m.geometry==SG);
mesh(new T.TorusGeometry(.6,.05,8,32),'#ffb000',0,.05,0,me,{emissive:0xaa7700}).rotation.x=Math.PI/2;
let cashier,stocker,note='Order goods at the computer by the right wall',spawn=2,t=0,sw=0,cw=0;
const inRow=z=>(z>-7.2&&z<-4.8)||(z>-2.2&&z<.2);
const route=(a,b)=>{const x=b.x<=0?-4:4,z=inRow(a.z)?-3:a.z;return[{x:a.x,z},{x,z},{x,z:b.z},b]};
const leave=b=>{const p=b.g.position,x=p.x<0?-4:4;return[{x,z:p.z},{x,z:7.5},{x:0,z:8},{x:0,z:14},{x:b.side*30,z:14}]};
// checkout line in order of arrival
let tickets=0;
const queue=()=>buyers.filter(b=>b.state=='pay'&&b.ticket).sort((a,b)=>a.ticket-b.ticket);
function walk(g,path,v){const p=path[0];if(!p)return true;const dx=p.x-g.position.x,dz=p.z-g.position.z,d=Math.hypot(dx,dz),m=Math.min(d,v);
 if(d<.05){path.shift();return false}g.position.x+=dx/d*m;g.position.z+=dz/d*m;g.rotation.y=Math.atan2(dx,dz);swing(g);return false}
const swing=g=>{g.moved=t;g.position.y=Math.abs(Math.sin(t*9))*.06;g.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*9+i*3.14)*.6);g.joints.forEach((k,i)=>k.rotation.x=i<2?Math.max(0,Math.sin(t*9+1.6+i*3.14))*.9:-.35)};
function despawn(p){S.remove(p);people.splice(people.indexOf(p),1);p.traverse(o=>{if(o.isMesh&&o.geometry!==SG){o.geometry.dispose();if(o.material!==VM&&o.material!==PM)o.material.dispose()}})}
function animate(){people.forEach((g,n)=>{if(t-g.moved<.1)return;g.position.y=Math.sin(t*2+n)*.015;const working=g.busy>t;
 g.legs.forEach((l,i)=>l.rotation.x=i<2?0:working?-1.2+Math.sin(t*12+i*3.14)*.35:Math.sin(t*2+n+i)*.08);g.joints.forEach((k,i)=>k.rotation.x=i<2?0:working?-.6:-.15)})}
// fruit stand, carts, fridge, plants, lamps, register
[['#d9261c',-9],['#ff8c00',-6.6],['#7cb518',-4.2]].forEach(([c,x])=>{box(2,.8,1.2,'#8a5a32',x,.4,8.8);for(let k=0;k<24;k++)ball(.15,c,x-.75+(k%6)*.3,.93+(k>17?.2:0),8.4+(k%18/6|0)*.3+(k>17?.3:0),S,{roughness:.3})});
solids.unshift([-6.6,8.8,3.5,.9]);
for(const x of[4,5.3,6.6]){const m={metalness:.9,roughness:.2};box(.8,.05,1,'#c8d0d4',x,.6,9,S,m);for(const a of[-.4,.4]){box(.04,.45,1,'#c8d0d4',x+a,.83,9,S,m);for(const b of[-.4,.4])ball(.09,'#111111',x+a,.09,9+b)}box(.9,.07,.07,'#d9362b',x,1.15,9.55);for(const a of[-.35,.35])box(.04,.55,.04,'#c8d0d4',x+a,.33,9,S,m)}
box(1,3,7,'#dfe6ea',-13.4,1.5,-6,S,{metalness:.7,roughness:.25});
for(let k=0;k<30;k++){const x=-12.85,y=.5+(k/10|0)*.8,z=-9+(k%10)*.66,c=['#e53935','#1e88e5','#43a047','#fdd835'][k%4];cyl(.13,.13,.4,c,x,y,z);cyl(.05,.13,.14,c,x,y+.27,z)}
box(.05,2.9,7,'#aee3ff',-12.6,1.5,-6,S,{transparent:true,opacity:.18,roughness:0,metalness:.5});
for(const[x,z]of[[12.8,9],[12.8,-9.8],[-12.8,9]]){cyl(.4,.3,.7,'#b5532f',x,.35,z);for(let k=0;k<9;k++)ball(.3,'#2e7d32',x+Math.sin(k*2)*.3,.95+k*.09,z+Math.cos(k*2)*.3).scale.y=.7}
box(.9,.04,1.4,'#111111',10,1.22,5,S,{roughness:.9});box(.4,.25,.4,'#333333',10.2,1.33,3.6);
function restock(i){const n=Math.min(18-s.stock[i],s.store[i]);s.stock[i]+=n;s.store[i]-=n;sfx(n?'stock':'no');note=n?P[i][0]+' restocked: '+n:s.stock[i]>=18?P[i][0]+' shelf is already full':'Storage is empty. Order at the computer'}
const first=()=>{const b=queue()[0];return b&&!b.path.length&&Math.hypot(b.g.position.x-8.4,b.g.position.z-4.5)<.2?b:null};
function bill(){const b=first();if(!b)return;b.g.busy=t+.8;if(cashier)cashier.busy=t+.8;s.money+=b.total;sfx('cash');s.sold+=b.count;note='Sale: +Rs '+b.total;b.state='out';b.path=leave(b);save()}
const near=(x,z,d=2)=>Math.hypot(me.position.x-x,me.position.z-z)<d;
// every product has its own parcel shape and label
const LOOK=[['#d9b77a',.8,.95,.6],['#d9362b',1,.55,.8],['#f08a24',.7,.5,.7],['#1668c4',.9,.6,.7],['#2e7d32',.8,.75,.8],['#8e44ad',.75,.45,.55],['#a8743c',1,.4,.8],['#c99700',.65,.9,.65]];
const parcels=LOOK.map(([c,w,h,d],i)=>{const g=new T.Group(),m=new T.MeshStandardMaterial({map:canvasTex(128,128,x=>{x.fillStyle=c;x.fillRect(0,0,128,128);x.fillStyle='#ffffff';x.fillRect(8,40,112,50);x.fillStyle='#14312b';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText(P[i][0],64,73,106);x.fillStyle='#ffd60a';for(let k=0;k<5;k++){x.beginPath();if(i%2)x.arc(16+k*24,112,8,0,7);else x.rect(10+k*24,104,12,16);x.fill()}})});
 const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.y=h/2;g.add(b);
 if(i==0)cyl(.08,.2,.22,c,0,h+.1,0,g);else if(i==3||i==4)for(let k=0;k<6;k++)cyl(.08,.08,.24,i==3?'#ffffff':'#5a1f12',(k%3-1)*w*.28,h+.12,(k/3|0)*.3-.15,g);else if(i==5)box(w*.6,.2,d*.8,'#f7a6ff',0,h+.1,0,g);else box(.14,.02,d+.02,'#d9b48f',0,h+.01,0,g);
 return g});
const crates=new T.Group();S.add(crates);
const spot=k=>({x:18.5+(k%4)*1.4,z:3+(k/4|0)*1.3});
if(s.carry){s.load.push(s.carry);s.carry=null}
function syncCrates(){crates.clear();s.crates.forEach(c=>{if(c.x==null){let k=0;while(s.crates.some(o=>o.x==spot(k).x&&o.z==spot(k).z))k++;Object.assign(c,spot(k))}const m=parcels[c.i].clone();m.position.set(c.x,0,c.z);crates.add(m)})}syncCrates();
// shopping trolley for bringing deliveries
const trolley=new T.Group();S.add(trolley);trolley.position.set(12,0,13);
box(.9,.06,1.3,'#c8d0d4',0,.5,0,trolley);for(const a of[-.45,.45]){for(const y of[.75,1])box(.05,.05,1.3,'#c8d0d4',a,y,0,trolley);for(const b of[-.63,-.2,.2,.63])box(.05,.55,.05,'#c8d0d4',a,.75,b,trolley);for(const b of[-.55,.55])ball(.11,'#222222',a,.11,b,trolley);box(.05,.4,.05,'#c8d0d4',a,.3,-.55,trolley);box(.05,.4,.05,'#c8d0d4',a,.3,.55,trolley)}
for(const b of[-.65,.65])box(.95,.05,.05,'#c8d0d4',0,1,b,trolley);box(1,.08,.08,'#d9362b',0,1.2,-.75,trolley);bake(trolley);
const load=new T.Group();trolley.add(load);
function syncLoad(){load.clear();s.load.forEach((c,k)=>{const m=parcels[c.i].clone();m.scale.setScalar(.5);m.position.set(k%2?.2:-.2,k<2?.53:1.02,k%4<2?.25:-.25);load.add(m)})}syncLoad();
let push=false,fly=null,throwT=0;
const tb=document.createElement('button');tb.id='tb';tb.className='r';tb.textContent='Throw';document.body.append(tb);
tb.onpointerdown=()=>{if(down||!(s.hand||push&&s.load.length))return;const c=s.hand||s.load.pop(),o=me.position,a=me.rotation.y;let x=o.x+Math.sin(a)*4.5,z=o.z+Math.cos(a)*4.5;if(!free(x,z)||inWall((o.x+x)/2,(o.z+z)/2)||camBlocked(x,1,z)){x=o.x;z=o.z}
 s.crates.push({i:c.i,n:c.n,x,z});s.hand=null;syncHand();syncCrates();syncLoad();fly={m:crates.children[crates.children.length-1],t:0,x0:o.x,z0:o.z,x,z};throwT=.5;sfx('jump');note='You threw '+P[c.i][0];save()};
const truck=new T.Group();S.add(truck);const truckW=vehicle(truck,'truck','#1565c0');bake(truck,VP);lamps(truck,3.05,'truck');truck.visible=false;let trip=null;
let wait=0,unload=0,total=0,done=0,eta='';
function delivery(dt){
 if(!trip){if(!s.orders.length){wait=0;eta='';return}
  wait+=dt;eta='Truck arrives in '+Math.max(1,Math.ceil(30-wait))+'s';if(wait<25.8)return;trip=[[22,23],[22,9],'drop',[22,19],[60,19]];truck.position.set(50,0,23);truck.rotation.y=Math.PI;truck.visible=true}
 const p=trip[0];if(!p){trip=null;truck.visible=false;wait=0;return}
 if(p=='drop'){if(!total){total=s.orders.length;unload=done=0;horn(3,0);note='The truck is here and unloading'}
  unload+=dt;while(done<total&&unload>=(done+1)*20/total&&s.orders.length){s.crates.push(s.orders.shift());done++;syncCrates();sfx('stock');save()}
  eta='Unloading: '+Math.max(0,Math.ceil(20-unload))+'s';
  if(unload>=20){total=0;eta='';trip.shift();note='Delivery ready. Bring the trolley to load the boxes'}return}
 wait+=dt;if(eta.startsWith('Truck'))eta='Truck arrives in '+Math.max(1,Math.ceil(30-wait))+'s';
 const dx=p[0]-truck.position.x,dz=p[1]-truck.position.z,d=Math.hypot(dx,dz),m=Math.min(d,9*dt);if(d<.1)return trip.shift();
 const ux=dx/d,uz=dz/d,ahead=(o,half,reach)=>{const a=(o.x-truck.position.x)*ux+(o.z-truck.position.z)*uz,b=Math.abs((o.x-truck.position.x)*uz-(o.z-truck.position.z)*ux);return a>1.5&&a<reach&&b<half};
 if(ahead(me.position,1.4,5)||traffic.some(v=>Math.abs(uz)>.5?v.spd>1&&ahead(v.position,v.half+1.3,7):ahead(v.position,1.6,v.half+4.5)))return;
 truck.position.x+=dx/d*m;truck.position.z+=dz/d*m;truck.rotation.y=Math.atan2(-dz,dx);for(const w of truckW)w.rotation.z-=dt*14}
// park benches
let sit=null,ride=false,job=null,jobT=0;
const benches=[[-3,-32,Math.PI],[3,-32,Math.PI],[-9,13,0]];
for(const[x,z]of benches){box(2.2,.12,.7,'#a9713d',x,.55,z);const b=z<0?.33:-.33;box(2.2,.6,.1,'#a9713d',x,1,z+b);for(const a of[-.9,.9])box(.12,.55,.6,'#333333',x+a,.27,z);block(x,z,1.2,.5)}
function stand(){if(!sit)return;me.position.set(sit[0],0,sit[1]+Math.cos(sit[2])*1.1);sit=null}
// scooter home delivery
const scoot=new T.Group();S.add(scoot);scoot.position.set(-6,0,13);
box(1.1,.3,.35,'#e91e63',0,.6,0,scoot);box(.18,.8,.3,'#e91e63',.65,.95,0,scoot);box(.1,.08,.8,'#222222',.65,1.4,0,scoot);box(.55,.12,.4,'#222222',-.2,.82,0,scoot);box(.45,.4,.5,'#ffb000',-.75,1,0,scoot);
const scootW=[wheel(scoot,-.7,0,.35),wheel(scoot,.75,0,.35)];
const marker=mesh(new T.ConeGeometry(.6,1.2,8),'#ffd60a',0,0,0);marker.rotation.x=Math.PI;marker.userData.w=1;marker.visible=false;
const HOMES=[-21,-10,1,12,23];
function pose(dt){delivery(dt);document.body.classList.toggle('has',!!s.hand||push&&s.load.length>0);extras(dt);
 if(fly){const f=fly,u=Math.min(1,(f.t+=dt)/.8);f.m.position.set(f.x0+(f.x-f.x0)*u,Math.sin(u*3.14)*2+(1-u)*1.3,f.z0+(f.z-f.z0)*u);f.m.rotation.x=u*6.283;if(u==1){fly=null;sfx('stock')}}
 marker.visible=!!(ride&&job);
 if(down){ride=push=false;return}
 const L=me.legs,K=me.joints;
 if(sit){me.position.set(sit[0],-.2,sit[1]);me.rotation.y=sit[2];L[0].rotation.x=L[1].rotation.x=-1.5;K[0].rotation.x=K[1].rotation.x=1.5;L[2].rotation.x=L[3].rotation.x=-.5}
 else if(ride){const o=me.position;o.y=.15;L[0].rotation.x=L[1].rotation.x=-1.2;K[0].rotation.x=K[1].rotation.x=1.3;L[2].rotation.x=L[3].rotation.x=-1.1;
  if(Math.hypot(o.x-scoot.position.x,o.z-scoot.position.z)>.01){for(const w of scootW)w.rotation.z-=dt*14}
  scoot.position.set(o.x,0,o.z);scoot.rotation.y=me.rotation.y-Math.PI/2;
  if(!job&&(jobT-=dt)<0){const have=[...P.keys()].filter(i=>s.stock[i]);if(have.length){const i=have[Math.random()*have.length|0],h=Math.random()*5|0;s.stock[i]--;job={i,h,pay:P[i][2]+120};marker.position.x=HOMES[h];marker.position.z=24.4;note=`Deliver ${P[i][0]} to house ${h+1}, across the road`}else{jobT=3;note='Restock a shelf to get delivery orders'}}
  if(job){marker.position.y=3.6+Math.sin(t*4)*.3;if(near(HOMES[job.h],24.4,2.2)){s.money+=job.pay;s.sold++;note='Delivered! +Rs '+job.pay;sfx('cash');job=null;jobT=3;save()}}}
 else if(push){const a=me.rotation.y,o=me.position;trolley.position.set(o.x+Math.sin(a)*1.25,0,o.z+Math.cos(a)*1.25);trolley.rotation.y=a;L[2].rotation.x=L[3].rotation.x=-1.15}
 if(s.hand&&!ride)L[2].rotation.x=L[3].rotation.x=-1.25;
 if((throwT-=dt)>0)L[2].rotation.x=L[3].rotation.x=-2.8;
 if(bend>0){bend-=dt;me.rotation.order='YXZ';me.rotation.x=bend>0?Math.sin(bend/.6*3.14)*.55:0;L[2].rotation.x=L[3].rotation.x=-1.5}}
function free(x,z){return !(s.cashier&&Math.hypot(x-11.8,z-4.5)<.6)&&Math.hypot(x,z+46)>8.2&&!(x>12.3&&x<14&&z>-1.2&&z<1.2)&&!(x>-14&&x<-12.2&&z<-2.2&&z>-9.8)&&!(x>3.2&&x<7.4&&z>8.2&&z<9.8)&&Math.abs(x)<200&&Math.abs(z)<200&&Math.hypot(x+140,z+69)>24&&!inWall(x,z)&&!(truck.visible&&Math.abs(x-truck.position.x)<(Math.abs(Math.sin(truck.rotation.y))>.5?1.2:3.1)&&Math.abs(z-truck.position.z)<(Math.abs(Math.sin(truck.rotation.y))>.5?3.1:1.2))&&!solids.some((a,i)=>(i==0||i<=s.open+1||i==solids.length-1||i==1)&&Math.abs(x-a[0])<a[2]&&Math.abs(z-a[1])<a[3])&&!traffic.some(v=>v.spd<2&&Math.abs(x-v.position.x)<v.half+.2&&Math.abs(z-v.position.z)<1.2)}
function snd(f,len,type,vol,to){if(ac&&!muted&&ac.state=='running')tone(f,ac.currentTime,len,type,vol,fx,to)}
const handG=new T.Group();me.add(handG);
function syncHand(){handG.clear();if(s.hand){const m=parcels[s.hand.i].clone();m.scale.setScalar(.6);m.position.set(0,.85,.6);handG.add(m)}}syncHand();
let bend=0,wasAir=false,cash=s.money,rattle=0,tx=0,tz=0,vel=0,lean=0,engine=0;
function extras(dt){if(wasAir&&!air)snd(120,.18,'sine',.3,50);wasAir=air>0;
 if(s.money>cash){const d=document.createElement('div');d.className='pop';d.textContent='+Rs '+(s.money-cash);document.body.append(d);setTimeout(()=>d.remove(),1300)}cash=s.money;
 const moved=Math.hypot(trolley.position.x-tx,trolley.position.z-tz);tx=trolley.position.x;tz=trolley.position.z;trolley.rotation.z=0;
 if(push&&moved>.02){trolley.rotation.z=Math.sin(t*35)*.015;if((rattle-=dt)<0){rattle=.16;snd(900+Math.random()*500,.05,'square',.025)}}
 document.body.classList.toggle('riding',ride);
 if(!ride){vel=lean=0;scoot.rotation.x=0;me.rotation.z=0;for(const k in held)held[k]=0}}
const held={};
for(const[id,label]of[['gas','Gas'],['brk','Brake'],['lt','◀'],['rt','▶']]){const b=document.createElement('button');b.id=id;b.className='r';b.textContent=label;document.body.append(b);
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[id]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held[id]=0}
function drive(dt){const o=me.position,gas=held.gas||keys.w,brk=held.brk||keys.s,steer=(held.rt||keys.d?1:0)-(held.lt||keys.a?1:0);
 if(brk){if(vel>8&&!(rattle>0)){rattle=.6;snd(1300,.3,'sawtooth',.04,800)}vel=vel>0?Math.max(0,vel-22*dt):Math.max(-3,vel-4*dt)}else if(gas)vel=Math.min(16,vel+9*dt);else vel-=Math.sign(vel)*Math.min(Math.abs(vel),3*dt);
 rattle-=dt;me.rotation.y-=steer*2.4*dt*Math.max(-1,Math.min(1,vel/4));const a=me.rotation.y,x=o.x+Math.sin(a)*vel*dt,z=o.z+Math.cos(a)*vel*dt;
 if(free(x,z)){o.x=x;o.z=z}else{if(Math.abs(vel)>3)snd(150,.2,'square',.15,60);vel=0}
 lean+=(steer*.3*vel/16-lean)*Math.min(1,dt*6);scoot.rotation.order=me.rotation.order='YXZ';scoot.rotation.x=me.rotation.z=lean;
 if(lid==null){const d=a+Math.PI-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*4)}
 if((engine-=dt)<0){engine=.09;snd(55+Math.abs(vel)*9,.11,'sawtooth',gas?.07:.04)}
 if(vel)note=job?note:'Speed '+Math.round(Math.abs(vel)*3)+' km/h'}
function current(){
 if(down)return;
 if(sit)return['Stand up',stand];
 if(ride)return['Get off',()=>{ride=false;me.position.y=0}];
 if(push){const sh=shelves.findIndex((h,i)=>i<s.open&&near(h.stand.x,h.stand.z,2.4)&&s.load.some(c=>c.i==i));
  if(sh>=0)return['Take box',()=>{s.hand=s.load.splice(s.load.findIndex(c=>c.i==sh),1)[0];push=false;syncLoad();syncHand();bend=.6;sfx('click')}];
  if(s.load.length&&near(-11.8,3.7,3.6))return['Unload',()=>{for(const c of s.load)s.store[c.i]+=c.n;note='Stored '+s.load.length+' boxes';s.load=[];syncLoad();sfx('stock')}];
  const k=s.load.length<4?s.crates.findIndex(c=>near(c.x,c.z,2.3)):-1;
  if(k>=0)return['Load box',()=>{bend=.6;const c=s.crates.splice(k,1)[0];s.load.push(c);note=P[c.i][0]+' loaded ('+s.load.length+'/4)';syncCrates();syncLoad();sfx('click')}];
  return['Leave trolley',()=>{push=false}]}
 if(near(-11.8,3.7,2.6)){if(s.hand)return['Put back',()=>{s.store[s.hand.i]+=s.hand.n;s.hand=null;syncHand();bend=.6;sfx('stock')}];
  const i=[...Array(s.open).keys()].filter(i=>s.store[i]&&s.stock[i]<18).sort((a,b)=>s.stock[a]-s.stock[b])[0];
  if(i!=null)return['Take '+P[i][0],()=>{const n=Math.min(6,s.store[i],18-s.stock[i]);s.store[i]-=n;s.hand={i,n};syncHand();bend=.6;sfx('click')}]}
 if(!s.hand&&near(trolley.position.x,trolley.position.z,1.8))return['Take trolley',()=>{push=true;sfx('click')}];
 if(s.crates.some(c=>near(c.x,c.z,1.6)))return['Need trolley',()=>{note='Bring the trolley from beside the door'}];
 const b=!s.hand&&benches.find(b=>near(b[0],b[1],1.8));
 if(b)return['Sit',()=>{sit=b;air=vy=0}];
 if(!s.hand&&near(scoot.position.x,scoot.position.z,1.8))return['Ride scooter',()=>{ride=true;jobT=0;me.position.x=scoot.position.x;me.position.z=scoot.position.z;sfx('horn')}];
 return shopAction()}
function shopAction(){
 if(near(11.9,0,1.8))return['Use Computer',()=>{sfx('click');sure=false;setTimeout(openMenu,260)}];
 if(near(11.8,4.5)&&first())return['Checkout',bill];
 const i=shelves.findIndex((h,i)=>i<s.open&&near(h.stand.x,h.stand.z,2.4));
 if(i>=0){const h=s.hand;if(!h)return['Need a box',()=>{note='Bring a '+P[i][0]+' box from the trolley or storage'}];
  if(h.i!=i)return['Wrong shelf',()=>{note='This box is '+P[h.i][0]}];
  return['Restock '+P[i][0],()=>{const n=Math.min(18-s.stock[i],h.n);s.stock[i]+=n;s.store[i]+=h.n-n;s.hand=null;syncHand();bend=.6;sfx('stock');note=P[i][0]+' restocked: '+n}]}
}
act.onpointerdown=()=>{const c=!down&&current();if(c){me.busy=t+.8;c[1]();save()}};

function update(dt){
 t+=dt;
 if((spawn-=dt)<0&&buyers.length<6){spawn=4+Math.random()*4;
  const list=[...Array(s.open).keys()].sort(()=>Math.random()-.5).slice(0,1+(Math.random()*3|0));
  const side=Math.random()<.5?-1:1;
  buyers.push({g:person(`hsl(${Math.random()*360|0},60%,48%)`,side*30,14),side,list,path:[{x:0,z:14},{x:0,z:7}],state:'shop',total:0,count:0,w:0})}
  for(const b of[...buyers]){
  if(b.state=='pay'&&!b.path.length){b.ticket=b.ticket||++tickets;const spot={x:8.4,z:4.5+queue().indexOf(b)*1.1};if(Math.hypot(b.g.position.x-spot.x,b.g.position.z-spot.z)>.1)b.path=[spot]}
  if(!walk(b.g,b.path,3*dt))continue;
  if(b.state=='out'){despawn(b.g);buyers.splice(buyers.indexOf(b),1)}
  if(b.state=='shop'&&b.at!=null){b.g.busy=t+.2;b.g.rotation.y=Math.PI}
  if(b.state=='shop'&&(b.w+=dt)>1.4){b.w=0;const i=b.at;
   if(i!=null){if(s.stock[i]){s.stock[i]--;b.total+=P[i][2];b.count++;if(!b.basket){b.basket=box(.34,.22,.44,'#d9362b',.5,.66,.05,b.g);box(.05,.14,.3,'#222222',0,.17,0,b.basket)}}else note=P[i][0]+' sold out!'}
   b.at=b.list.shift();
   if(b.at!=null)b.path=route(b.g.position,shelves[b.at].stand);
   else if(b.total){b.state='pay';b.path=route(b.g.position,{x:8.4,z:7})}
   else{b.state='out';b.path=leave(b)}}
 }
 if(s.cashier){cashier=cashier||person('#c2185b',11.8,4.5);cashier.rotation.y=-1.57;if(first()&&(cw+=dt)>2){cw=0;bill()}}
 if(s.stocker){stocker=stocker||person('#1565c0',-4,3);
  const i=shelves.findIndex((h,i)=>i<s.open&&s.stock[i]<6&&s.store[i]);
  if(i>=0){if(stocker.job!==i){stocker.job=i;stocker.path=route(stocker.position,shelves[i].stand);sw=0}
   if(walk(stocker,stocker.path,3.5*dt)&&(stocker.busy=t+.2)&&(sw+=dt)>2){restock(i);save();stocker.job=null;sw=0}}
   else{stocker.job=null;stocker.path=[];sw=0}}
 animate();wildlife();
 shelves.forEach((h,i)=>{h.g.visible=i<s.open;h.set(s.stock[i])});
}
function rescue(){if(s.money<600&&s.stock.every(n=>!n)&&s.store.every(n=>!n)&&!s.orders.length&&!s.crates.length&&!s.load.length&&!s.hand){s.money+=600;note='You received Rs 600 in aid'}}
let sure=false;
const icon=d=>`<svg viewBox="0 0 24 24">${d}</svg>`,P_ICON=[
 '<path d="M8 3h8l-2 4c4 2 6 6 5 11q-1 3-7 3t-7-3c-1-5 1-9 5-11zM9 7h6M9 14h6"/>','<path d="M3 11h18c0 6-4 9-9 9s-9-3-9-9zM7 8c-2-2 2-3 0-5M12 8c-2-2 2-3 0-5M17 8c-2-2 2-3 0-5"/>',
 '<circle cx="12" cy="12" r="9"/><path d="M9 9h.1M15 10h.1M10 15h.1M14 15h.1"/>','<path d="M7 9l2-6h6l2 6v12H7zM7 9h10M9 14h6"/>',
 '<path d="M10 2h4v4l2 4v12H8V10l2-4zM8 13h8M8 17h8"/>','<rect x="3" y="11" width="18" height="10" rx="4"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="4" r="1.500"/>','<ellipse cx="8" cy="14" rx="5" ry="7"/><ellipse cx="17" cy="15" rx="4" ry="6"/>','<path d="M9 3h6v4l3 3v11H6V10l3-3zM12 12v5"/>'];
let tab='order',shownTab='';
function closePC(){sure=false;shownTab='';menu.style.display='none';document.body.classList.remove('pc');sfx('click')}
function openMenu(){rescue();const keep=shownTab==tab?menu.scrollTop:0;shownTab=tab;
 jid=lid=null;jx=jy=0;knob.style.transform='';document.body.classList.add('pc');
 const btn=(parent,html,f,cls)=>{const b=document.createElement('button');b.innerHTML=html;if(cls)b.className=cls;b.onclick=()=>{f();save();if(menu.style.display!='none')openMenu()};parent.append(b);return b};
 const pay=(c,f)=>{if(s.money<c){sfx('no');return note='Not enough money'}s.money-=c;sfx('coin');f()};
 const card=html=>{const d=document.createElement('section');d.innerHTML=html;menu.append(d);return d};
 menu.innerHTML=`<header><b>MART-OS</b><em>Rs ${s.money}</em></header><nav></nav>`;
 btn(menu.firstChild,'✕',closePC,'x');
for(const[id,name]of[['order','Orders'],['shop','Upgrades'],['sys','System']])btn(menu.querySelector('nav'),name,()=>{tab=id;sfx('click')},tab==id?'on':'');
 if(tab=='order')P.slice(0,s.open).forEach((p,i)=>{const d=card(`${icon(P_ICON[i])}<b>${p[0]}</b><small>Shelf ${s.stock[i]}/18 · Stored ${s.store[i]}</small><u><i style="width:${s.stock[i]/18*100}%"></i></u>`);
  for(const n of[6,18])btn(d,`+${n}<br>Rs ${p[1]*n}`,()=>pay(p[1]*n,()=>{s.orders.push({i,n});note='Truck is bringing '+n+' '+p[0]+' to the parking'}))});
 const man='<circle cx="12" cy="7" r="4"/><path d="M4 22c0-11 16-11 16 0"/>';
 const row=(pic,name,sub,label,f)=>{const d=card(`${icon(pic)}<b>${name}</b><small>${sub}</small>`);if(label)btn(d,label,f,'wide')};
 if(tab=='shop'){row('<path d="M4 3v18M20 3v18M4 9h16M4 16h16"/>','New shelf',s.open<P.length?P[s.open][0]:'All shelves open',s.open<P.length&&'Rs 3000',()=>pay(3000,()=>s.open++));
  row(man+'<path d="M10 18h4"/>','Cashier',s.cashier?'Working':'Bills customers',!s.cashier&&'Hire Rs 4000',()=>pay(4000,()=>s.cashier=true));
  row(man+'<path d="M8 17h8v5H8z"/>','Stocker',s.stocker?'Working':'Fills shelves',!s.stocker&&'Hire Rs 4000',()=>pay(4000,()=>s.stocker=true))}
 if(tab=='sys')row('<circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>','Settings','Graphics and controls','Open',()=>{closePC();showStart()});
 if(tab=='sys')row('<path d="M4 12a8 8 0 108-8H6M9 1L6 4l3 3"/>','New game',sure?'This erases progress':'Start over',sure?'Tap again':'Reset',()=>{if(!sure){sure=true;return}sure=false;Object.assign(s,fresh());cash=s.money;for(const b of buyers)despawn(b.g);buyers.length=0;for(const p of[cashier,stocker])if(p)despawn(p);cashier=stocker=null;note='New game started';trip=null;truck.visible=false;wait=total=0;eta='';syncCrates();stand();ride=false;job=null;scoot.position.set(-6,0,13);push=false;fly=null;syncLoad();syncHand();trolley.position.set(12,0,13)});
 card(`<small>&gt; ${note||'Ready'}</small>`).className='status';
 menu.style.display='flex';menu.scrollTop=keep;
}
let jx=0,jy=0,jid=null,lid=null,lx=0,ly=0,tilt=0,yaw=0,keys={};
const stick=e=>{const r=joy.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/(r.width*.38),y=(e.clientY-r.y-r.height/2)/(r.width*.38),l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;knob.style.transform=`translate(${jx*30}px,${jy*30}px)`};
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);stick(e)};joy.onpointermove=e=>{if(e.pointerId===jid)stick(e)};joy.onpointerup=joy.onpointercancel=()=>{jid=null;jx=jy=0;knob.style.transform=''};
const el=R.domElement;el.onpointerdown=e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;el.setPointerCapture(lid)};el.onpointermove=e=>{if(e.pointerId===lid){yaw-=(e.clientX-lx)*.004*[.6,1,1.6][set.cam];tilt=Math.max(-.9,Math.min(.7,tilt-(e.clientY-ly)*.003*[.6,1,1.6][set.cam]));lx=e.clientX;ly=e.clientY}};el.onpointerup=el.onpointercancel=()=>lid=null;
const paused=()=>innerHeight>innerWidth||menu.style.display=='flex'||startEl.style.display!='none';
onkeydown=e=>{const k=e.key.toLowerCase();keys[k]=1;if(e.repeat||paused())return;if(k=='e')act.onpointerdown();if(k==' ')jump()};onkeyup=e=>keys[e.key.toLowerCase()]=0;
const ceiling=new T.Group();S.add(ceiling);
const flat=(w,d,c,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);ceiling.add(m)};
flat(28,22,'#d9d4c8',0,5.05,0);for(const x of[-8,0,8])for(const z of[-6,0,6]){flat(3.4,1,'#8d877a',x,5.03,z);flat(3.2,.8,'#fffdf0',x,5.01,z)}for(let x=-12;x<=12;x+=4)flat(.08,22,'#bdb7a9',x,5.04,0);
box(28.6,.25,22.6,'#8f9498',0,5.2,0,ceiling);for(const z of[-11.15,11.15])box(28.6,.3,.3,'#1f6f5b',0,5.4,z,ceiling);for(const x of[-14.15,14.15])box(.3,.3,22.6,'#1f6f5b',x,5.4,0,ceiling);
// shop board on the front, above the door
box(9.4,1.7,.2,'#ffb000',0,6.1,11.2);const board=new T.Mesh(new T.PlaneGeometry(9,1.4),new T.MeshBasicMaterial({map:canvasTex(512,80,g=>{g.fillStyle='#14312b';g.fillRect(0,0,512,80);g.fillStyle='#fff';g.font='bold 52px sans-serif';g.textAlign='center';g.fillText('SUPERMARKET',256,58,480)})}));board.position.set(0,6.1,11.32);board.material.map.minFilter=T.LinearFilter;S.add(board);
const sky=new T.Group();S.add(sky);
const dome=new T.Mesh(new T.SphereGeometry(150,24,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:canvasTex(4,256,g=>{const a=g.createLinearGradient(0,0,0,256);a.addColorStop(0,'#2f6fc4');a.addColorStop(.3,'#6fb0e8');a.addColorStop(.5,'#bcd3da');a.addColorStop(1,'#bcd3da');g.fillStyle=a;g.fillRect(0,0,4,256)})}));dome.renderOrder=-1;sky.add(dome);
const sunBall=new T.Mesh(new T.SphereGeometry(6,16,12),new T.MeshBasicMaterial({color:'#fff3b0',fog:false}));sunBall.position.set(50,80,-100);sky.add(sunBall);
// computer desk for ordering
box(1.1,.1,2,'#8a5a32',12.9,.95,0);for(const a of[-.9,.9])box(1,.9,.1,'#5a3a20',12.9,.45,a);
box(.1,.3,.15,'#222a2e',13.15,1.15,0);box(.08,.75,1.15,'#111111',13.15,1.65,0);box(.02,.63,1.02,'#2a7fb8',13.1,1.65,0,S,{emissive:0x1a5577});box(.35,.04,.8,'#222a2e',12.6,1.02,0);box(.18,.05,.12,'#222a2e',12.6,1.02,.65);
sign('COMPUTER',12.9,2.7,0).scale.set(2,.5,1);
// parking lot beside the store
box(13,.2,16,'#4a4f57',22,-.13,3);box(5,.2,7,'#4a4f57',22,-.11,14);for(let x=16;x<=28;x+=3)box(.15,.05,5,'#ffffff',x,-.03,-1);
for(const[x,c]of[[17.5,'#d9362b'],[23.5,'#1668c4'],[26.5,'#eeeeee']]){const v=new T.Group();v.position.set(x,0,-1);v.rotation.y=Math.PI/2;S.add(v);makeCar(v,c);block(x,-1,1.2,2.3)}
box(.15,2.2,.15,'#888888',16,1.1,9);sign('PARKING',16,2.6,9).scale.set(2,.5,1);
for(const[x,z]of[[12.8,9],[12.8,-9.8],[-12.8,9]])block(x,z,.5,.5);
const birds=[...Array(6)].map((_,k)=>{const g=new T.Group();S.add(g);box(.18,.16,.6,'#33373d',0,0,0,g);g.wings=[-1,1].map(a=>{const w=new T.Group();g.add(w);box(.7,.04,.3,'#4a4f57',a*.4,0,0,w);w.a=a;return w});return g});
const ducks=[0,1,2].map(k=>{const g=new T.Group();S.add(g);ball(.4,'#ffffff',0,.2,0,g).scale.set(.8,.6,1.2);ball(.2,'#ffffff',0,.55,.35,g);box(.14,.07,.2,'#ff9800',0,.52,.56,g);return g});
function wildlife(){birds.forEach((g,k)=>{const a=t*.35+k*.5,r=16+k*2;g.position.set(Math.cos(a)*r,11+Math.sin(t+k),Math.sin(a)*r-10);g.rotation.y=-a;g.wings.forEach(w=>w.rotation.z=w.a*Math.sin(t*9+k)*.6)});
 ducks.forEach((g,k)=>{const a=t*.25+k*2.1;g.position.set(Math.cos(a)*(4+k),Math.sin(t*3+k)*.04,-46+Math.sin(a)*(4+k));g.rotation.y=-a})}
// open world
const PLACES=[['Mandir',0,135,'#e53935'],['Phewa Tal',-140,-69,'#29b6f6'],['Gaun',140,80,'#ffb000'],['Khel Maidan',0,-135,'#ffffff'],['View Tower',145,-130,'#ce93d8']];
const zone=()=>{const g=new T.Group();S.add(g);return g};
for(const z of[115,-108])box(400,.2,7,'#3c4046',0,-.13,z);
{const g=zone();for(let k=0;k<3;k++){const w=9-k*2.4,y=1.5+k*3;box(w*.7,2.2,w*.7,'#8a3b2e',0,y,135,g);mesh(new T.ConeGeometry(w,1.4,4),'#b5651d',0,y+1.8,135,g).rotation.y=.785}ball(.7,'#ffd60a',0,10.5,135,g);bake(g,GM);block(0,135,3.2,3.2)}
{const g=zone(),w=cyl(24,24,.2,'#245a6e',-140,-.1,-69,g);water(w);
 for(const[x,z,c]of[[-134,-61,'#8a2f28'],[-148,-75,'#9a7422'],[-138,-83,'#2f5d38']]){const h=mesh(new T.SphereGeometry(1,16,8,0,6.29,1.57,1.57),c,x,.6,z,g,{side:T.DoubleSide});h.scale.set(2.6,.75,.75);box(.3,.08,1.3,'#6b4a2f',x-.6,.45,z,g);box(.3,.08,1.3,'#6b4a2f',x+.7,.45,z,g)}bake(g,GM)}
{const g=zone();for(let k=0;k<8;k++){const x=125+(k%4)*11,z=68+(k>>2)*22;box(6,3.4,5,['#e8d9a8','#c96f4a'][k%2],x,1.7,z,g);mesh(new T.ConeGeometry(5,2.2,4),'#5a6b73',x,4.5,z,g).rotation.y=.785;box(1.2,2,.1,'#4a2f1b',x,1,z+2.55,g);block(x,z,3.2,2.7)}bake(g,GM)}
{const g=zone();box(50,.1,32,'#3f9b45',0,-.06,-135,g);box(.4,.05,32,'#ffffff',0,.02,-135,g);for(const x of[-24,24]){for(const z of[-4,4])box(.25,3,.25,'#ffffff',x,1.5,-135+z,g);box(.25,.25,8,'#ffffff',x,3,-135,g)}bake(g,GM)}
{const g=zone();for(let k=0;k<4;k++)cyl(.25,.3,12,'#8d877a',145+(k%2?2:-2),6,-130+(k>1?2:-2),g);box(6,.4,6,'#8a5a32',145,12,-130,g);mesh(new T.ConeGeometry(5,3,4),'#c62828',145,15,-130,g).rotation.y=.785;bake(g,GM);block(145,-130,2.5,2.5)}
for(const p of PLACES)sign(p[0],p[1],p[0]=='Mandir'?13:6,p[2]).scale.set(8,2,1);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const clear=(x,z)=>Math.abs(Math.abs(x)-40)>6&&![21,115,-108,-30,52].some(q=>Math.abs(z-q)<6)&&!PLACES.some(p=>Math.hypot(x-p[1],z-p[2])<32);
for(let q=0;q<4;q++){const g=zone(),sx=q%2?1:-1,sz=q>1?1:-1;for(let k=0;k<30;k++){const x=sx*(rnd()*190),z=sz*(85+rnd()*110);if(!clear(x,z))continue;cyl(.3,.45,2.4,'#6b4a2f',x,1.2,z,g);mesh(new T.ConeGeometry(2,4.5,8),'#2e7d32',x,4.4,z,g);block(x,z,.6,.6)}
 const hx=sx*185,hz=sz*185;mesh(new T.ConeGeometry(34,40,7),'#5d7a52',hx,19,hz,g);mesh(new T.ConeGeometry(10,12,7),'#f4f7ff',hx,34,hz,g);block(hx,hz,22,22);bake(g,GM)}
const map=document.createElement('canvas');map.id='map';map.width=map.height=200;document.body.append(map);map.onclick=()=>{map.classList.toggle('big');sfx('menu')};
const mx=map.getContext('2d');let mapT=0,ambT=0;
function openWorld(dt){const o=me.position;
 for(const[name,x,z]of PLACES)if(!s.found.includes(name)&&Math.hypot(o.x-x,o.z-z)<30){s.found.push(name);s.money+=500;sfx('found');note='Discovered '+name+'! +Rs 500';save()}
 if((ambT-=dt)<0){ambT=4;if(Math.hypot(o.x,o.z-135)<35)sfx('bell');if(Math.hypot(o.x+140,o.z+69)<40)sfx('water')}
 if((mapT-=dt)>0)return;mapT=.1;const q=v=>100+v*.48,dot=(x,z,c,r)=>{mx.fillStyle=c;mx.beginPath();mx.arc(q(x),q(z),r,0,7);mx.fill()};
 mx.fillStyle='#3d6b45';mx.fillRect(0,0,200,200);mx.fillStyle='#555b63';for(const z of[21,115,-108,-30,52])mx.fillRect(0,q(z)-2,200,4);for(const x of[-40,40])mx.fillRect(q(x)-2,0,4,200);
 dot(-140,-69,'#29b6f6',11);for(const p of PLACES)dot(p[1],p[2],p[3],5);
 mx.fillStyle='#ffb000';mx.fillRect(q(0)-7,q(0)-6,14,12);dot(o.x,o.z,'#000000',6);dot(o.x,o.z,'#ff3d00',4)}
let camP=.32,camK=6.5;
// is this point inside a wall, the ceiling, the ground or a building?
function camBlocked(x,y,z){if(y<.3)return true;const ax=Math.abs(x),az=Math.abs(z);
 if(ax<14.2&&az<11.2&&y<5.5){if(y>4.85)return true;if((ax>13.7||az>10.7)&&!(z>0&&ax<1.7&&y<3.2))return true}
 return wallSolids.some(a=>a[2]>2.5&&a[3]>2.5&&Math.abs(x-a[0])<a[2]+.3&&Math.abs(z-a[1])<a[3]+.3)}
let home=null;
function menuCamera(){const w=innerWidth,h=innerHeight,o=me.position;if(!home)home=[o.x,o.y,o.z,me.rotation.y];o.set(3,0,1.5);me.rotation.y=1.5708;me.visible=true;
 wildlife();shelves.forEach((q,i)=>{q.g.visible=i<s.open;q.set(s.stock[i])});const a=1.5708+Math.sin(performance.now()/2600)*.22;
 C.position.set(o.x+Math.sin(a)*5,2.3,o.z+Math.cos(a)*5);C.lookAt(o.x,1.35,o.z);C.setViewOffset(w,h,w>h?-w*.2:0,w>h?0:h*.24,w,h)}
function followCamera(dt){if(C.view&&C.view.enabled)C.clearViewOffset();if(home){me.position.set(home[0],home[1],home[2]);me.rotation.y=home[3];home=null}const o=me.position;C.rotation.order='YXZ';
 if(view==2){me.visible=false;C.position.set(o.x,o.y+1.9,o.z);C.rotation.set(Math.max(-1.2,Math.min(1.2,tilt)),yaw,0);return}
 const hy=o.y+2.1,sx=Math.sin(yaw),sz=Math.cos(yaw),want=view==1?11:6.5;
 const reach=p=>{let k=0;while(k<want){const n=k+.25,h=n*Math.cos(p);if(camBlocked(o.x+sx*h,hy+n*Math.sin(p),o.z+sz*h))break;k=n}return k};
 let p=Math.max(-.35,Math.min(1.2,(view==1?.55:.32)-tilt));while(reach(p)<3&&p<1.3)p+=.1;
 camP+=(p-camP)*Math.min(1,dt*10);const k=reach(camP);camK=k<camK?k:camK+(k-camK)*Math.min(1,dt*5);
 const d=Math.max(.1,camK),h=d*Math.cos(camP);me.visible=d>1.2;
 C.position.set(o.x+sx*h,hy+d*Math.sin(camP),o.z+sz*h);C.rotation.set(-camP,yaw,0)}
{const cells={};for(const m of[...S.children]){const q=m.material;if(!m.isMesh||m.userData.w||m.children.length||q.map||q.transparent||(q.emissive&&q.emissive.getHex()))continue;m.updateMatrix();(cells[Math.floor(m.position.x/70)+','+Math.floor(m.position.z/70)]||=[]).push([m.geometry,m.matrix,q.color]);S.remove(m)}
 for(const k in cells){const m=new T.Mesh(join(cells[k]),VM);m.receiveShadow=m.castShadow=true;S.add(m)}}
ceiling.traverse(o=>o.castShadow=false);
addEventListener('blur',()=>{jid=lid=null;jx=jy=0;keys={};knob.style.transform=''});
let lastNote='',noteT=0;
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const clock=new T.Clock();
(function loop(){
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(!s)return;
 const stop=paused();
 if(!stop){update(dt);
  const f=-jy+(keys.w?1:0)-(keys.s?1:0),r=jx+(keys.d?1:0)-(keys.a?1:0),o=me.position;
  if(ride&&!down)drive(dt);
  if((f||r)&&!down&&!ride){until=0;stand();const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*(ride?13:running?9:5)*dt,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*(ride?13:running?9:5)*dt;
   const stuck=!free(o.x,o.z),ok=(x,z)=>(stuck||free(x,z));if(ok(o.x+dx,o.z))o.x+=dx;if(ok(o.x,o.z+dz))o.z+=dz;me.rotation.y=Math.atan2(dx,dz);swing(me);if(!air&&!ride&&(stepT-=dt)<0){stepT=running?.22:.34;sfx(Math.abs(o.x)<14&&Math.abs(o.z)<11?'step':'grass')}}
  if((natureT-=dt)<0){natureT=3+Math.random()*5;if(Math.hypot(o.x,o.z+46)<22)sfx('quack');else if(Math.abs(o.x)>14||Math.abs(o.z)>11)sfx('chirp')}}
 if(!stop){world(dt);openWorld(dt)}
 map.style.display=stop?'none':'block';
 if(startEl.style.display!='none')menuCamera();else followCamera(dt);
 const day=.5+.5*Math.cos(t/40);sun.intensity=.35+.65*day;HL.visible=TL.visible=day<.45;ripple.offset.set(t*.012,t*.008);sun.position.set(me.position.x+10,22,me.position.z+14);sun.target.position.set(me.position.x,0,me.position.z);dome.material.color.setRGB(.45+.55*day,.35+.65*day,.5+.5*day);S.fog.color.setRGB(.74*(.55+.45*day),.83*(.45+.55*day),.85*(.55+.45*day));S.background.copy(S.fog.color);
 sky.position.copy(C.position);
 scenery(dt);
 myShadow.position.y=.02-me.position.y;
 const c=current();act.textContent=c?c[0]:'—';act.style.opacity=c?1:0;act.style.pointerEvents=c?'auto':'none';
 if(note!=lastNote){lastNote=note;noteT=5}else if(note&&(noteT-=dt)<=0)note=lastNote='';
 const info=`Rs ${s.money} | Items sold ${s.sold}<br>${note}${eta?'<br>🚚 '+eta:''}`;if(info!=hud.last)hud.innerHTML=hud.last=info;
 R.render(S,C);
})();
fb.onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){note='Turn on auto-rotate and turn your phone sideways'}};
onresize=()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)};

// press animation first, then the button does its job
const pressAnim=b=>{b.classList.add('lit');clearTimeout(b.lt);b.lt=setTimeout(()=>b.classList.remove('lit'),800);b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap')};
for(const b of[act,jb,rb,wb,db,cb,tb])b.addEventListener('pointerdown',()=>pressAnim(b));
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||[act,jb,rb,wb,db,cb,tb].includes(b))return;
 if(b.go){b.go=false;return}e.stopImmediatePropagation();if(b.wait)return;b.wait=true;pressAnim(b);setTimeout(()=>{b.wait=false;b.go=true;b.click()},240)},true);
