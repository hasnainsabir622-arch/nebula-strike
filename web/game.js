(()=>{
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const W=960,H=600,ui={score:document.getElementById("score"),best:document.getElementById("best"),lives:document.getElementById("lives"),overlay:document.getElementById("overlay"),title:document.getElementById("overlay-title"),kicker:document.getElementById("overlay-kicker"),copy:document.getElementById("overlay-copy"),start:document.getElementById("start"),pause:document.getElementById("pause-chip"),sound:document.getElementById("sound")};
const asset=(name)=>{const im=new Image();im.src="assets/images/"+name;return im};
const art={player:asset("player.png"),enemy:asset("enemy.png"),boss:asset("boss.png"),bullet:asset("bullet.png"),bg:asset("background.png")};
const audio={shoot:new Audio("assets/audio/shoot.wav"),boom:new Audio("assets/audio/explosion.wav"),loop:new Audio("assets/audio/loop.wav")};audio.loop.loop=true;audio.loop.volume=.22;audio.shoot.volume=.22;audio.boom.volume=.32;
let soundOn=true,state="ready",score=0,best=Number(localStorage.getItem("nebulaBest")||0),lives=3,wave=1,last=0,spawn=0,fire=0,bossAt=0,boss=null,player,shots=[],foes=[],enemyShots=[],particles=[],stars=[];
ui.best.textContent=String(best).padStart(6,"0");
for(let i=0;i<150;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*1.8,r:.5+Math.random()*1.5});
const reset=()=>{score=0;lives=3;wave=1;spawn=0;fire=0;bossAt=0;boss=null;shots=[];foes=[];enemyShots=[];particles=[];player={x:W/2,y:H-82,w:52,h:58,inv:0};updateUI()};
function updateUI(){ui.score.textContent=String(score).padStart(6,"0");ui.best.textContent=String(best).padStart(6,"0");ui.lives.textContent="♥ ".repeat(lives).trim()||"—"}
function play(a){if(!soundOn)return;try{a.currentTime=0;a.play().catch(()=>{})}catch{}}
function setOverlay(mode){state=mode;ui.overlay.classList.toggle("hidden",mode==="playing"||mode==="paused");ui.pause.classList.toggle("show",mode==="paused");if(mode==="ready"){ui.kicker.textContent="PILOT, WE NEED YOU";ui.title.innerHTML="READY FOR<br><span>TAKEOFF?</span>";ui.copy.textContent="Survive the waves. Take down enemy ships. Protect the sector.";ui.start.textContent="LAUNCH MISSION ↗"}else if(mode==="over"){ui.kicker.textContent="MISSION REPORT";ui.title.innerHTML="SECTOR<br><span>FALLEN.</span>";ui.copy.textContent="Final score: "+score+" · Best: "+best+". Ready for another run?";ui.start.textContent="RETRY MISSION ↗"}}
function start(){reset();setOverlay("playing");if(soundOn)play(audio.loop)}
function togglePause(){if(state==="playing"){state="paused";ui.pause.classList.add("show");audio.loop.pause()}else if(state==="paused"){state="playing";ui.pause.classList.remove("show");if(soundOn)audio.loop.play().catch(()=>{})}}
ui.start.addEventListener("click",start);
ui.sound.addEventListener("click",()=>{soundOn=!soundOn;ui.sound.textContent=soundOn?"♫ SOUND ON":"♫ SOUND OFF";if(!soundOn)audio.loop.pause();else if(state==="playing")audio.loop.play().catch(()=>{})});
const keys={};addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true;if(e.key==="Enter"&&(state==="ready"||state==="over"))start();if(e.key.toLowerCase()==="p")togglePause()});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let pointer=null;canvas.addEventListener("pointerdown",e=>{pointer=pos(e);canvas.setPointerCapture(e.pointerId);if(state==="ready"||state==="over")start()});canvas.addEventListener("pointermove",e=>{if(pointer&&player){const p=pos(e);pointer=p;player.x=p.x;player.y=p.y}});canvas.addEventListener("pointerup",()=>pointer=null);canvas.addEventListener("pointercancel",()=>pointer=null);
function pos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function image(im,x,y,w,h, fallback){if(im.complete&&im.naturalWidth)ctx.drawImage(im,x-w/2,y-h/2,w,h);else{ctx.fillStyle=fallback;ctx.beginPath();ctx.moveTo(x,y-h/2);ctx.lineTo(x+w/2,y+h/2);ctx.lineTo(x,y+h/3);ctx.lineTo(x-w/2,y+h/2);ctx.closePath();ctx.fill()}}
function burst(x,y,color="#75eaff",n=18){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:25+Math.random()*25,max:50,color,r:1+Math.random()*3})}}
function shoot(){shots.push({x:player.x-13,y:player.y-22,v:10},{x:player.x+13,y:player.y-22,v:10});play(audio.shoot)}
function hitPlayer(){if(player.inv>0)return;lives--;player.inv=100;burst(player.x,player.y,"#ff729e",24);play(audio.boom);updateUI();if(lives<=0){if(score>best){best=score;localStorage.setItem("nebulaBest",best)}updateUI();audio.loop.pause();setOverlay("over")}}
function spawnEnemy(){const big=wave>=3&&Math.random()<.16;foes.push({x:45+Math.random()*(W-90),y:-55,w:big?64:43,h:big?58:42,hp:big?3:1,max:big?3:1,v:1.2+Math.random()*.8+wave*.16,phase:Math.random()*6.28,fire:80+Math.random()*100,big})}
function spawnBoss(){boss={x:W/2,y:-100,w:150,h:110,hp:35+wave*8,max:35+wave*8,dir:1,fire:60};bossAt=0}
function update(dt){if(state!=="playing")return;const d=Math.min(dt/16.67,2);if(player.inv>0)player.inv-=d;
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
if(!pointer){player.x+=dx*6*d;player.y+=dy*5*d}player.x=Math.max(30,Math.min(W-30,player.x));player.y=Math.max(42,Math.min(H-36,player.y));
fire-=d;if((keys[" "]||pointer)&&fire<=0){shoot();fire=12}
spawn-=d;if(spawn<=0&&foes.length<9&&!boss){spawnEnemy();spawn=Math.max(22,68-wave*3)}
if(score>=bossAt+500&&!boss){spawnBoss();bossAt=score}
if(boss){boss.y=Math.min(110,boss.y+1.3*d);boss.x+=boss.dir*2.4*d;if(boss.x>W-100||boss.x<100)boss.dir*=-1;boss.fire-=d;if(boss.fire<=0){for(let k=-1;k<=1;k++)enemyShots.push({x:boss.x+k*28,y:boss.y+45,vx:k*1.3,vy:4.3});boss.fire=52}}
for(const f of foes){f.y+=f.v*d;f.x+=Math.sin((performance.now()/400)+f.phase)*.9*d;f.fire-=d;if(f.fire<=0){enemyShots.push({x:f.x,y:f.y+15,vx:(player.x-f.x)*.002,vy:3.4+wave*.12});f.fire=130+Math.random()*70}if(f.y>H+40)f.dead=true;if(Math.hypot(f.x-player.x,f.y-player.y)<32) {f.dead=true;hitPlayer()}}
for(const b of shots){b.y-=b.v*d;if(b.y<0)b.dead=true;for(const f of foes){if(!f.dead&&!b.dead&&Math.abs(b.x-f.x)<f.w*.48&&Math.abs(b.y-f.y)<f.h*.48){b.dead=true;f.hp--;if(f.hp<=0){f.dead=true;score+=f.big?35:10;burst(f.x,f.y,f.big?"#b08aff":"#ff8dba",f.big?24:13);play(audio.boom);updateUI()}}}if(boss&&!b.dead&&Math.abs(b.x-boss.x)<boss.w*.48&&Math.abs(b.y-boss.y)<boss.h*.48){b.dead=true;boss.hp--;if(boss.hp<=0){score+=250;burst(boss.x,boss.y,"#c19aff",65);boss=null;wave++;updateUI()}}}
for(const b of enemyShots){b.x+=b.vx*d;b.y+=b.vy*d;if(b.y>H+20||b.x<0||b.x>W)b.dead=true;if(!b.dead&&Math.hypot(b.x-player.x,b.y-player.y)<25){b.dead=true;hitPlayer()}}
for(const p of particles){p.x+=p.vx*d;p.y+=p.vy*d;p.vx*=.98;p.vy*=.98;p.life-=d}
foes=foes.filter(x=>!x.dead);shots=shots.filter(x=>!x.dead);enemyShots=enemyShots.filter(x=>!x.dead);particles=particles.filter(x=>x.life>0);
for(const s of stars){s.y+=s.z*d*1.8;if(s.y>H){s.y=0;s.x=Math.random()*W}}
}
function draw(){ctx.clearRect(0,0,W,H);if(art.bg.complete&&art.bg.naturalWidth){ctx.globalAlpha=.34;ctx.drawImage(art.bg,0,0,W,H);ctx.globalAlpha=1}else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0a1432");g.addColorStop(1,"#030612");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
for(const s of stars){ctx.globalAlpha=.3+s.z*.35;ctx.fillStyle="#b7eaff";ctx.fillRect(s.x,s.y,s.r,s.r*2.4)}ctx.globalAlpha=1;
ctx.save();ctx.strokeStyle="#6cdfff18";ctx.lineWidth=1;for(let x=0;x<W;x+=80){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}ctx.restore();
for(const b of shots){ctx.fillStyle="#70edff";ctx.shadowBlur=14;ctx.shadowColor="#5deaff";ctx.fillRect(b.x-2,b.y-12,4,19)}ctx.shadowBlur=0;
for(const b of enemyShots){ctx.fillStyle="#ff6eaa";ctx.shadowBlur=12;ctx.shadowColor="#ff559d";ctx.beginPath();ctx.arc(b.x,b.y,5,0,Math.PI*2);ctx.fill()}ctx.shadowBlur=0;
for(const f of foes)image(art.enemy,f.x,f.y,f.w,f.h,"#ff639e");
if(boss){image(art.boss,boss.x,boss.y,boss.w,boss.h,"#a66dff");ctx.fillStyle="#27304c";ctx.fillRect(boss.x-65,boss.y-72,130,6);ctx.fillStyle="#ff6fba";ctx.fillRect(boss.x-65,boss.y-72,130*(boss.hp/boss.max),6)}
for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
if(player&&state!=="over"){if(player.inv<=0||Math.floor(player.inv/6)%2===0){image(art.player,player.x,player.y,player.w,player.h,"#65eaff");ctx.fillStyle="#72eaff";ctx.shadowBlur=18;ctx.shadowColor="#72eaff";ctx.fillRect(player.x-2,player.y+25,4,12);ctx.shadowBlur=0}}
ctx.fillStyle="#b9d5ff99";ctx.font="12px monospace";ctx.fillText("WAVE "+wave,18,27);if(boss){ctx.fillStyle="#ff85c5";ctx.fillText("HOSTILE FLAGSHIP",W-190,27)}
}
function loop(t){const dt=t-last||16.67;last=t;update(dt);draw();requestAnimationFrame(loop)}
reset();setOverlay("ready");requestAnimationFrame(loop);
})();