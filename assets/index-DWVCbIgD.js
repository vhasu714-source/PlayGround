(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))l(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&l(a)}).observe(document,{childList:!0,subtree:!0});function n(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function l(i){if(i.ep)return;i.ep=!0;const o=n(i);fetch(i.href,o)}})();const e={level:0,moves:0,score:0,seconds:0,pieces:[],removed:new Set,selected:[],hintIds:[],hints:3,paused:!1,finished:!1,streak:0,sound:!0},r=[{name:"스트릿 룩",accent:"#ff7d73",pieces:["모자","재킷","셔츠","바지"],target:"가벼운 데일리 룩 완성"},{name:"스마트 캐주얼",accent:"#7c83fd",pieces:["선글라스","가디건","니트","스커트"],target:"깔끔한 오피스 룩 완성"},{name:"레이어드 룩",accent:"#42c6a4",pieces:["헤드폰","코트","후드티","롱팬츠"],target:"따뜻한 레이어드 룩 완성"}],g=document.querySelector("#app");g.innerHTML=`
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
        <div class="progress-copy"><span id="progressText">0 / 16 아이템 매치</span><b id="progressPct">0%</b></div>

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
          <div><span class="live-dot"></span> DRESSING BOARD · 같은 카드 2장 매치</div>
          <div class="stage-tools"><span id="streakLabel">COMBO 0</span><button type="button" class="mobile-tool" id="hintMobileBtn" aria-label="힌트 보기">💡</button><button type="button" class="mobile-tool" id="shuffleMobileBtn" aria-label="보드 섞기">↻</button></div>
        </div>
        <div class="board-wrap">
          <div class="board-glow"></div>
          <div class="character-panel">
            <div class="character-title"><span>MY CHARACTER</span><b id="removedLabel">0 / 16</b></div>
            <div class="character" id="character" aria-label="옷을 겹쳐 입은 코디 캐릭터">
              <div class="hair"></div>
              <div class="face"><i class="eye left"></i><i class="eye right"></i><i class="mouth"></i></div>
              <div class="base-outfit" aria-hidden="true"></div>
              <div class="neck"></div>
              <div class="legs"><i class="leg left"></i><i class="leg right"></i></div>
              <div class="torso outfit-layer"><i class="sleeve left"></i><i class="sleeve right"></i></div>
              <div class="shoes"><i></i><i></i></div>
            </div>
            <div class="outfit-status" id="outfitStatus">모자 · 재킷 · 셔츠 · 바지 착용 중</div>
          </div>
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
    <div class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pauseTitle"><div class="eyebrow">GAME PAUSED</div><h2 id="pauseTitle">잠시 쉬어가세요</h2><button class="primary-btn" id="resumeBtn">계속하기</button></div>
  </div>
`;const m=document.querySelector("#board"),p={모자:"🧢",재킷:"🧥",셔츠:"👕",바지:"👖",선글라스:"🕶️",가디건:"🧶",니트:"🧣",스커트:"👗",헤드폰:"🎧",코트:"🥼",후드티:"👚",롱팬츠:"👖"};function v(t){const s=[...t];for(let n=s.length-1;n>0;n--){const l=Math.floor(Math.random()*(n+1));[s[n],s[l]]=[s[l],s[n]]}return s}function h(){const t=r[e.level];document.documentElement.style.setProperty("--accent",t.accent),e.moves=0,e.seconds=0,e.removed=new Set,e.selected=[],e.hintIds=[],e.streak=0,e.finished=!1,document.querySelector("#timer").textContent="00:00",e.pieces=v(t.pieces.flatMap((s,n)=>[{id:`${n}-a`,name:s},{id:`${n}-b`,name:s},{id:`${n}-c`,name:s},{id:`${n}-d`,name:s}])),document.querySelector("#levelName").textContent=t.name,document.querySelector("#missionText").textContent=t.target,document.querySelector("#resultPop").classList.remove("show"),document.querySelector("#streakLabel").textContent="COMBO 0",document.querySelector("#character").className="character",document.querySelector("#outfitStatus").textContent=t.pieces.slice(0,4).join(" · ")+" 착용 중",document.querySelector("#removedLabel").textContent=`0 / ${e.pieces.length}`,d(),u()}function d(){var o;const t=r[e.level];m.innerHTML="",e.pieces.forEach((a,y)=>{const c=document.createElement("button");c.type="button",c.className="tile",e.removed.has(a.id)&&c.classList.add("removed"),e.selected.includes(a.id)&&c.classList.add("selected"),e.hintIds.includes(a.id)&&c.classList.add("hinted"),c.style.setProperty("--delay",`${y%12*25}ms`),c.innerHTML=`<span>${p[a.name]}</span><small>${a.name}</small>`,c.setAttribute("aria-label",`${a.name}${e.selected.includes(a.id)?", 선택됨":""}`),c.setAttribute("aria-pressed",String(e.selected.includes(a.id))),c.addEventListener("click",()=>S(a)),m.appendChild(c)});const s=e.pieces.filter(a=>!e.removed.has(a.id)),n={};s.forEach(a=>n[a.name]=(n[a.name]||0)+1);const l=Object.entries(n).filter(([,a])=>a>=2),i=((o=s[0])==null?void 0:o.name)||t.pieces[0];document.querySelector("#nextItem").textContent=i,document.querySelector("#guideVisual").textContent=p[i]||"✨",l.length?m.classList.add("has-match"):m.classList.remove("has-match")}function S(t){if(!(e.paused||e.finished||e.removed.has(t.id))){if(e.hintIds=[],e.selected.includes(t.id))e.selected=e.selected.filter(s=>s!==t.id);else if(e.selected.length===0)e.selected=[t.id];else{const s=e.pieces.find(n=>n.id===e.selected[0]);if(e.moves++,(s==null?void 0:s.name)===t.name){e.selected.push(t.id),e.selected.forEach(o=>e.removed.add(o)),e.streak++,e.score+=200+e.streak*25,e.selected=[];const n=e.removed.size;document.querySelector("#removedLabel").textContent=`${n} / ${e.pieces.length}`;const l=document.querySelector("#character");l.className="character",l.classList.add(`remove-${Math.min(4,Math.ceil(n/4))}`);const i=r[e.level].pieces.filter(o=>e.pieces.some(a=>a.name===o&&!e.removed.has(a.id)));document.querySelector("#outfitStatus").textContent=n===e.pieces.length?"새로운 코디 룩 완성!":`${i.join(" · ")} 아이템 남음`,setTimeout(()=>{e.removed.size===e.pieces.length&&L(),d(),u()},260)}else e.selected=[t.id],e.streak=0}d(),u()}}function u(){const t=e.removed.size,s=e.pieces.length||1,n=Math.round(t/s*100);document.querySelector("#progressText").textContent=`${t} / ${s} 아이템 매치`,document.querySelector("#progressPct").textContent=`${n}%`,document.querySelector("#levelProgress").style.width=`${n}%`,document.querySelector("#moves").textContent=e.moves,document.querySelector("#score").textContent=e.score,document.querySelector("#streakLabel").textContent=`COMBO ${e.streak}`}function L(){e.finished=!0;const t=Math.max(0,600-e.moves*20);e.score+=t,u(),document.querySelector("#resultText").textContent=`${r[e.level].name} · 보너스 ${t}점`,document.querySelector("#nextBtn").textContent=e.level===r.length-1?"처음부터 하기":"다음 레벨",document.querySelector("#resultPop").classList.add("show")}function f(){var l;if(e.paused||e.finished||e.hints<=0)return;const t=e.pieces.filter(i=>!e.removed.has(i.id)),s={};t.forEach(i=>s[i.name]=(s[i.name]||0)+1);const n=(l=Object.entries(s).find(([,i])=>i>=2))==null?void 0:l[0];n&&(e.hints--,e.hintIds=t.filter(i=>i.name===n).slice(0,2).map(i=>i.id),document.querySelector("#hintCount").textContent=e.hints,d())}function b(){if(e.paused||e.finished)return;const t=e.pieces.filter(n=>!e.removed.has(n.id)),s=v(t);e.pieces=[...v(s),...e.pieces.filter(n=>e.removed.has(n.id))],e.moves++,e.selected=[],e.hintIds=[],d(),u()}document.querySelector("#hintBtn").addEventListener("click",f);document.querySelector("#hintMobileBtn").addEventListener("click",f);document.querySelector("#shuffleBtn").addEventListener("click",b);document.querySelector("#shuffleMobileBtn").addEventListener("click",b);document.querySelector("#nextBtn").addEventListener("click",()=>{e.level===r.length-1?(e.level=0,e.score=0,e.hints=3,document.querySelector("#hintCount").textContent=e.hints):e.level++,h()});document.querySelector("#pauseBtn").addEventListener("click",()=>{e.paused=!0,document.querySelector("#pauseOverlay").classList.add("show")});document.querySelector("#resumeBtn").addEventListener("click",()=>{e.paused=!1,document.querySelector("#pauseOverlay").classList.remove("show")});document.querySelector("#soundBtn").addEventListener("click",t=>{e.sound=!e.sound,t.currentTarget.classList.toggle("muted",!e.sound),t.currentTarget.textContent=e.sound?"♪":"×",t.currentTarget.setAttribute("aria-label",e.sound?"사운드 켜짐":"사운드 꺼짐")});setInterval(()=>{if(!e.paused){e.seconds++;const t=String(Math.floor(e.seconds/60)).padStart(2,"0"),s=String(e.seconds%60).padStart(2,"0");document.querySelector("#timer").textContent=`${t}:${s}`}},1e3);h();
