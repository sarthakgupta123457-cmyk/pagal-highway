const $=id=>document.getElementById(id),c=$('road'),g=c.getContext('2d');
const LANES=[75,145,215,285],CARS=['#1d6fd8','#e8b417','#d7dde5','#1f9d55','#7c3aed','#2b2f36'],WEIRD=['🐄','🛸','🦆','🐘','🛁'],POWER=['🍔','🚀','🌀'];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state='ready',lane,x,items,bits,score,speed,scroll,gap,safe,last,best=0,lives,air,giant,fly,ulta,hurt,shake,combo,pop,popT,muted=false,audio,time=0;
try{best=+localStorage.getItem('pagalBest')||0}catch(e){}
$('best').textContent=best;
function beep(f,to,d,type){if(muted||!audio)return;const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.type=type||'square';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
 v.gain.setValueAtTime(.08,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+d)}
function reset(){lane=1;x=LANES[1];items=[];bits=[];score=0;speed=250;scroll=0;gap=0;safe=1;lives=3;air=giant=fly=ulta=hurt=shake=combo=popT=0;pop=''}
function start(){try{audio=audio||new AudioContext();audio.resume()}catch(e){}
 if(state!=='paused'){reset();step=0}state='play';$('screen').hidden=true}
function show(t,m,b){$('title').textContent=t;$('msg').textContent=m;$('go').textContent=b;$('screen').hidden=false}
function pause(){if(state==='play'){state='paused';show('Paused','Saans lo, phir bhaago.','Resume')}}
function over(){state='over';const n=Math.floor(score),record=n>best;
 if(record){best=n;try{localStorage.setItem('pagalBest',best)}catch(e){}}
 $('best').textContent=best;show('Game Over!',(record?'Naya record! ':'')+'Aapka score: '+n,'Phir se khelo')}
function say(t){pop=t;popT=1.1}
function move(d){if(state!=='play')return;if(ulta>0)d=-d;lane=Math.max(0,Math.min(3,lane+d))}
function jump(){if(state==='play'&&air<=0&&fly<=0){air=.7;voice('ui')}}
// cartoon aawaaz: do filter se muh jaisi awaaz (uiii / aauch)
function voice(word){if(muted||!audio)return;const t=audio.currentTime,ui=word==='ui',d=ui?.55:.42;
 const o=audio.createOscillator(),v=audio.createGain();o.type='sawtooth';
 o.frequency.setValueAtTime(ui?330:520,t);o.frequency.exponentialRampToValueAtTime(ui?700:230,t+d);
 v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.6,t+.04);v.gain.setValueAtTime(.6,t+d*.7);v.gain.exponentialRampToValueAtTime(.001,t+d);
 for(const[a,b]of ui?[[350,300],[800,2400]]:[[850,370],[1300,850]]){const f=audio.createBiquadFilter();f.type='bandpass';f.Q.value=6;
  f.frequency.setValueAtTime(a,t);f.frequency.setValueAtTime(a,t+d*.35);f.frequency.exponentialRampToValueAtTime(b,t+d*.7);o.connect(f).connect(v)}
 v.connect(audio.destination);o.start(t);o.stop(t+d);
 if(!ui&&hiss){const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g2=audio.createGain();n.buffer=hiss;f.type='bandpass';f.frequency.value=3000;
  g2.gain.setValueAtTime(.25,t+d);g2.gain.exponentialRampToValueAtTime(.001,t+d+.14);n.connect(f).connect(g2).connect(audio.destination);n.start(t+d);n.stop(t+d+.15)}}
function boom(px,py){for(let i=0;i<24;i++)bits.push({x:px,y:py,vx:Math.random()*400-200,vy:Math.random()*400-250,t:.8,h:Math.random()*360})}
function spawn(){
 safe=Math.max(0,Math.min(3,safe+Math.floor(Math.random()*3)-1));
 const pick=a=>a[Math.random()*a.length|0];
 const free=[0,1,2,3].filter(i=>i!==safe).sort(()=>Math.random()-.5);
 free.slice(0,Math.random()<.4?2:1).forEach(i=>{const weird=Math.random()<.4;
  items.push({x:LANES[i],y:-60,icon:weird?pick(WEIRD):'',paint:weird?'':pick(CARS),kind:weird?'':pick(['car','tractor','bike','truck','jcb']),vx:0,spin:0,drift:Math.random()*6})});
 if(Math.random()<.18)items.push({x:LANES[safe],y:-60,icon:pick(POWER),power:true,vx:0,spin:0,drift:0})}
function update(dt){
 time+=dt;speed=Math.min(600,speed+8*dt);const v=speed*(fly>0?1.5:1);
 score+=v*dt/20;scroll=(scroll+v*dt)%60;x+=(LANES[lane]-x)*Math.min(1,dt*16);
 air-=dt;giant-=dt;fly-=dt;ulta-=dt;hurt-=dt;popT-=dt;shake=Math.max(0,shake-dt*30);
 gap-=v*dt;if(gap<=0){spawn();gap=230}
 const up=air>0||fly>0;
 for(const o of items){
  o.y+=v*dt*(o.kind==='bike'?1.25:o.kind?1.15:1);
  if(o.hit){o.x+=o.vx*dt;o.y-=(v+350)*dt;o.spin+=14*dt;continue}
  const near=Math.abs(o.x-x)<(giant>0?65:38),ext=o.kind==='truck'?20:o.kind==='jcb'?10:0,touch=near&&o.y>415-ext&&o.y<(giant>0?530:500)+ext;
  if(o.power){if(touch){o.gone=true;beep(500,1500,.35,'triangle');
    if(o.icon==='🍔'){giant=6;say('GIANT MODE! Kuchal do!')}
    else if(o.icon==='🚀'){fly=5;say('UDAAN! 🚀')}
    else{ulta=5;score+=300;say('SAB ULTA! +300')}}}
  else if(touch){
   if(giant>0){o.hit=true;o.vx=o.x<x?-300:300;score+=100;combo++;say('DHISHOOM! +100');boom(o.x,o.y);shake=10;beep(200,40,.3,'sawtooth')}
   else if(!up&&hurt<=0){o.hit=true;o.vx=Math.random()<.5?-250:250;lives--;combo=0;hurt=1.5;shake=16;boom(x,450);beep(150,30,.5,'sawtooth');voice('ouch');say('AAUCH!');if(lives<=0)over()}}
  if(!o.passed&&o.y>505&&!o.power){o.passed=true;
   if(Math.abs(o.x-x)<80){combo++;const p=25*combo;score+=p;say((up&&near?'Kya chhalaang! +':'Baal-baal bache! +')+p);beep(700,900,.08)}}}
 items=items.filter(o=>!o.gone&&o.y<600&&o.y>-120);
 for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=500*dt;b.t-=dt}
 bits=bits.filter(b=>b.t>0)}
function icon(ch,px,py,size,rot){g.save();g.translate(px,py);g.rotate(rot||0);g.font=size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(ch,0,0);g.restore()}
const noise=document.createElement('canvas');noise.width=noise.height=60;
{const n=noise.getContext('2d');n.fillStyle='#3a3d43';n.fillRect(0,0,60,60);
 for(let i=0;i<500;i++){n.fillStyle=Math.random()<.5?'#2f3237':'#484b52';n.fillRect(Math.random()*59,Math.random()*59,1,1)}}
const asphalt=g.createPattern(noise,'repeat');
function box(px,py,w,h,r,fill){g.fillStyle=fill;g.beginPath();g.roundRect?g.roundRect(px,py,w,h,r):g.rect(px,py,w,h);g.fill()}
function car(paint){
 box(-17,-32,44,82,14,'rgba(0,0,0,.35)');
 for(const dx of[-24,16])for(const dy of[-28,14]){box(dx,dy,8,19,3,'#08090c');g.fillStyle='#6b707a';for(let y=(time*60)%6;y<17;y+=6)g.fillRect(dx+1,dy+y,6,2)}
 box(-20,-40,40,80,13,paint);
 const shine=g.createLinearGradient(-20,0,20,0);
 shine.addColorStop(0,'rgba(0,0,0,.5)');shine.addColorStop(.3,'rgba(255,255,255,.35)');shine.addColorStop(.55,'rgba(255,255,255,0)');shine.addColorStop(1,'rgba(0,0,0,.5)');
 box(-20,-40,40,80,13,shine);
 box(-23,-14,5,7,2,paint);box(18,-14,5,7,2,paint);
 const glass=g.createLinearGradient(-15,-18,15,20);glass.addColorStop(0,'#bfe6ff');glass.addColorStop(.4,'#31506b');glass.addColorStop(1,'#0d1724');
 box(-15,-18,30,17,6,glass);box(-14,17,28,11,4,glass);box(-14,0,28,18,3,'rgba(255,255,255,.12)');
 box(-16,-39,9,5,2,'#fff7c2');box(7,-39,9,5,2,'#fff7c2');box(-16,35,9,4,2,'#ff2d2d');box(7,35,9,4,2,'#ff2d2d')}
// upar se dikhne wali gaadiyan; aage ka hissa -y taraf
function smoke(px,py){for(let i=0;i<4;i++){const k=(time*2+i/4)%1;g.fillStyle=`rgba(200,200,205,${.45*(1-k)})`;g.beginPath();g.arc(px+Math.sin(i*2+time*6)*4*k,py+k*30,3+k*7,0,7);g.fill()}}
function vehicle(kind,paint){
 smoke(kind==='tractor'?8:-8,kind==='truck'?62:kind==='tractor'?-10:40);
 if(kind==='car')return car(paint);
 const tyre=(px,py,w,h)=>{box(px,py,w,h,3,'#08090c');g.fillStyle='#3b3e45';g.fillStyle='#6b707a';for(let y=py+1+(time*40)%5;y<py+h-2;y+=5)g.fillRect(px+1,y,w-2,2)};
 if(kind==='bike'){
  box(-4,-24,16,60,8,'rgba(0,0,0,.3)');tyre(-4,-34,8,18);tyre(-5,16,10,20);
  box(-8,-20,16,40,7,paint);box(-17,-17,34,4,2,'#b8bec8');box(-3,-27,6,5,2,'#fff7c2');
  box(-12,-8,24,17,8,'#1f2937');g.fillStyle='#f97316';g.beginPath();g.arc(0,-5,8,0,7);g.fill();box(-6,-12,12,4,2,'#0d1724')}
 else if(kind==='tractor'){
  box(-20,-30,50,78,8,'rgba(0,0,0,.3)');tyre(-23,-34,9,22);tyre(14,-34,9,22);tyre(-30,4,16,40);tyre(14,4,16,40);
  box(-11,-40,22,46,5,'#c62828');for(let y=-34;y<-16;y+=5)box(-7,y,14,2,1,'#5f1111');
  box(5,-14,5,5,2,'#111');box(-15,6,30,32,5,'#8e1c1c');box(-12,10,24,22,4,'#d9dde3');box(-6,-39,12,4,2,'#fff7c2')}
 else if(kind==='truck'){
  box(-18,-52,48,118,6,'rgba(0,0,0,.35)');for(const y of[-48,14,38]){tyre(-26,y,8,18);tyre(18,y,8,18)}
  box(-22,-60,44,34,9,paint);box(-18,-52,36,12,4,'#31506b');box(-18,-59,9,4,2,'#fff7c2');box(9,-59,9,4,2,'#fff7c2');
  box(-23,-23,46,83,4,'#a85a1c');for(let y=-16;y<56;y+=12)box(-20,y,40,4,2,'#d98c3a');
  box(-23,56,46,5,2,'#ffd23f');box(-18,60,9,3,1,'#ff2d2d');box(9,60,9,3,1,'#ff2d2d')}
 else{
  box(-20,-30,52,86,6,'rgba(0,0,0,.35)');tyre(-28,-26,12,24);tyre(16,-26,12,24);tyre(-29,16,13,34);tyre(16,16,13,34);
  box(-18,-30,36,78,6,'#f2b705');box(-14,4,28,28,4,'#31506b');box(-11,8,22,18,3,'#f9d34c');
  g.save();g.translate(0,Math.sin(time*4)*6);box(-5,-50,10,52,3,'#c99400');box(-3,-48,6,20,2,'#555b66');
  box(-24,-64,48,18,4,'#d99f00');for(let x=-22;x<20;x+=10)box(x,-70,5,8,1,'#c9ced6');g.restore();
  for(let x=-15;x<15;x+=8)box(x,40,4,8,1,'#222')}}
function tree(px,py){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(px+6,py+8,17,0,7);g.fill();
 for(const[dx,dy,r,col]of[[0,0,17,'#14532d'],[-4,-4,12,'#1d6b37'],[-6,-7,6,'#2f8f4a']]){g.fillStyle=col;g.beginPath();g.arc(px+dx,py+dy,r,0,7);g.fill()}}
function draw(){
 g.setTransform(2,0,0,2,0,0);
 g.fillStyle='#1f3d25';g.fillRect(0,0,360,540);
 g.save();
 if(!calm){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  if(ulta>0){g.translate(180,270);g.rotate(Math.sin(time*3)*.08);g.translate(-180,-270)}}
 g.save();g.translate(0,scroll);g.fillStyle=asphalt;g.fillRect(40,-120,280,720);g.restore();
 for(let y=scroll-60;y<540;y+=30){g.fillStyle=Math.round((y-scroll)/30)%2?'#e8e8e8':'#c62828';g.fillRect(32,y,9,31);g.fillRect(319,y,9,31)}
 g.fillStyle='#f1f1f1';g.fillRect(45,0,3,540);g.fillRect(312,0,3,540);
 g.fillStyle='#e9e6d8';for(const lx of[110,180,250])for(let y=scroll-60;y<540;y+=60)g.fillRect(lx-2,y,4,30);
 for(let y=scroll*2-120;y<600;y+=120){tree(12,y);tree(348,y+60)}
 for(const o of items){
  const ox=o.x+(o.hit||o.power?0:o.paint?Math.sin(time*(o.kind==='bike'?5:2)+o.drift)*(o.kind==='bike'?9:2):Math.sin(time*5+o.drift)*5);
  if(o.paint){g.save();g.translate(ox,o.y);g.rotate(Math.PI+o.spin);vehicle(o.kind,o.paint);g.restore();continue}
  g.fillStyle=o.power?'rgba(255,233,74,.4)':'rgba(0,0,0,.35)';g.beginPath();
  o.power?g.arc(ox,o.y,28,0,7):g.ellipse(ox+5,o.y+18,22,9,0,0,7);g.fill();
  icon(o.icon,ox,o.y-(o.power||o.hit?0:Math.abs(Math.sin(time*9+o.drift))*5),o.power?34:46,o.spin+(o.power||o.hit?0:Math.sin(time*9+o.drift)*.15))}
 const h=fly>0?1:air>0?Math.sin(air/.7*Math.PI):0,big=giant>0?2:1;
 const cy=465-h*45,s=big*(1+h*.35);
 if(h>0){g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(x,495,22*big,10*big,0,0,7);g.fill()}
 const beam=g.createLinearGradient(0,cy-40*s,0,cy-190);beam.addColorStop(0,'rgba(255,244,180,.35)');beam.addColorStop(1,'rgba(255,244,180,0)');
 g.fillStyle=beam;g.beginPath();g.moveTo(x-12*s,cy-38*s);g.lineTo(x-42,cy-190);g.lineTo(x+42,cy-190);g.lineTo(x+12*s,cy-38*s);g.fill();
 if(hurt<=0||Math.floor(time*12)%2){
  g.save();g.translate(x,cy);g.scale(s,s);
  if(fly>0){g.fillStyle='#fb923c';g.beginPath();g.moveTo(-12,36);g.lineTo(0,60+Math.random()*15);g.lineTo(12,36);g.fill()}
  car('#d81f3c');box(-4,-33,3,13,1,'#fff');box(2,-33,3,13,1,'#fff');g.restore()}
 for(const b of bits){g.fillStyle=`hsl(${b.h} 100% 65%)`;g.fillRect(b.x,b.y,5,5)}
 const dark=g.createRadialGradient(180,350,150,180,270,380);dark.addColorStop(0,'rgba(0,0,0,0)');dark.addColorStop(1,'rgba(0,0,0,.55)');
 g.fillStyle=dark;g.fillRect(0,0,360,540);
 g.restore();
 if(popT>0){g.font='20px "Russo One",Impact,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=5;g.strokeStyle='#10151f';g.strokeText(pop,180,110);g.fillStyle='#ffe94a';g.fillText(pop,180,110)}}
function loop(t){const dt=Math.min(.05,(t-(last||t))/1000);last=t;
 if(state==='play')update(dt);draw();
 $('score').textContent=Math.floor(score);$('lives').textContent='❤'.repeat(Math.max(0,lives))||'0';
 requestAnimationFrame(loop)}
$('go').onclick=start;$('pause').onclick=pause;
$('mute').onclick=()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'Off':'On')};
for(const[id,fn]of[['left',()=>move(-1)],['right',()=>move(1)],['jump',jump]]){
 $(id).addEventListener('pointerdown',e=>{e.preventDefault();fn()});
 $(id).addEventListener('click',e=>{if(e.detail===0)fn()})}
c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),p=(e.clientX-r.left)/r.width;p<.35?move(-1):p>.65?move(1):jump()});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k==='arrowleft'||k==='a'){e.preventDefault();move(-1)}
 else if(k==='arrowright'||k==='d'){e.preventDefault();move(1)}
 else if((k===' '||k==='arrowup'||k==='w')&&state==='play'){e.preventDefault();jump()}
 else if(k==='p'||k==='escape')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
// apni banayi hui racing dhun: kick, snare, hi-hat, bass aur melody
let step=0,next=0,bus,hiss;
const hz=n=>440*2**((n-69)/12);
const ROOTS=[45,41,48,43],TUNE=[
 [69,0,72,0,76,0,72,74,0,76,0,74,72,0,69,0],
 [65,0,69,0,72,0,69,72,0,77,0,76,72,0,69,0],
 [72,0,76,0,79,0,76,74,0,72,0,74,76,0,79,0],
 [71,0,74,0,79,0,74,71,0,74,76,0,74,0,71,0]];
function tone(f,t,d,type,vol,to){const o=audio.createOscillator(),v=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
 v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(bus);o.start(t);o.stop(t+d)}
function drum(t,d,vol,cut){const n=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
 n.buffer=hiss;f.type='highpass';f.frequency.value=cut;
 v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f).connect(v).connect(bus);n.start(t);n.stop(t+d)}
setInterval(()=>{
 if(!audio)return;
 if(!bus){bus=audio.createGain();bus.connect(audio.destination);
  hiss=audio.createBuffer(1,audio.sampleRate/2,audio.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const on=state==='play'&&!muted;bus.gain.value=on?1:0;
 if(!on){next=0;return}
 if(next<audio.currentTime)next=audio.currentTime+.05;
 while(next<audio.currentTime+.15){
  const i=step%16,bar=(step>>4)%4,len=60/(giant>0||fly>0?156:132)/4;
  if(i%4===0)tone(140,next,.16,'sine',.22,45);
  if(i%8===4)drum(next,.14,.09,1500);
  if(i%2===0)drum(next,.04,.035,7000);
  if(i%2===0)tone(hz(ROOTS[bar]+(i%4?12:0)),next,len*1.7,'sawtooth',.035);
  if(TUNE[bar][i])tone(hz(TUNE[bar][i]),next,len*1.8,'square',.028);
  step++;next+=len}
},25);
reset();requestAnimationFrame(loop);
