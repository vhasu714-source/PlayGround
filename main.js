const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
let W,H,dpr,worldX=0,t=0,playing=true;const keys={};
const player={x:170,y:0,vx:0,scale:1};
const wishes=[.14,.31,.48,.68,.86].map((p,i)=>({p,x:0,y:0,got:false,seed:i*1.7,type:i%2?'shell':'flower'}));
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const groundY=()=>H*.72;
function worldAt(sx){return worldX+(sx-W/2)}
function sx(x){return x-worldX+W/2}
function lerp(a,b,q){return a+(b-a)*q}
function hill(y,base){ctx.beginPath();ctx.moveTo(-20,H);for(let x=-20;x<=W+20;x+=18){let wx=x+worldX*.18;ctx.lineTo(x,base+Math.sin(wx*.004+q)*18+Math.sin(wx*.009)*7)}ctx.lineTo(W+20,H);ctx.closePath();ctx.fillStyle=y;ctx.fill()}
let q=.2;
function cloud(x,y,r,a=.7){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff';for(let i=-2;i<3;i++){ctx.beginPath();ctx.arc(x+i*r*.7,y+Math.sin(i)*r*.12,r*(.8-Math.abs(i)*.08),0,Math.PI*2);ctx.fill()}ctx.restore()}
function flower(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.strokeStyle='#6f8668';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,10);ctx.quadraticCurveTo(-3,0,0,-7);ctx.stroke();for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ctx.fillStyle=i%2?'#f6d5b0':'#fff0c8';ctx.beginPath();ctx.arc(Math.cos(a)*5*s,Math.sin(a)*5*s-5,4*s,0,7);ctx.fill()}ctx.fillStyle='#d5a55d';ctx.beginPath();ctx.arc(0,-5,3*s,0,7);ctx.fill();ctx.restore()}
function shell(x,y){ctx.save();ctx.translate(x,y);ctx.rotate(.08*Math.sin(t*.7+x));ctx.fillStyle='#d9bba1';ctx.beginPath();ctx.moveTo(0,-9);ctx.quadraticCurveTo(18,-10,13,7);ctx.quadraticCurveTo(0,15,-13,7);ctx.quadraticCurveTo(-18,-10,0,-9);ctx.fill();ctx.strokeStyle='#b99379';ctx.lineWidth=1;for(let i=-2;i<3;i++){ctx.beginPath();ctx.moveTo(0,-7);ctx.quadraticCurveTo(i*5,1,i*3,9);ctx.stroke()}ctx.restore()}
function drawItem(o){if(o.got)return;let x=sx(o.x),y=o.y+Math.sin(t*1.8+o.seed)*5;if(o.type==='shell')shell(x,y);else flower(x,y,1.15)}
function playerDraw(){let x=W*.38+player.vx*.7,y=groundY()-18+player.y;ctx.save();ctx.translate(x,y);let step=Math.sin(t*7)*3;ctx.fillStyle='rgba(85,114,102,.12)';ctx.beginPath();ctx.ellipse(0,15,24,7,0,0,7);ctx.fill();ctx.strokeStyle='#607769';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,5);ctx.lineTo(-10-step,17);ctx.moveTo(7,5);ctx.lineTo(10+step,17);ctx.stroke();ctx.fillStyle='#d69c72';ctx.beginPath();ctx.arc(0,-19,12,0,7);ctx.fill();ctx.fillStyle='#5d5148';ctx.beginPath();ctx.arc(-2,-23,13,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#728b72';ctx.beginPath();ctx.moveTo(-14,-8);ctx.quadraticCurveTo(0,-14,14,-8);ctx.lineTo(10,8);ctx.quadraticCurveTo(0,13,-10,8);ctx.closePath();ctx.fill();ctx.fillStyle='#d9c596';ctx.fillRect(-9,-12,18,5);ctx.restore()}
function draw(){t+=.016;ctx.clearRect(0,0,W,H);let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#b8dfe8');sky.addColorStop(.62,'#eaf1df');sky.addColorStop(1,'#e5d9ae');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);cloud(180-worldX*.05,110,28,.65);cloud(560-worldX*.03,150,38,.5);cloud(900-worldX*.04,90,32,.6);
// distant mountain and sea
ctx.fillStyle='#a7bdaf';ctx.beginPath();ctx.moveTo(0,groundY()-70);for(let x=0;x<=W;x+=30){let wx=x+worldX*.12;ctx.lineTo(x,groundY()-100-Math.sin(wx*.005)*38-Math.sin(wx*.013)*10)}ctx.lineTo(W,groundY());ctx.lineTo(0,groundY());ctx.fill();
ctx.fillStyle='#92bcc1';ctx.fillRect(0,groundY()-25,W,25);for(let x=-50;x<W+50;x+=38){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.moveTo(x-worldX*.08%38,groundY()-15+Math.sin(x*.05+t)*3);ctx.lineTo(x+18-worldX*.08%38,groundY()-15+Math.sin(x*.05+t)*3);ctx.stroke()}
hill('#a9bd91',groundY()-38);ctx.fillStyle='#d6c78f';ctx.beginPath();ctx.moveTo(0,groundY());ctx.quadraticCurveTo(W*.32,groundY()+25,W*.55,groundY()+8);ctx.quadraticCurveTo(W*.76,groundY()-12,W,groundY()+12);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
// grass + flowers
for(let i=-20;i<55;i++){let wx=i*90-worldX*.2%90,x=sx(wx);if(x<-30||x>W+30)continue;let gy=groundY()+38+Math.sin(i)*14;if(i%4===0)flower(x,gy-.5,.8)}
// wish items
wishes.forEach(o=>{o.x=o.p*3000; o.y=groundY()-38+Math.sin(o.p*12)*18});wishes.forEach(drawItem);
// foreground foliage
ctx.fillStyle='rgba(91,126,92,.25)';for(let i=-12;i<28;i++){let x=i*120-worldX*.35%120;ctx.beginPath();ctx.ellipse(x,H*.86,42,18,-.2,0,7);ctx.fill()}
playerDraw();
// movement
let dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);player.vx=lerp(player.vx,dir*7,.12);worldX+=player.vx;
if(worldX<-80)worldX=-80;if(worldX>2920)worldX=2920;
// collection
for(const o of wishes){if(!o.got&&Math.abs(worldAt(W*.38)-o.x)<30){o.got=true;document.queryForEach;let n=wishes.filter(v=>v.got).length;document.querySelectorAll('.dot')[n-1]?.classList.add('on');show(n===5?'모든 소원이 바람에 실렸습니다.':'소원이 바람에 실릴 준비가 되었어요.')}}
if(wishes.every(o=>o.got)&&playing){playing=false;setTimeout(()=>document.querySelector('#ui').classList.add('end'),800)}
requestAnimationFrame(draw)}
let msgTimer;function show(s){let m=document.querySelector('#msg');m.textContent=s;m.classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>m.classList.remove('show'),2200)}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'||e.code==='Enter'){keys.Sing=true}});addEventListener('keyup',e=>{keys[e.code]=false});
document.querySelectorAll('[data-key]').forEach(b=>{let code=b.dataset.key;const on=e=>{e.preventDefault();keys[code]=true};const off=e=>{e.preventDefault();keys[code]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off)});
document.querySelector('#sing').addEventListener('pointerdown',()=>show('바람이 살랑, 고요한 노래를 가져갑니다.'));
document.querySelector('#again').onclick=()=>location.reload();show('바닷길을 따라 소원을 찾아 떠나요');
draw();
