const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
let W=0,H=0,t=0,playing=true;const keys={};
const player={x:0,z:0,angle:0,bob:0};
const wishes=[{x:-8,z:42},{x:11,z:78},{x:-13,z:118},{x:9,z:158},{x:0,z:205}].map((v,i)=>({...v,got:false,i,type:i%2?'shell':'flower'}));
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)}addEventListener('resize',resize);resize();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rotatePoint(x,z){const dx=x-player.x,dz=z-player.z,ca=Math.cos(-player.angle),sa=Math.sin(-player.angle);return {x:dx*ca-dz*sa,z:dx*sa+dz*ca}}
function project(x,z){if(z<.25)return null;const f=Math.min(W,H)*1.05;return {x:W/2+x/z*f,y:H*.46-H*.04/player.z,z,scale:f/z}}
function lerp(a,b,q){return a+(b-a)*q}
function poly(points,color){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
function sky(){const g=ctx.createLinearGradient(0,0,0,H*.68);g.addColorStop(0,'#76add1');g.addColorStop(.58,'#bddbdc');g.addColorStop(1,'#f1dfbd');ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.68);
// clouds
ctx.fillStyle='rgba(255,252,239,.72)';for(let i=0;i<7;i++){let x=(i*190-player.angle*30-t*3)% (W+260)-130,y=H*(.12+(i%3)*.06);ctx.beginPath();ctx.ellipse(x,y,55,12,0,0,7);ctx.ellipse(x-35,y+3,30,9,0,0,7);ctx.ellipse(x+38,y+2,38,11,0,0,7);ctx.fill()}
// mountain layers
poly([[0,H*.55],[0,H*.42],[W*.10,H*.30],[W*.18,H*.40],[W*.31,H*.25],[W*.43,H*.42],[W*.58,H*.27],[W*.69,H*.41],[W*.82,H*.24],[W*.93,H*.39],[W,H*.31],[W,H*.55]],'#839c92');poly([[0,H*.55],[0,H*.46],[W*.14,H*.38],[W*.27,H*.49],[W*.42,H*.35],[W*.56,H*.48],[W*.72,H*.34],[W*.87,H*.49],[W,H*.39],[W,H*.55]],'#9daF9a');
// distant sea
ctx.fillStyle='#78aaa7';ctx.fillRect(0,H*.50,W,H*.18);ctx.fillStyle='rgba(255,255,255,.42)';for(let i=0;i<16;i++){let y=H*.53+i*7+Math.sin(t+i)*2;ctx.fillRect((i*93-player.angle*12)%W,y,60-(i%4)*8,1)}}
function terrain(){const horizon=H*.68;const g=ctx.createLinearGradient(0,horizon,0,H);g.addColorStop(0,'#91a878');g.addColorStop(.65,'#687d54');g.addColorStop(1,'#425941');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,horizon);ctx.lineTo(W,horizon);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
// perspective path
ctx.beginPath();ctx.moveTo(W*.47,horizon);ctx.lineTo(W*.53,horizon);ctx.lineTo(W*.68,H);ctx.lineTo(W*.32,H);ctx.closePath();const pg=ctx.createLinearGradient(0,horizon,0,H);pg.addColorStop(0,'#bdb18a');pg.addColorStop(1,'#cdbb94');ctx.fillStyle=pg;ctx.fill();
// track irregularities
ctx.strokeStyle='rgba(123,106,76,.12)';ctx.lineWidth=2;for(let i=0;i<22;i++){let z=i*7+((t*2)%7),p=1/z,cy=horizon+(H-horizon)*(1-p*.7);ctx.beginPath();ctx.moveTo(W*.5-110*p,cy);ctx.lineTo(W*.5+130*p,cy);ctx.stroke()}
// grass texture
for(let i=0;i<160;i++){let x=(i*83.7%W),z=(i*19%70),q=z/70,y=horizon+(H-horizon)*q,side=(i%2?1:-1);ctx.strokeStyle=i%5?'rgba(69,96,59,.33)':'rgba(210,204,155,.20)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+side*(3+q*8),y-(8+q*16));ctx.stroke()}}
function flowerAt(x,y,s,color='#efc8a7'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#5b7450';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(0,-5);ctx.stroke();for(let i=0;i<6;i++){let a=i*Math.PI/3;ctx.fillStyle=i%2?'#f8edd0':color;ctx.beginPath();ctx.arc(Math.cos(a)*7,Math.sin(a)*7-5,5,0,7);ctx.fill()}ctx.fillStyle='#d5a55e';ctx.beginPath();ctx.arc(0,-5,3,0,7);ctx.fill();ctx.restore()}
function shellAt(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#caa991';ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(20,-12,16,10);ctx.quadraticCurveTo(0,20,-16,10);ctx.quadraticCurveTo(-19,-14,0,-14);ctx.fill();ctx.strokeStyle='#9f8068';for(let i=-2;i<3;i++){ctx.beginPath();ctx.moveTo(0,-11);ctx.quadraticCurveTo(i*6,3,i*4,14);ctx.stroke()}ctx.restore()}
function realisticTree(x,z){const rp=rotatePoint(x,z);const p=project(rp.x,rp.z);if(!p||p.x<-180||p.x>W+180||p.z>90)return;let s=Math.max(.15,clamp(p.scale*.16,.15,2.8));ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#514936';ctx.fillRect(-7*s,-58*s,14*s,58*s);const colors=['#687d50','#7e905f','#8fa272','#5e7448'];for(let i=0;i<14;i++){let a=i*2.4,r=(18+(i%4)*7)*s,cx=Math.cos(a)*r*.8,cy=-60*s-Math.abs(Math.sin(a))*25*s;ctx.fillStyle=colors[i%colors.length];ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill()}ctx.restore()}
function draw(){t+=.016;sky();terrain();
// world objects sorted far to near
const objs=[];for(let i=-7;i<=7;i++){for(let j=5;j<25;j++){let z=j*10,side=i*10+(j%2)*4;objs.push({kind:'tree',x:side+(i%3)*2,z})}}wishes.forEach(o=>{if(!o.got)objs.push({...o,kind:o.type})});objs.sort((a,b)=>b.z-a.z);
objs.forEach(o=>{const rp=rotatePoint(o.x,o.z);const p=project(rp.x,rp.z);if(!p||p.x<-300||p.x>W+300)return;if(o.kind==='tree')realisticTree(o.x,o.z);else if(o.kind==='flower')flowerAt(p.x,p.y+p.scale*.02,p.scale*.018);else shellAt(p.x,p.y+p.scale*.02,p.scale*.018)});
// subtle camera vignette
const vg=ctx.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,W*.65);vg.addColorStop(.6,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(36,52,43,.18)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
const forward=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);const turn=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);player.angle+=turn*.025;player.x+=Math.sin(player.angle)*forward*.9;player.z+=Math.cos(player.angle)*forward*.9;player.bob+=forward?Math.abs(forward)*.12:.03;player.z=clamp(player.z,-2,220);player.x=clamp(player.x,-18,18);
wishes.forEach(o=>{if(!o.got&&Math.hypot(player.x-o.x,player.z-o.z)<5){o.got=true;let n=wishes.filter(v=>v.got).length;document.querySelectorAll('.dot')[n-1]?.classList.add('on');show(n===5?'모든 소원이 바람에 실렸습니다.':'소원이 바람에 실릴 준비가 되었어요.')}});
if(wishes.every(o=>o.got)&&playing){playing=false;setTimeout(()=>document.querySelector('#ui').classList.add('end'),700)}requestAnimationFrame(draw)}
let msgTimer;function show(s){let m=document.querySelector('#msg');m.textContent=s;m.classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>m.classList.remove('show'),2200)}
addEventListener('keydown',e=>{keys[e.code]=true});addEventListener('keyup',e=>{keys[e.code]=false});document.querySelectorAll('[data-key]').forEach(b=>{const c=b.dataset.key;const on=e=>{e.preventDefault();keys[c]=true};const off=e=>{e.preventDefault();keys[c]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off)});document.querySelector('#sing').addEventListener('pointerdown',()=>show('바람이 살랑, 고요한 노래를 가져갑니다.'));document.querySelector('#again').onclick=()=>location.reload();show('WASD 또는 방향키로 바닷길을 걸어요');draw();