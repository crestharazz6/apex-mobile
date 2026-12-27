const scenes=[
 {t:"JHIM <span>JHIM</span>",s:"✨ Ekdev x Neha ✨",a:"type",d:3000},
 {t:"Tu jo<br><span>gungunaaye</span>",s:"🎵 Dil ki ye sadaaye",a:"slideL",d:3500},
 {t:"JHIM JHIMAUNE<br><span>AANKHA LE...</span>",s:"💖 Chorus Hook 💖",a:"shake",d:4000},
 {t:"Barsha ma<br><span>bhijdaai...</span>",s:"🌧️ Soft Love 🌸",a:"slideR",d:3500},
 {t:"Timi ra <span>Ma</span>",s:"💙 Pink + Blue = Purple 💜",a:"pop",d:3500},
 {t:"JHIM JHIM ❤️",s:"Ekdev x Neha",a:"type",d:4000},
];
let i=0,timer=null,playing=false;
const txt=document.getElementById('sceneText'),
sub=document.getElementById('subText'),
bar=document.getElementById('bar'),
song=document.getElementById('song');

function show(){
  if(i>=scenes.length){playing=false;sub.textContent="▶ Restart thicha feri hernu";return;}
  const sc=scenes[i];
  txt.className="text "+sc.a;txt.innerHTML=sc.t;sub.textContent=sc.s;
  spawnHearts();i++;
  timer=setTimeout(show,sc.d);
}
function playAnim(){
  if(playing)return;playing=true;
  song.play().catch(()=>{sub.textContent="⚠️ jhimjhim.mp3 file folder ma chhaina";});
  if(i>=scenes.length){i=0;song.currentTime=0;}
  show();
}
function pauseAnim(){
  playing=false;clearTimeout(timer);song.pause();
  sub.textContent="⏸ Paused";
}
function restartAnim(){
  clearTimeout(timer);i=0;playing=true;
  song.currentTime=0;song.play();show();
}
song.ontimeupdate=()=>{
  if(song.duration)bar.style.width=(song.currentTime/song.duration*100)+"%";
};
song.onended=()=>{playing=false;sub.textContent="▶ Restart thicha feri sunnu";};

function spawnHearts(){
  for(let k=0;k<8;k++){
    const h=document.createElement('div');h.className='heart';
    h.textContent=['💖','✨','🌸','💗'][k%4];
    h.style.left=Math.random()*100+'vw';
    h.style.fontSize=(16+Math.random()*22)+'px';
    h.style.animationDuration=(3+Math.random()*2)+'s';
    document.body.appendChild(h);setTimeout(()=>h.remove(),5000);
  }
}
const c=document.getElementById('rain'),x=c.getContext('2d');let drops=[];
function resize(){c.width=innerWidth;c.height=innerHeight;}
resize();addEventListener('resize',resize);
for(let k=0;k<120;k++)drops.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,l:10+Math.random()*18,s:8+Math.random()*10});
(function rain(){
  x.clearRect(0,0,c.width,c.height);
  x.strokeStyle='rgba(170,220,255,.55)';x.lineWidth=1.4;x.beginPath();
  drops.forEach(d=>{x.moveTo(d.x,d.y);x.lineTo(d.x-2,d.y+d.l);d.y+=d.s;
    if(d.y>c.height){d.y=-20;d.x=Math.random()*c.width;}});
  x.stroke();requestAnimationFrame(rain);
})();
txt.innerHTML="JHIM <span>JHIM</span>";
sub.textContent="▶ Play thicha, geet sangai bajcha";