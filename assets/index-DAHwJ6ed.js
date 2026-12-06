(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))c(o);new MutationObserver(o=>{for(const r of o)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&c(a)}).observe(document,{childList:!0,subtree:!0});function s(o){const r={};return o.integrity&&(r.integrity=o.integrity),o.referrerPolicy&&(r.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?r.credentials="include":o.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function c(o){if(o.ep)return;o.ep=!0;const r=s(o);fetch(o.href,r)}})();const e={level:0,moves:0,score:0,seconds:0,pieces:[],removed:new Set,selected:null,hints:3,paused:!1,streak:0},i=[{name:"스트릿 룩",accent:"#ff7d73",pieces:["모자","재킷","셔츠","바지"],target:"가벼운 데일리 룩 완성"},{name:"스마트 캐주얼",accent:"#7c83fd",pieces:["선글라스","가디건","니트","스커트"],target:"깔끔한 오피스 룩 완성"},{name:"레이어드 룩",accent:"#42c6a4",pieces:["헤드폰","코트","후드티","롱팬츠"],target:"따뜻한 레이어드 룩 완성"}],g=document.querySelector("#app");g.innerHTML=`
  <main class="shell">
    <header class="topbar">
      <div class="brand"><span class="brand-mark">◒</span><span>DRESS<span class="brand-accent">SHIFT</span></span></div>
      <div class="top-actions">
        <button class="icon-button" id="soundBtn" aria-label="사운드">♪</button>
        <button class="icon-button" id="pauseBtn" aria-label="일시정지">Ⅱ</button>
      </div>
    </header>

    <section class="game-layout">
      <aside class="panel level-panel">
        <div class="eyebrow">CURRENT LEVEL</div>
        <h1 id="levelName">스트릿 룩</h1>
        <div class="level-progress"><span id="levelProgress"></span></div>
        <div class="progress-copy"><span id="progressText">0 / 4 복장 해제</span><b id="progressPct">0%</b></div>

        <div class="goal-card">
          <span class="goal-icon">◎</span>
          <div><small>MISSION</small><strong id="missionText">가벼운 데일리 룩 완성</strong></div>
        </div>

        <div class="stats">
          <div><small>이동</small><strong id="moves">0</strong></div>
          <div><small>시간</small><strong id="timer">00:00</strong></div>
          <div><small>점수</small><strong id="score">0</strong></div>
        </div>
      </aside>

      <section class="stage" aria-label="코디 보드">
        <div class="stage-heading">
          <div><span class="live-dot"></span> DRESSING BOARD</div>
          <span id="streakLabel">COMBO 0</span>
        </div>
        <div class="board-wrap">
          <div class="board-glow"></div>
          <div class="wardrobe" id="board"></div>
          <div class="result-pop" id="resultPop">
            <div class="result-badge">✓</div>
            <h2>룩 완성!</h2>
            <p id="resultText">새로운 스타일을 달성했어요</p>
            <button class="primary-btn" id="nextBtn">다음 레벨</button>
          </div>
        </div>
      </section>

      <aside class="panel action-panel">
        <div class="eyebrow">STYLE GUIDE</div>
        <div class="guide-card">
          <div class="guide-visual" id="guideVisual">🧥</div>
          <div><small>다음 아이템</small><strong id="nextItem">모자</strong></div>
        </div>
        <p class="rule"><span>1</span> 같은 아이템끼리 2개 이상 맞추세요</p>
        <p class="rule"><span>2</span> 선택한 항목이 실시간으로 우선 처리됩니다</p>

        <button class="hint-btn" id="hintBtn"><span>💡 힌트 보기</span><b id="hintCount">3</b></button>
        <button class="shuffle-btn" id="shuffleBtn">↻ 보드 섞기</button>
      </aside>
    </section>

    <footer class="bottombar">
      <div class="tip"><b>TIP</b><span id="tipText">모자 두 개를 함께 선택하면 100점 보너스!</span></div>
      <div class="legend"><span><i class="dot remove"></i> 우선 해제</span><span><i class="dot match"></i> 매치 가능</span></div>
    </footer>
  </main>

  <div class="overlay" id="pauseOverlay">
    <div class="pause-card"><div class="eyebrow">GAME PAUSED</div><h2>잠시 쉬어가세요</h2><button class="primary-btn" id="resumeBtn">계속하기</button></div>
  </div>
`;const m=document.querySelector("#board"),p={모자:"🧢",재킷:"🧥",셔츠:"👕",바지:"👖",선글라스:"🕶️",가디건:"🧶",니트:"🧣",스커트:"👗",헤드폰:"🎧",코트:"🥼",후드티:"👚",롱팬츠:"👖"};function v(n){const t=[...n];for(let s=t.length-1;s>0;s--){const c=Math.floor(Math.random()*(s+1));[t[s],t[c]]=[t[c],t[s]]}return t}function f(){const n=i[e.level];document.documentElement.style.setProperty("--accent",n.accent),e.moves=0,e.removed=new Set,e.selected=null,e.streak=0,e.pieces=v(n.pieces.flatMap((t,s)=>[{id:`${s}-a`,name:t},{id:`${s}-b`,name:t},{id:`${s}-c`,name:t}])),document.querySelector("#levelName").textContent=n.name,document.querySelector("#missionText").textContent=n.target,document.querySelector("#resultPop").classList.remove("show"),document.querySelector("#streakLabel").textContent="COMBO 0",d(),u()}function d(){var r;const n=i[e.level];m.innerHTML="",e.pieces.forEach((a,h)=>{const l=document.createElement("button");l.className="tile",e.removed.has(a.id)&&l.classList.add("removed"),e.selected===a.name&&l.classList.add("selected"),l.style.setProperty("--delay",`${h%12*25}ms`),l.innerHTML=`<span>${p[a.name]}</span><small>${a.name}</small>`,l.setAttribute("aria-label",a.name),l.addEventListener("click",()=>b(a)),m.appendChild(l)});const t=e.pieces.filter(a=>!e.removed.has(a.id)),s={};t.forEach(a=>s[a.name]=(s[a.name]||0)+1);const c=Object.entries(s).filter(([,a])=>a>=2),o=((r=t[0])==null?void 0:r.name)||n.pieces[0];document.querySelector("#nextItem").textContent=o,document.querySelector("#guideVisual").textContent=p[o]||"✨",c.length?m.classList.add("has-match"):m.classList.remove("has-match")}function b(n){if(!(e.paused||e.removed.has(n.id))){if(e.moves++,e.selected=e.selected===n.name?null:n.name,e.selected){const t=e.pieces.filter(s=>s.name===e.selected&&!e.removed.has(s.id));t.length>=2&&(t.forEach(s=>e.removed.add(s.id)),e.streak++,e.score+=t.length*100+e.streak*25,e.selected=null,setTimeout(()=>{e.removed.size===e.pieces.length&&y(),d(),u()},260))}d(),u()}}function u(){const n=e.removed.size,t=e.pieces.length||1,s=Math.round(n/t*100);document.querySelector("#progressText").textContent=`${n} / ${t} 복장 해제`,document.querySelector("#progressPct").textContent=`${s}%`,document.querySelector("#levelProgress").style.width=`${s}%`,document.querySelector("#moves").textContent=e.moves,document.querySelector("#score").textContent=e.score,document.querySelector("#streakLabel").textContent=`COMBO ${e.streak}`}function y(){const n=Math.max(0,600-e.moves*20);e.score+=n,u(),document.querySelector("#resultText").textContent=`${i[e.level].name} · 보너스 ${n}점`,document.querySelector("#nextBtn").textContent=e.level===i.length-1?"처음부터 하기":"다음 레벨",document.querySelector("#resultPop").classList.add("show")}function S(){var c;if(e.hints<=0)return;const n=e.pieces.filter(o=>!e.removed.has(o.id)),t={};n.forEach(o=>t[o.name]=(t[o.name]||0)+1);const s=(c=Object.entries(t).find(([,o])=>o>=2))==null?void 0:c[0];s&&(e.hints--,e.selected=s,document.querySelector("#hintCount").textContent=e.hints,d())}function L(){const n=e.pieces.filter(s=>!e.removed.has(s.id)),t=v(n);e.pieces=[...v(t),...e.pieces.filter(s=>e.removed.has(s.id))],e.moves++,e.selected=null,d(),u()}document.querySelector("#hintBtn").addEventListener("click",S);document.querySelector("#shuffleBtn").addEventListener("click",L);document.querySelector("#nextBtn").addEventListener("click",()=>{e.level=(e.level+1)%i.length,f()});document.querySelector("#pauseBtn").addEventListener("click",()=>{e.paused=!0,document.querySelector("#pauseOverlay").classList.add("show")});document.querySelector("#resumeBtn").addEventListener("click",()=>{e.paused=!1,document.querySelector("#pauseOverlay").classList.remove("show")});document.querySelector("#soundBtn").addEventListener("click",n=>{n.currentTarget.classList.toggle("muted"),n.currentTarget.textContent=n.currentTarget.classList.contains("muted")?"×":"♪"});setInterval(()=>{if(!e.paused){e.seconds++;const n=String(Math.floor(e.seconds/60)).padStart(2,"0"),t=String(e.seconds%60).padStart(2,"0");document.querySelector("#timer").textContent=`${n}:${t}`}},1e3);f();
