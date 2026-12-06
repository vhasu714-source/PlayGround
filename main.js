const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
let W=0,H=0,t=0,world=0,playing=true,dir=0;const keys={};
const wishes=[420,780,1180,1580,2040].map((x,i)=>({x,got:false,i,type:i%2?'shell':'flower'}));
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)}addEventListener('resize',resize);resize();
function lerp(a,b,q){return a+(b-a)*q}
function project(x,z){const horizon=H*.40, focal=Math.min(W,H)*.82;const rel=x-world;const depth=z+4.2;return {x:W*.50+rel/depth*focal,y:horizon+2.9/depth*focal,scale:1/depth}}
function poly(points,color){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
function ellipse(x,y,r1,r2,color,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,r1,r2,0,0,Math.PI*2);ctx.fill();ctx.restore()}
function cloud(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='rgba(255,255,255,.82)';for(let i=-2;i<=2;i++)ctx.beginPath(),ctx.arc(i*24,Math.sin(i)*5,18-Math.abs(i)*2,0,7),ctx.fill();ctx.restore()}
function flower(x,y,s,color='#f2c5a4'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#6e8065';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,-5);ctx.stroke();for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ctx.fillStyle=i%2?'#fff5d8':color;ctx.beginPath();ctx.arc(Math.cos(a)*5,Math.sin(a)*5-5,4.2,0,7);ctx.fill()}ctx.fillStyle='#d5a45f';ctx.beginPath();ctx.arc(0,-5,2.7,0,7);ctx.fill();ctx.restore()}
function shell(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#d9bba1';ctx.beginPath();ctx.moveTo(0,-12);ctx.quadraticCurveTo(18,-10,14,8);ctx.quadraticCurveTo(0,17,-14,8);ctx.quadraticCurveTo(-17,-11,0,-12);ctx.fill();ctx.strokeStyle='#b99478';ctx.lineWidth=1;for(let i=-2;i<3;i++){ctx.beginPath();ctx.moveTo(0,-9);ctx.quadraticCurveTo(i*5,2,i*3,11);ctx.stroke()}ctx.restore()}
function tree(x,z,s=1){const p=project(x,z);if(p.x<-100||p.x>W+100)return;ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.scale*150*s,p.scale*150*s);ctx.fillStyle='#7b7358';ctx.fillRect(-4,-35,8,35);ctx.fillStyle='#879b72';for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(Math.cos(i*2.1)*13,-45+Math.sin(i)*8,15,0,7);ctx.fill()}ctx.restore()}
function drawPlayer(){const x=W*.5,y=H*.69;ctx.save();ctx.translate(x,y);const step=Math.sin(t*7)*5*dir;ellipse(0,58,27,8,'rgba(72,105,86,.18)');ctx.strokeStyle='#65755e';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-8,30);ctx.lineTo(-12-step,58);ctx.moveTo(8,30);ctx.lineTo(12+step,58);ctx.stroke();ctx.fillStyle='#839b77';ctx.beginPath();ctx.moveTo(-18,5);ctx.quadraticCurveTo(0,-7,18,5);ctx.lineTo(14,38);ctx.quadraticCurveTo(0,46,-14,38);ctx.closePath();ctx.fill();ctx.fillStyle='#d39e75';ctx.beginPath();ctx.arc(0,-15,14,0,7);ctx.fill();ctx.fillStyle='#5d5147';ctx.beginPath();ctx.arc(-1,-21,15,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#d5c498';ctx.fillRect(-12,-2,24,7);ctx.restore()}
function draw(){t+=.016;ctx.clearRect(0,0,W,H);
const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#a9d8e7');sky.addColorStop(.55,'#edf2df');sky.addColorStop(1,'#e4d3a5');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);cloud(W*.18-world*.012,H*.15,1);cloud(W*.68-world*.008,H*.12,.75);cloud(W*.85-world*.015,H*.22,.55);
// distant islands and sea
poly([[0,H*.58],[0,H*.46],[W*.18,H*.37],[W*.36,H*.48],[W*.54,H*.36],[W*.72,H*.49],[W,H*.38],[W,H*.58]],'#9eae9a');ctx.fillStyle='#83b3b7';ctx.fillRect(0,H*.58,W,H*.12);for(let i=-4;i<20;i++){let x=i*90-world*.05%90;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.moveTo(x,H*.63+Math.sin(i+t)*3);ctx.lineTo(x+38,H*.63+Math.sin(i+t)*3);ctx.stroke()}
// ground planes
poly([[0,H*.58],[W,H*.58],[W,H],[0,H]],'#b7c59a');poly([[W*.24,H*.58],[W*.76,H*.58],[W*.66,H],[W*.34,H]],'#d7ca9a');
// perspective road edge highlights
ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=2;for(let z=0;z<20;z++){let p1=project(-2,z*.7),p2=project(-1.7,z*.7);ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke()}
// trees, flowers and wishes sorted by depth
const objects=[];for(let i=-18;i<35;i++){objects.push({kind:'tree',x:i*240+(i%3)*35,z:1+(i%5)*1.1,s:.7+(i%4)*.12})}for(let i=-25;i<45;i++){if(i%3===0)objects.push({kind:'flower',x:i*130-world*.02,z:3+(i%4)*.8})}wishes.forEach(o=>{if(!o.got)objects.push({kind:o.type,x:o.x,z:5.2,s:1})});objects.sort((a,b)=>b.z-a.z);
objects.forEach(o=>{if(o.kind==='tree'){tree(o.x,o.z,o.s)}else if(o.kind==='flower'){let p=project(o.x,o.z);if(p.x>-30&&p.x<W+30)flower(p.x,p.y,p.scale*180)}else{let p=project(o.x,o.z);if(p.x>-30&&p.x<W+30)(o.kind==='shell'?shell(p.x,p.y,p.scale*180):flower(p.x,p.y,p.scale*150))}});
// foreground grasses
ctx.fillStyle='rgba(91,125,89,.28)';for(let i=-8;i<18;i++){let x=i*100-(world*.3%100);ellipse(x,H*.89,38,13,'rgba(91,125,89,.28)',.9)}
drawPlayer();
dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);world+=dir*4.2;world=Math.max(0,Math.min(2100,world));
for(const o of wishes){if(!o.got&&Math.abs(world-o.x)<55){o.got=true;let n=wishes.filter(v=>v.got).length;document.querySelectorAll('.dot')[n-1]?.classList.add('on');show(n===5?'모든 소원이 바람에 실렸습니다.':'소원이 바람에 실릴 준비가 되었어요.')}}
if(wishes.every(o=>o.got)&&playing){playing=false;setTimeout(()=>document.querySelector('#ui').classList.add('end'),700)}requestAnimationFrame(draw)}
let msgTimer;function show(s){let m=document.querySelector('#msg');m.textContent=s;m.classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>m.classList.remove('show'),2200)}
addEventListener('keydown',e=>{keys[e.code]=true});addEventListener('keyup',e=>{keys[e.code]=false});document.querySelectorAll('[data-key]').forEach(b=>{const c=b.dataset.key;const on=e=>{e.prevent.prevent;keys[c]=true};const off=e=>{e.preventDefault();keys[c]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off)});
document.querySelector('#sing').addEventListener('pointerdown',()=>show('바람이 살랑, 고요한 노래를 가져갑니다.'));document.querySelector('#again').onclick=()=>location.reload();show('바닷길을 따라 소원을 찾아 떠나요');draw();