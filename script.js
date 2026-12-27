const scenes=[
 {t:"JHIM <span>JHIM</span>",s:"Ekdev x Neha",d:3500},
 {t:"Tu jo<br><span>gungunaaye</span>",s:"Dil ki ye sadaaye",d:3500},
 {t:"JHIM JHIMAUNE<br><span>AANKHA LE</span>",s:"",d:3500},
 {t:"Barsha ma<br><span>bhijdaai</span>",s:"",d:3500},
 {t:"Timi ra <span>Ma</span>",s:"",d:3500},
 {t:"JHIM <span>JHIM</span>",s:"Ekdev x Neha",d:3500},
];
let i=0,timer=null,playing=false;
const txt=document.getElementById('sceneText'),
sub=document.getElementById('subText'),
bar=document.getElementById('bar'),
song=document.getElementById('song');

function show(){
  if(i>=scenes.length){playing=false;sub.textContent="Restart thicha";return;}
  const sc=scenes[i];
  txt.innerHTML=sc.t;
  sub.textContent=sc.s;
  txt.classList.remove('anim');
  void txt.offsetWidth;
  txt.classList.add('anim');
  i++;
  timer=setTimeout(show,sc.d);
}
function playAnim(){
  if(playing)return;playing=true;
  song.play().catch(()=>{sub.textContent="jhimjhim.mp3 file chhaina";});
  if(i>=scenes.length){i=0;song.currentTime=0;}
  show();
}
function pauseAnim(){
  playing=false;clearTimeout(timer);song.pause();
}
function restartAnim(){
  clearTimeout(timer);i=0;playing=true;
  song.currentTime=0;song.play();show();
}
song.ontimeupdate=()=>{
  if(song.duration)bar.style.width=(song.currentTime/song.duration*100)+"%";
};
song.onended=()=>{playing=false;};

txt.innerHTML="JHIM <span>JHIM</span>";
sub.textContent="Play thicha";