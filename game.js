const fail=m=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:8px;right:8px;top:40%;z-index:9;background:#fff;color:#b00;padding:12px';d.textContent='Error: '+m;document.body.append(d)};
addEventListener('error',e=>fail(e.message));
addEventListener('webglcontextlost',()=>fail('WebGL stopped. Please reload'),true);
const T=THREE,R=new T.WebGLRenderer({antialias:true});
R.setPixelRatio(1);R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=false;R.shadowMap.type=T.PCFSoftShadowMap;
document.body.prepend(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(60,innerWidth/innerHeight,.5,200);
S.background=new T.Color(0xbcd3da);
const sun=new T.DirectionalLight(0xffffff,.6);sun.position.set(8,20,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18});
S.add(sun,new T.HemisphereLight(0xffffff,0x998877,.6),new T.AmbientLight(0xffffff,.3));
const mat=(c,o)=>{const p=Object.assign({color:new T.Color(c)},o);delete p.roughness;delete p.metalness;return new T.MeshLambertMaterial(p)};
function mesh(g,c,x,y,z,p=S,o){const m=new T.Mesh(g,mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const people=[];
const box=(w,h,d,c,x,y,z,p,o)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p,o);
const cyl=(a,b,h,c,x,y,z,p,o)=>mesh(new T.CylinderGeometry(a,b,h,20),c,x,y,z,p,o);
const ball=(r,c,x,y,z,p,o)=>mesh(new T.SphereGeometry(r,20,16),c,x,y,z,p,o);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);return t}
function sign(text,x,y,z){const t=canvasTex(256,64,g=>{g.fillStyle='#14312b';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 32px sans-serif';g.textAlign='center';g.fillText(text,128,43)});const s=new T.Sprite(new T.SpriteMaterial({map:t}));s.position.set(x,y,z);s.scale.set(3,.75,1);S.add(s);return s}

// building
const tiles=canvasTex(128,128,g=>{g.fillStyle='#e9e6df';g.fillRect(0,0,128,128);g.strokeStyle='#b9b4a8';g.lineWidth=3;g.strokeRect(0,0,128,128)});
tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.repeat.set(16,14);
const floor=box(28,.2,22,'#ffffff',0,-.1,0,S,{roughness:.25,metalness:.1});floor.material.map=tiles;
// four walls with windows, one door, and the outdoors
const walls=[],wallSolids=[];
function wallRun(alongX,at,from,to){const w={alongX,at,parts:[]};walls.push(w);
 const part=(len,h,c,u,y,o,thick=.3)=>{const m=box(alongX?len:thick,h,alongX?thick:len,c,alongX?u:at,y,alongX?at:u,S,o);m.material.transparent=!!o;w.parts.push([m,o?o.opacity:1])};
 const n=Math.max(1,Math.round((to-from)/4)),step=(to-from)/n;
 part(to-from,1,'#d9b48f',(from+to)/2,.5);part(to-from,.9,'#f2ead8',(from+to)/2,3.15);part(to-from,.2,'#1f6f5b',(from+to)/2,3.7,null,.4);
 for(let k=0;k<=n;k++)part(.5,1.7,'#f2ead8',from+k*step,1.85);
 for(let k=0;k<n;k++){const u=from+(k+.5)*step;part(step-.5,1.7,'#9fdcff',u,1.85,{opacity:.25},.06);part(.08,1.7,'#ffffff',u,1.85,null,.14);part(step-.5,.08,'#ffffff',u,1.85,null,.14)}
 wallSolids.push(alongX?[(from+to)/2,at,(to-from)/2+.3,.45]:[at,(from+to)/2,.45,(to-from)/2+.3])}
wallRun(true,-11,-14,14);wallRun(false,-14,-11,11);wallRun(false,14,-11,11);wallRun(true,11,-14,-2);wallRun(true,11,2,14);
const doors=[-1,1].map(d=>{const m=box(1.75,3,.1,'#9fdcff',d*.9,1.5,11,S,{transparent:true,opacity:.35});m.side=d;return m});
box(4.6,.5,.45,'#14312b',0,3.45,11);
box(70,.2,6,'#a8a49a',0,-.12,14);box(70,.2,8,'#3c4046',0,-.14,21);box(220,.1,220,'#6f8f55',0,-.5,0);
for(const x of[-40,40])box(8,.2,200,'#3c4046',x,-.15,0);for(const z of[-30,52])box(200,.2,8,'#3c4046',0,-.16,z);
for(let x=-30;x<=30;x+=6)box(2,.05,.25,'#ffffff',x,-.02,21);
for(let k=0;k<14;k++){const x=(k%2?1:-1)*(19+k%3*4),z=-20+(k>>1)*5.5;if(z<10){mesh(new T.CylinderGeometry(.25,.35,2,8),'#6b4a2f',x,1,z);for(const[y,r]of[[2.8,1.5],[4,1.1]])mesh(new T.SphereGeometry(r,14,10),'#2e7d32',x,y,z)}}
for(const[x,c]of[[-21,'#c96f4a'],[-10,'#e8d9a8'],[1,'#7f98a8'],[12,'#b56576'],[23,'#8aa17a']]){box(8,5,5,c,x,2.5,28);mesh(new T.ConeGeometry(6,2.5,4),'#8a3b2e',x,6.2,28).rotation.y=.79;box(1.4,2.4,.1,'#4a2f1b',x,1.2,25.45);for(const a of[-2.5,2.5])box(1.5,1.3,.1,'#9fdcff',x+a,2.6,25.45)}
for(const[x,c]of[[-9,'#d9362b'],[11,'#1668c4']]){box(3.6,.8,1.7,c,x,.7,19);box(2,.7,1.6,'#bfe6ff',x-.2,1.45,19);for(const a of[-1.2,1.2])for(const b of[-.85,.85])mesh(new T.CylinderGeometry(.45,.45,.3,16),'#151515',x+a,.45,19+b).rotation.x=Math.PI/2}
const inWall=(x,z)=>wallSolids.some(a=>Math.abs(x-a[0])<a[2]&&Math.abs(z-a[1])<a[3]);
function scenery(dt){
 for(const w of walls){const u=w.alongX?'z':'x',blocked=(C.position[u]-w.at)*(me.position[u]-w.at)<0;w.parts.forEach(([m],k)=>m.visible=!blocked||k==0)}
 const open=people.some(p=>Math.abs(p.position.x)<3&&Math.abs(p.position.z-11)<2.5);
 for(const m of doors){const goal=m.side*(open?2.6:.9);m.position.x+=(goal-m.position.x)*Math.min(1,dt*8)}
}
S.fog=new T.Fog(0xbcd3da,40,110);
const block=(x,z,a,b)=>wallSolids.push([x,z,a,b]);
for(const x of[-21,-10,1,12,23])block(x,28,4.4,2.9);for(const x of[-9,11])block(x,19,2.1,1.2);
for(let k=0;k<14;k++){const x=(k%2?1:-1)*(19+k%3*4),z=-20+(k>>1)*5.5;if(z<10)block(x,z,.6,.6)}
for(let k=0;k<28;k++){const x=k<14?[-70,-55,-24,-1,22,55,70][k%7]:(k%2?57:-57),z=k<7?66:k<14?-66:[-53,-42,-16,-4,6,34,43][(k-14)>>1],h=6+k*5%11;
 box(9,h,9,['#c96f4a','#e8d9a8','#7f98a8','#b56576','#8aa17a'][k%5],x,h/2,z);box(9.4,.4,9.4,'#4a4f57',x,h+.2,z);for(let y=2;y<h;y+=2.6)box(9.1,1,9.1,'#31465e',x,y,z);block(x,z,4.8,4.8)}
cyl(8,8,.2,'#2b7fb8',0,-.14,-46);for(let k=0;k<16;k++){const x=Math.cos(k*.393)*11,z=-46+Math.sin(k*.393)*11;cyl(.2,.3,2,'#6b4a2f',x,1,z);ball(1.4,'#2e7d32',x,2.9,z);block(x,z,.5,.5)}
const clouds=[...Array(8)].map((_,k)=>{const c=new T.Group();S.add(c);for(let n=0;n<4;n++)ball(2.2-n%2*.6,'#ffffff',n*2.4,n%2,0,c,{emissive:0x555555});c.position.set(-70+k*20,26,-50+k%3*30);return c});
const traffic=[['#d9362b',-60,21.5,1],['#1668c4',20,23.5,-1],['#ffb000',50,21.5,1]].map(([c,x,z,d])=>{const v=new T.Group();v.position.set(x,0,z);S.add(v);v.d=d;
 box(3.6,.8,1.7,c,0,.7,0,v);box(2,.7,1.6,'#bfe6ff',-.2,1.45,0,v);v.wheels=[];for(const a of[-1.2,1.2])for(const b of[-.85,.85]){const w=cyl(.45,.45,.3,'#151515',a,.45,b,v);w.rotation.x=Math.PI/2;box(.6,.08,.32,'#cccccc',0,0,0,w);v.wheels.push(w)}return v});
let walkers,air=0,vy=0,running=false,emote='',until=0,view=0;
function jump(){if(!air&&!vy)vy=6.5}
jb.onpointerdown=jump;
rb.onpointerdown=()=>{running=!running;rb.textContent=running?'Walk':'Run'};
wb.onpointerdown=()=>{emote='wave';until=t+2};
db.onpointerdown=()=>{emote='dance';until=t+4};
cb.onpointerdown=()=>view=(view+1)%3;
function world(dt){
 walkers=walkers||[...Array(8)].map((_,k)=>{const p=person(`hsl(${k*47},55%,45%)`,-60+k*16,k%2?14:-23);p.d=k%3?1:-1;return p});
 for(const p of walkers){p.position.x+=p.d*2.2*dt;if(Math.abs(p.position.x)>65)p.d=Math.sign(-p.position.x);p.rotation.y=p.d*1.57;swing(p)}
 for(const v of traffic){const near=Math.abs(me.position.z-v.position.z)<2&&(me.position.x-v.position.x)*v.d>0&&Math.abs(me.position.x-v.position.x)<5;
  const queued=traffic.some(o=>o!==v&&o.position.z==v.position.z&&(o.position.x-v.position.x)*v.d>0&&(o.position.x-v.position.x)*v.d<6);
  if(!near&&!queued){v.position.x+=v.d*8*dt;for(const w of v.wheels)w.rotation.y+=dt*16}
  if(v.position.x*v.d>90)v.position.x=-90*v.d;v.rotation.y=v.d>0?0:Math.PI}
 for(const c of clouds){c.position.x+=dt;if(c.position.x>100)c.position.x=-100}
 if(vy||air){vy-=18*dt;air+=vy*dt;if(air<=0){air=vy=0}}
 const arm=me.legs[2];arm.rotation.z=0;me.legs[3].rotation.z=0;
 if(air){me.position.y=air;me.legs[0].rotation.x=-.7;me.legs[1].rotation.x=.4;me.legs[2].rotation.x=me.legs[3].rotation.x=-2.4}
 else if(t<until){if(emote=='wave'){arm.rotation.x=0;arm.rotation.z=2.6+Math.sin(t*12)*.35}
  else{me.rotation.y+=dt*4;me.position.y=Math.abs(Math.sin(t*8))*.25;arm.rotation.z=2+Math.sin(t*8)*.6;me.legs[3].rotation.z=-2+Math.sin(t*8)*.6;me.legs[0].rotation.x=Math.sin(t*8)*.6;me.legs[1].rotation.x=-Math.sin(t*8)*.6}}
}
sign('SUPERMARKET',0,4.8,-10.5);

const P=[['Rice',600,800,'#e8d9a8'],['Noodles',15,25,'#d9362b'],['Biscuit',30,45,'#f08a24'],['Milk',50,70,'#f4f7ff'],['Cold Drink',60,90,'#1668c4'],['Soap',40,65,'#2fae7a']];
const fresh=()=>({money:5000,open:3,stock:[12,12,12,0,0,0],store:[18,18,18,0,0,0],cashier:false,stocker:false,sold:0});
let s=fresh();
try{Object.assign(s,JSON.parse(localStorage.getItem('supermarket3d')))}catch(e){}
const save=()=>{try{localStorage.setItem('supermarket3d',JSON.stringify(s))}catch(e){}};
const solids=[[10,4.5,1.2,1.3]];
const shelves=P.map((p,i)=>{
 const x=[-8,0,8][i%3],z=i<3?-6:-1,g=new T.Group();g.position.set(x,0,z);S.add(g);solids.push([x,z,2.9,.9]);
 box(5,2.3,.15,'#5c6b73',0,1.15,-.4,g,{metalness:.6,roughness:.4});
 for(const y of[.2,1,1.8])box(5,.08,1,'#cfd6da',0,y,0,g,{metalness:.5,roughness:.35});
 const label=new T.MeshLambertMaterial({roughness:.4,map:canvasTex(128,128,c=>{c.fillStyle=p[3];c.fillRect(0,0,128,128);c.fillStyle='#fff';c.fillRect(0,38,128,52);c.fillStyle='#14312b';c.textAlign='center';c.font='bold 22px sans-serif';c.fillText(p[0],64,68,120);c.font='16px sans-serif';c.fillText('Rs '+p[2],64,86)})});
 const items=[...Array(18)].map((_,k)=>{const m=new T.Group();m.position.set(-2+(k%6)*.8,.24+(k/6|0)*.8,.15);g.add(m);
  const wrap=(geo,y)=>{const o=new T.Mesh(geo,label);o.position.y=y;o.castShadow=true;m.add(o);return o};
  if(i==0){const b=wrap(new T.SphereGeometry(.3,16,12),.3);b.scale.set(1,1.05,.7);b.rotation.y=-1.57;cyl(.09,.16,.14,p[3],0,.62,0,m)}
  else if(i==3||i==4){wrap(new T.CylinderGeometry(.17,.17,.4,20),.2).rotation.y=3.14;cyl(.07,.17,.14,p[3],0,.47,0,m,{roughness:.15,metalness:.3});cyl(.075,.075,.07,i==3?'#1668c4':'#d9362b',0,.57,0,m)}
  else wrap(new T.BoxGeometry(.56,i==5?.28:.5,.36),i==5?.14:.25);
  return m});
 g.add(sign(p[0],0,2.9,0));
 return{g,items,stand:{x,z:z+1.5}};
});
box(1.6,1.1,2.6,'#8a5a32',10,.55,4.5);box(1.7,.1,2.7,'#222a2e',10,1.15,4.5,S,{metalness:.5});box(.6,.5,.1,'#111111',10,1.5,4,S,{emissive:0x1a5577});
sign('Counter',10,2.6,4.5);
for(let i=0;i<8;i++)box(1.2,1,1.2,'#b88a55',-12.5+(i%2)*1.3,.5+(i/4|0),3+(i%4>>1)*1.3);solids.push([-11.8,3.7,1.6,1.6]);

function person(c,x,z){const g=new T.Group(),skin=['#c98e68','#a86f4c','#e0ac84'][Math.random()*3|0],hair='#1c1310';
 const chest=cyl(.33,.25,.8,c,0,1.22,0,g,{roughness:.85});chest.scale.z=.65;
 cyl(.26,.27,.2,'#27304a',0,.77,0,g).scale.z=.7;
 cyl(.1,.11,.16,skin,0,1.68,0,g);ball(.25,skin,0,1.94,0,g).scale.y=1.12;
 mesh(new T.SphereGeometry(.27,20,12,0,6.3,0,1.35),hair,0,1.98,-.02,g);
 for(const a of[-.09,.09]){ball(.03,'#111111',a,1.97,.235,g);ball(.055,skin,a*2.8,1.93,0,g)}
 ball(.04,skin,0,1.9,.25,g);box(.11,.022,.02,'#8a3b38',0,1.82,.232,g);
 const limb=(x,y,f)=>{const l=new T.Group();l.position.set(x,y,0);g.add(l);f(l);return l};
 const leg=a=>limb(a,.74,l=>{cyl(.13,.09,.66,'#27304a',0,-.33,0,l);box(.2,.12,.36,'#222222',0,-.68,.07,l)});
 const arm=a=>limb(a,1.52,l=>{ball(.12,c,0,0,0,l);cyl(.1,.08,.38,c,0,-.19,0,l);cyl(.075,.055,.34,skin,0,-.54,0,l);ball(.075,skin,0,-.74,0,l)});
 g.legs=[leg(-.15),leg(.15),arm(.42),arm(-.42)];
 g.position.set(x,0,z);S.add(g);people.push(g);return g}

const me=person('#f4f4f4',3,6),buyers=[];
mesh(new T.SphereGeometry(.29,20,12,0,6.3,0,1.45),'#d9261c',0,2.03,0,me);box(.34,.05,.28,'#d9261c',0,2.1,.34,me);
box(.44,.72,.05,'#1f6f5b',0,1.08,.23,me);box(.16,.1,.02,'#ffb000',0,1.25,.265,me);
box(.46,.58,.24,'#ffb000',0,1.3,-.33,me);box(.3,.22,.08,'#14312b',0,1.18,-.48,me);
mesh(new T.TorusGeometry(.6,.05,8,32),'#ffb000',0,.05,0,me,{emissive:0xaa7700}).rotation.x=Math.PI/2;
let cashier,stocker,note='Restock the shelves when they run out',spawn=2,t=0,sw=0,cw=0;
const inRow=z=>(z>-7.2&&z<-4.8)||(z>-2.2&&z<.2);
const route=(a,b)=>{const x=b.x<=0?-4:4,z=inRow(a.z)?-3:a.z;return[{x:a.x,z},{x,z},{x,z:b.z},b]};
const leave=b=>{const p=b.g.position,x=p.x<0?-4:4;return[{x,z:p.z},{x,z:7.5},{x:0,z:8},{x:0,z:14},{x:b.side*30,z:14}]};
// checkout line in order of arrival
let tickets=0;
const queue=()=>buyers.filter(b=>b.state=='pay'&&b.ticket).sort((a,b)=>a.ticket-b.ticket);
function walk(g,path,v){const p=path[0];if(!p)return true;const dx=p.x-g.position.x,dz=p.z-g.position.z,d=Math.hypot(dx,dz),m=Math.min(d,v);
 if(d<.05){path.shift();return false}g.position.x+=dx/d*m;g.position.z+=dz/d*m;g.rotation.y=Math.atan2(dx,dz);swing(g);return false}
const swing=g=>{g.moved=t;g.position.y=Math.abs(Math.sin(t*9))*.06;g.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*9+i*3.14)*.6)};
function despawn(p){S.remove(p);people.splice(people.indexOf(p),1);p.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}})}
function animate(){people.forEach((g,n)=>{if(t-g.moved<.1)return;g.position.y=Math.sin(t*2+n)*.015;const working=g.busy>t;
 g.legs.forEach((l,i)=>l.rotation.x=i<2?0:working?-1.2+Math.sin(t*12+i*3.14)*.35:Math.sin(t*2+n+i)*.08)})}
// fruit stand, carts, fridge, plants, lamps, register
[['#d9261c',-9],['#ff8c00',-6.6],['#7cb518',-4.2]].forEach(([c,x])=>{box(2,.8,1.2,'#8a5a32',x,.4,8.8);for(let k=0;k<24;k++)ball(.15,c,x-.75+(k%6)*.3,.93+(k>17?.2:0),8.4+(k%18/6|0)*.3+(k>17?.3:0),S,{roughness:.3})});
solids.unshift([-6.6,8.8,3.5,.9]);
for(const x of[4,5.3,6.6]){const m={metalness:.9,roughness:.2};box(.8,.05,1,'#c8d0d4',x,.6,9,S,m);for(const a of[-.4,.4]){box(.04,.45,1,'#c8d0d4',x+a,.83,9,S,m);for(const b of[-.4,.4])ball(.09,'#111111',x+a,.09,9+b)}box(.9,.07,.07,'#d9362b',x,1.15,9.55);for(const a of[-.35,.35])box(.04,.55,.04,'#c8d0d4',x+a,.33,9,S,m)}
box(1,3,7,'#dfe6ea',-13.4,1.5,-6,S,{metalness:.7,roughness:.25});
for(let k=0;k<30;k++){const x=-12.85,y=.5+(k/10|0)*.8,z=-9+(k%10)*.66,c=['#e53935','#1e88e5','#43a047','#fdd835'][k%4];cyl(.13,.13,.4,c,x,y,z);cyl(.05,.13,.14,c,x,y+.27,z)}
box(.05,2.9,7,'#aee3ff',-12.6,1.5,-6,S,{transparent:true,opacity:.18,roughness:0,metalness:.5});
for(const[x,z]of[[12.8,9],[12.8,-9.8],[-12.8,9]]){cyl(.4,.3,.7,'#b5532f',x,.35,z);for(let k=0;k<9;k++)ball(.3,'#2e7d32',x+Math.sin(k*2)*.3,.95+k*.09,z+Math.cos(k*2)*.3).scale.y=.7}
box(.9,.04,1.4,'#111111',10,1.22,5,S,{roughness:.9});box(.4,.25,.4,'#333333',10.2,1.33,3.6);
function restock(i){const n=Math.min(18-s.stock[i],s.store[i]);s.stock[i]+=n;s.store[i]-=n;note=n?P[i][0]+' restocked: '+n:s.stock[i]>=18?P[i][0]+' shelf is already full':'Storage is empty. Order from the Menu'}
const first=()=>{const b=queue()[0];return b&&!b.path.length&&Math.hypot(b.g.position.x-8.4,b.g.position.z-4.5)<.2?b:null};
function bill(){const b=first();if(!b)return;b.g.busy=t+.8;if(cashier)cashier.busy=t+.8;s.money+=b.total;s.sold+=b.count;note='Sale: +Rs '+b.total;b.state='out';b.path=leave(b);save()}
const near=(x,z,d=2)=>Math.hypot(me.position.x-x,me.position.z-z)<d;
function current(){
 if(near(11.8,4.5)&&first())return['Checkout',bill];
 const i=shelves.findIndex((h,i)=>i<s.open&&near(h.stand.x,h.stand.z,2.4));
 if(i>=0)return['Restock '+P[i][0],()=>restock(i)];
}
act.onpointerdown=()=>{const c=current();if(c){me.busy=t+.8;c[1]();save()}};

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
  else if(b.state=='shop'&&(b.w+=dt)>1){b.w=0;const i=b.at;
   if(i!=null){if(s.stock[i]){s.stock[i]--;b.total+=P[i][2];b.count++}else note=P[i][0]+' sold out!'}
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
 animate();
 shelves.forEach((h,i)=>{h.g.visible=i<s.open;h.items.forEach((m,k)=>m.visible=k<s.stock[i])});
}
function rescue(){if(s.money<600&&s.stock.every(n=>!n)&&s.store.every(n=>!n)){s.money+=600;note='You received Rs 600 in aid'}}
let sure=false;
function openMenu(){rescue();
 menu.innerHTML='';
 const add=(text,f)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{f();save();openMenu()};menu.append(b)};
 const pay=(c,f)=>{if(s.money<c)return note='Not enough money';s.money-=c;f()};
 P.slice(0,s.open).forEach((p,i)=>add(`Order 6 ${p[0]}: Rs ${p[1]*6} (stored ${s.store[i]})`,()=>pay(p[1]*6,()=>s.store[i]+=6)));
 if(s.open<6)add(`New shelf: ${P[s.open][0]} (Rs 3000)`,()=>pay(3000,()=>s.open++));
 if(!s.cashier)add('Hire cashier (Rs 4000)',()=>pay(4000,()=>s.cashier=true));
 if(!s.stocker)add('Hire stocker (Rs 4000)',()=>pay(4000,()=>s.stocker=true));
 add(sure?'Tap again to erase progress':'New game',()=>{if(!sure){sure=true;return}sure=false;Object.assign(s,fresh());for(const b of buyers)despawn(b.g);buyers.length=0;for(const p of[cashier,stocker])if(p)despawn(p);cashier=stocker=null;note='New game started'});
 add('Close',()=>{sure=false;setTimeout(()=>menu.style.display='none')});
 menu.style.display='grid';
}
mb.onclick=()=>{sure=false;openMenu()};
let jx=0,jy=0,jid=null,lid=null,lx=0,yaw=0,keys={};
const stick=e=>{const r=joy.getBoundingClientRect(),x=(e.clientX-r.x-52)/40,y=(e.clientY-r.y-52)/40,l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;knob.style.transform=`translate(${jx*30}px,${jy*30}px)`};
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);stick(e)};joy.onpointermove=e=>{if(e.pointerId===jid)stick(e)};joy.onpointerup=joy.onpointercancel=()=>{jid=null;jx=jy=0;knob.style.transform=''};
const el=R.domElement;el.onpointerdown=e=>{lid=e.pointerId;lx=e.clientX;el.setPointerCapture(lid)};el.onpointermove=e=>{if(e.pointerId===lid){yaw-=(e.clientX-lx)*.006;lx=e.clientX}};el.onpointerup=el.onpointercancel=()=>lid=null;
onkeydown=e=>{keys[e.key]=1;if(e.key=='e')act.onpointerdown();if(e.key==' ')jump()};onkeyup=e=>keys[e.key]=0;
const clock=new T.Clock();
(function loop(){
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(!s)return;
 if(menu.style.display!='grid'){update(dt);
  const f=-jy+(keys.w?1:0)-(keys.s?1:0),r=jx+(keys.d?1:0)-(keys.a?1:0),o=me.position;
  if(f||r){until=0;const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*(running?9:5)*dt,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*(running?9:5)*dt;
   const free=(x,z)=>!(x>-14&&x<-12.2&&z<-2.2&&z>-9.8)&&!(x>3.2&&x<7.4&&z>8.2&&z<9.8)&&Math.abs(x)<90&&Math.abs(z)<90&&!inWall(x,z)&&!solids.some((a,i)=>(i==0||i<=s.open+1||i==solids.length-1||i==1)&&Math.abs(x-a[0])<a[2]&&Math.abs(z-a[1])<a[3]);
   const stuck=!free(o.x,o.z);if(stuck||free(o.x+dx,o.z))o.x+=dx;if(stuck||free(o.x,o.z+dz))o.z+=dz;me.rotation.y=Math.atan2(dx,dz);swing(me)}}
 const o=me.position;me.visible=view!=2;const far=view==1?13:7;
 if(view==2){C.position.set(o.x,o.y+1.9,o.z);C.lookAt(o.x-Math.sin(yaw),o.y+1.85,o.z-Math.cos(yaw))}else{let d=far;const hit=()=>wallSolids.some(a=>a[2]>2.5&&a[3]>2.5&&Math.abs(o.x+Math.sin(yaw)*d-a[0])<a[2]+.5&&Math.abs(o.z+Math.cos(yaw)*d-a[1])<a[3]+.5);
  while(d>1&&hit())d-=.5;C.position.set(o.x+Math.sin(yaw)*d,view==1?11:6.5,o.z+Math.cos(yaw)*d);C.lookAt(o.x,1.2,o.z)}
 scenery(dt);if(menu.style.display!='grid')world(dt);
 const c=current();act.textContent=c?c[0]:'—';act.style.opacity=c?1:.4;
 hud.innerHTML=`Rs ${s.money} | Items sold ${s.sold}<br>${note}`;
 R.render(S,C);
})();
onresize=()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)};
