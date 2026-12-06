import './style.css';

const state = {
  level: 0,
  moves: 0,
  score: 0,
  seconds: 0,
  pieces: [],
  removed: new Set(),
  selected: [],
  hintIds: [],
  hints: 3,
  paused: false,
  finished: false,
  streak: 0,
  sound: true,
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
  state.moves = 0; state.seconds = 0; state.removed = new Set(); state.selected = []; state.hintIds = []; state.streak = 0; state.finished = false;
  document.querySelector('#timer').textContent = '00:00';
  state.pieces = shuffle(level.pieces.flatMap((name, i) => [
    { id: `${i}-a`, name }, { id: `${i}-b`, name }, { id: `${i}-c`, name }, { id: `${i}-d`, name }
  ]));
  document.querySelector('#levelName').textContent = level.name;
  document.querySelector('#missionText').textContent = level.target;
  document.querySelector('#resultPop').classList.remove('show');
  document.querySelector('#streakLabel').textContent = 'COMBO 0';
  document.querySelector('#character').className = 'character';
  document.querySelector('#outfitStatus').textContent = level.pieces.slice(0, 4).join(' · ') + ' 착용 중';
  document.querySelector('#removedLabel').textContent = `0 / ${state.pieces.length}`;
  render();
  updateHud();
}

function render() {
  const level = levels[state.level];
  board.innerHTML = '';
  state.pieces.forEach((piece, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    if (state.removed.has(piece.id)) tile.classList.add('removed');
    if (state.selected.includes(piece.id)) tile.classList.add('selected');
    if (state.hintIds.includes(piece.id)) tile.classList.add('hinted');
    tile.style.setProperty('--delay', `${(index % 12) * 25}ms`);
    tile.innerHTML = `<span>${icons[piece.name]}</span><small>${piece.name}</small>`;
    tile.setAttribute('aria-label', `${piece.name}${state.selected.includes(piece.id) ? ', 선택됨' : ''}`);
    tile.setAttribute('aria-pressed', String(state.selected.includes(piece.id)));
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
  if (state.paused || state.finished || state.removed.has(piece.id)) return;
  state.hintIds = [];
  if (state.selected.includes(piece.id)) {
    state.selected = state.selected.filter(id => id !== piece.id);
  } else if (state.selected.length === 0) {
    state.selected = [piece.id];
  } else {
    const first = state.pieces.find(item => item.id === state.selected[0]);
    state.moves++;
    if (first?.name === piece.name) {
      state.selected.push(piece.id);
      state.selected.forEach(id => state.removed.add(id));
      state.streak++;
      state.score += 200 + state.streak * 25;
      state.selected = [];
      const removed = state.removed.size;
      document.querySelector('#removedLabel').textContent = `${removed} / ${state.pieces.length}`;
      const character = document.querySelector('#character');
      character.className = 'character';
      character.classList.add(`remove-${Math.min(4, Math.ceil(removed / 4))}`);
      const nextNames = levels[state.level].pieces.filter(name => state.pieces.some(item => item.name === name && !state.removed.has(item.id)));
      document.querySelector('#outfitStatus').textContent = removed === state.pieces.length
        ? '새로운 코디 룩 완성!'
        : `${nextNames.join(' · ')} 아이템 남음`;
      setTimeout(() => {
        if (state.removed.size === state.pieces.length) finishLevel();
        render();
        updateHud();
      }, 260);
    } else {
      state.selected = [piece.id];
      state.streak = 0;
    }
  }
  render();
  updateHud();
}

function updateHud() {
  const removedCount = state.removed.size;
  const total = state.pieces.length || 1;
  const pct = Math.round((removedCount / total) * 100);
  document.querySelector('#progressText').textContent = `${removedCount} / ${total} 아이템 매치`;
  document.querySelector('#progressPct').textContent = `${pct}%`;
  document.querySelector('#levelProgress').style.width = `${pct}%`;
  document.querySelector('#moves').textContent = state.moves;
  document.querySelector('#score').textContent = state.score;
  document.querySelector('#streakLabel').textContent = `COMBO ${state.streak}`;
}

function finishLevel() {
  state.finished = true;
  const bonus = Math.max(0, 600 - state.moves * 20);
  state.score += bonus;
  updateHud();
  document.querySelector('#resultText').textContent = `${levels[state.level].name} · 보너스 ${bonus}점`;
  document.querySelector('#nextBtn').textContent = state.level === levels.length - 1 ? '처음부터 하기' : '다음 레벨';
  document.querySelector('#resultPop').classList.add('show');
}

function setHint() {
  if (state.paused || state.finished || state.hints <= 0) return;
  const remaining = state.pieces.filter(p => !state.removed.has(p.id));
  const counts = {};
  remaining.forEach(p => counts[p.name] = (counts[p.name] || 0) + 1);
  const match = Object.entries(counts).find(([, n]) => n >= 2)?.[0];
  if (!match) return;
  state.hints--;
  state.hintIds = remaining.filter(piece => piece.name === match).slice(0, 2).map(piece => piece.id);
  document.querySelector('#hintCount').textContent = state.hints;
  render();
}

function shuffleBoard() {
  if (state.paused || state.finished) return;
  const active = state.pieces.filter(p => !state.removed.has(p.id));
  const shuffled = shuffle(active);
  state.pieces = [...shuffle(shuffled), ...state.pieces.filter(p => state.removed.has(p.id))];
  state.moves++;
  state.selected = [];
  state.hintIds = [];
  render();
  updateHud();
}

document.querySelector('#hintBtn').addEventListener('click', setHint);
document.querySelector('#hintMobileBtn').addEventListener('click', setHint);
document.querySelector('#shuffleBtn').addEventListener('click', shuffleBoard);
document.querySelector('#shuffleMobileBtn').addEventListener('click', shuffleBoard);
document.querySelector('#nextBtn').addEventListener('click', () => {
  if (state.level === levels.length - 1) {
    state.level = 0;
    state.score = 0;
    state.hints = 3;
    document.querySelector('#hintCount').textContent = state.hints;
  } else {
    state.level++;
  }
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
  state.sound = !state.sound;
  e.currentTarget.classList.toggle('muted', !state.sound);
  e.currentTarget.textContent = state.sound ? '♪' : '×';
  e.currentTarget.setAttribute('aria-label', state.sound ? '사운드 켜짐' : '사운드 꺼짐');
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
