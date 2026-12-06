import './style.css';

const state = {
  level: 0,
  moves: 0,
  score: 0,
  seconds: 0,
  pieces: [],
  removed: new Set(),
  selected: null,
  hints: 3,
  paused: false,
  streak: 0,
};

const levels = [
  { name: '스트릿 룩', accent: '#ff7d73', pieces: ['모자', '재킷', '셔츠', '바지'], target: '가벼운 데일리 룩 완성' },
  { name: '스마트 캐주얼', accent: '#7c83fd', pieces: ['선글라스', '가디건', '니트', '스커트'], target: '깔끔한 오피스 룩 완성' },
  { name: '레이어드 룩', accent: '#42c6a4', pieces: ['헤드폰', '코트', '후드티', '롱팬츠'], target: '따뜻한 레이어드 룩 완성' },
];

const app = document.querySelector('#app');

app.innerHTML = `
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
`;

const board = document.querySelector('#board');
const icons = { '모자':'🧢', '재킷':'🧥', '셔츠':'👕', '바지':'👖', '선글라스':'🕶️', '가디건':'🧶', '니트':'🧣', '스커트':'👗', '헤드폰':'🎧', '코트':'🥼', '후드티':'👚', '롱팬츠':'👖' };

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function setupLevel() {
  const level = levels[state.level];
  document.documentElement.style.setProperty('--accent', level.accent);
  state.moves = 0; state.removed = new Set(); state.selected = null; state.streak = 0;
  state.pieces = shuffle(level.pieces.flatMap((name, i) => [
    { id: `${i}-a`, name }, { id: `${i}-b`, name }, { id: `${i}-c`, name }
  ]));
  document.querySelector('#levelName').textContent = level.name;
  document.querySelector('#missionText').textContent = level.target;
  document.querySelector('#resultPop').classList.remove('show');
  document.querySelector('#streakLabel').textContent = 'COMBO 0';
  render();
  updateHud();
}

function render() {
  const level = levels[state.level];
  board.innerHTML = '';
  state.pieces.forEach((piece, index) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    if (state.removed.has(piece.id)) tile.classList.add('removed');
    if (state.selected === piece.name) tile.classList.add('selected');
    tile.style.setProperty('--delay', `${(index % 12) * 25}ms`);
    tile.innerHTML = `<span>${icons[piece.name]}</span><small>${piece.name}</small>`;
    tile.setAttribute('aria-label', piece.name);
    tile.addEventListener('click', () => selectTile(piece));
    board.appendChild(tile);
  });

  const remaining = state.pieces.filter(p => !state.removed.has(p.id));
  const counts = {};
  remaining.forEach(p => counts[p.name] = (counts[p.name] || 0) + 1);
  const candidates = Object.entries(counts).filter(([, n]) => n >= 2);
  const next = remaining[0]?.name || level.pieces[0];
  document.querySelector('#nextItem').textContent = next;
  document.querySelector('#guideVisual').textContent = icons[next] || '✨';

  if (candidates.length) {
    board.classList.add('has-match');
  } else {
    board.classList.remove('has-match');
  }
}

function selectTile(piece) {
  if (state.paused || state.removed.has(piece.id)) return;
  state.moves++;
  state.selected = state.selected === piece.name ? null : piece.name;

  if (state.selected) {
    const matches = state.pieces.filter(p => p.name === state.selected && !state.removed.has(p.id));
    if (matches.length >= 2) {
      matches.forEach(p => state.removed.add(p.id));
      state.streak++;
      state.score += matches.length * 100 + state.streak * 25;
      state.selected = null;
      setTimeout(() => {
        if (state.removed.size === state.pieces.length) finishLevel();
        render();
        updateHud();
      }, 260);
    }
  }
  render();
  updateHud();
}

function updateHud() {
  const removedCount = state.removed.size;
  const total = state.pieces.length || 1;
  const pct = Math.round((removedCount / total) * 100);
  document.querySelector('#progressText').textContent = `${removedCount} / ${total} 복장 해제`;
  document.querySelector('#progressPct').textContent = `${pct}%`;
  document.querySelector('#levelProgress').style.width = `${pct}%`;
  document.querySelector('#moves').textContent = state.moves;
  document.querySelector('#score').textContent = state.score;
  document.querySelector('#streakLabel').textContent = `COMBO ${state.streak}`;
}

function finishLevel() {
  const bonus = Math.max(0, 600 - state.moves * 20);
  state.score += bonus;
  updateHud();
  document.querySelector('#resultText').textContent = `${levels[state.level].name} · 보너스 ${bonus}점`;
  document.querySelector('#nextBtn').textContent = state.level === levels.length - 1 ? '처음부터 하기' : '다음 레벨';
  document.querySelector('#resultPop').classList.add('show');
}

function setHint() {
  if (state.hints <= 0) return;
  const remaining = state.pieces.filter(p => !state.removed.has(p.id));
  const counts = {};
  remaining.forEach(p => counts[p.name] = (counts[p.name] || 0) + 1);
  const match = Object.entries(counts).find(([, n]) => n >= 2)?.[0];
  if (!match) return;
  state.hints--;
  state.selected = match;
  document.querySelector('#hintCount').textContent = state.hints;
  render();
}

function shuffleBoard() {
  const active = state.pieces.filter(p => !state.removed.has(p.id));
  const shuffled = shuffle(active);
  state.pieces = [...shuffle(shuffled), ...state.pieces.filter(p => state.removed.has(p.id))];
  state.moves++;
  state.selected = null;
  render();
  updateHud();
}

document.querySelector('#hintBtn').addEventListener('click', setHint);
document.querySelector('#shuffleBtn').addEventListener('click', shuffleBoard);
document.querySelector('#nextBtn').addEventListener('click', () => {
  state.level = (state.level + 1) % levels.length;
  setupLevel();
});
document.querySelector('#pauseBtn').addEventListener('click', () => {
  state.paused = true;
  document.querySelector('#pauseOverlay').classList.add('show');
});
document.querySelector('#resumeBtn').addEventListener('click', () => {
  state.paused = false;
  document.querySelector('#pauseOverlay').classList.remove('show');
});
document.querySelector('#soundBtn').addEventListener('click', e => {
  e.currentTarget.classList.toggle('muted');
  e.currentTarget.textContent = e.currentTarget.classList.contains('muted') ? '×' : '♪';
});

setInterval(() => {
  if (!state.paused) {
    state.seconds++;
    const m = String(Math.floor(state.seconds / 60)).padStart(2, '0');
    const s = String(state.seconds % 60).padStart(2, '0');
    document.querySelector('#timer').textContent = `${m}:${s}`;
  }
}, 1000);

setupLevel();
