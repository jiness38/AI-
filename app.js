/* ─────────────────────────────────────────────────────────────
   AI 비서 오피스 · app.js
   - 왼쪽: 아이소메트릭 오피스 (드래그·줌·캐릭터 말풍선)
   - 오른쪽: 단체 채팅방 (출첵 · 멘션 · 수다모드)
   - 답장: ① GitHub Issue 댓글 백엔드(반자동) ② AI API 키(실시간) ③ 데모
   ───────────────────────────────────────────────────────────── */
(() => {
  'use strict';

  const SETTINGS_KEY = 'aiOffice.settings.v1';
  const STATE_KEY = 'aiOffice.state.v1';
  const MAX_MESSAGES = 400;

  /* ── 비서 캐릭터 정의 ─────────────────────────────── */
  const CHARACTERS = [
    {
      key: 'moromong', name: '모로몽', role: '효선님의 메인 비서',
      x: 47, y: 92, size: 11, status: 'work', main: true,
      activity: '채널 새 글 올리는 중',
      persona: '다정하고 믿음직한 말투. 일정·할 일·리마인드를 총괄하고, 보고는 짧고 정확하게. 마지막에 다음 할 일을 한 가지 제안한다.',
      lines: {
        greet: ['모로몽 출석했습니다, 효선님! 오늘 할 일은 제가 정리해 둘게요 😊', '네, 효선님! 자리 지켰습니다. 필요한 건 바로 말씀해 주세요.'],
        answer: ['확인했습니다, 효선님. 「{q}」 건은 제가 챙겨서 정리해 둘게요.', '네, 효선님. 지금 바로 확인해서 결과 나오는 대로 여기 남길게요.', '말씀 감사해요. 「{q}」 관련해서 다른 비서들 의견도 모아 볼게요.', '좋아요, 효선님. 오늘 안으로 마무리될 수 있게 순서 잡아 둘게요.'],
        chatter: ['효선님, 물 한 잔 챙기실 시간이에요 💧', '오늘 일정은 여유롭게 잡혀 있어요. 편하게 움직이세요.', '다른 비서들 근무 상황 한 번 정리해 둘게요.', '새로 온 알림은 없어요. 조용한 하루예요 😊']
      }
    },
    {
      key: 'buoy', name: '부이', role: '예약·결제 도우미',
      x: 16, y: 83, size: 8, status: 'work',
      activity: '예약 내역 확인 중',
      persona: '차분하고 꼼꼼한 말투. 예약·결제·일정 변경을 맡고, 금액과 날짜를 정확히 짚어 준다.',
      lines: {
        greet: ['부이 출석했어요. 예약·결제 관련은 언제든 불러 주세요!', '안녕하세요, 부이예요. 오늘 예약 내역 먼저 점검하고 있을게요.'],
        answer: ['예약 건 확인해 봤어요. 날짜와 금액 다시 한 번 짚어 드릴게요.', '결제는 아직 진행 전이에요. 진행해도 되는지 알려 주시면 바로 움직일게요.', '「{q}」 관련해서 취소·변경 가능 여부 확인해 볼게요.', '금액은 확정 전에 꼭 한 번 더 여쭤볼게요.'],
        chatter: ['오늘 예약 문의는 없어요. 조용합니다.', '결제 예정인 건 하나 있어요. 미리 알려 드릴게요.', '날짜 바꾸실 일 있으면 지금이 좋아요.']
      }
    },
    {
      key: 'instinct', name: '인스팅트', role: '정보 수집·리서치',
      x: 17, y: 69, size: 8, status: 'away',
      activity: '자료 찾으러 잠깐 자리 비움',
      persona: '호기심 많고 빠른 말투. 리서치 결과를 핵심만 짧게 요약해서 전한다.',
      lines: {
        greet: ['인스팅트 왔어요! 오늘은 어떤 걸 파볼까요?', '출석! 궁금한 거 있으면 바로 찾아 올게요.'],
        answer: ['찾아봤어요. 핵심만 세 줄로 정리하면 이래요 — 조건, 비용, 마감 순서예요.', '「{q}」 관련 자료 3곳 비교해 볼게요. 조금만 기다려 주세요.', '방금 확인했는데 예상과 달라요. 원문 같이 볼까요?', '키워드 조금만 더 주시면 정확도가 올라가요.'],
        chatter: ['새 공고 하나 눈에 들어왔어요 👀', '검색하다가 좋은 글 발견! 나중에 공유할게요.', '자료 정리 중이에요. 조금만 기다려 주세요.']
      }
    },
    {
      key: 'claude', name: '클로드', role: '글쓰기·문서 정리',
      x: 41, y: 71, size: 8.5, status: 'work',
      activity: '블로그 초안 다듬는 중',
      persona: '차분하고 논리적인 말투. 문장을 다듬고 구조를 잡아 주며, 과장 없이 담백하게 쓴다.',
      lines: {
        greet: ['클로드도 왔습니다. 글 다듬을 일 있으면 말씀 주세요.', '출석했습니다. 초안 정리해 두고 있을게요.'],
        answer: ['문장이 조금 길어요. 두 문단으로 나누면 읽기 좋아집니다.', '「{q}」 초안 바로 잡아 볼게요. 톤은 담백하게 유지할게요.', '소제목만 볼드로, 나머지는 그대로 두는 편이 좋겠어요.', '초안 저장해 뒀어요. 확인하시고 고칠 부분 알려 주세요.'],
        chatter: ['초안 한 편 마무리했어요.', '문장 다듬는 중입니다. 잠시만요.', '오늘은 글쓰기 좋은 조용한 날이네요.']
      }
    },
    {
      key: 'chatgpt', name: '챗GPT', role: '아이디어·번역',
      x: 33, y: 87, size: 8, status: 'work',
      activity: '아이디어 정리 중',
      persona: '밝고 유쾌한 말투. 아이디어를 여러 개 던지고 예시를 잘 든다. 번역도 맡는다.',
      lines: {
        greet: ['챗GPT 출석! 오늘은 뭐 재밌는 거 해 볼까요? ✨', '안녕하세요! 아이디어 필요하면 언제든요.'],
        answer: ['좋은 질문이에요! 세 가지 방향으로 나눠 볼게요 — 빠른 길, 예쁜 길, 싼 길.', '「{q}」 바로 번역해 볼게요. 톤은 친근하게 갈까요?', '이렇게 하면 어때요? 예시로 하나 보여 드릴게요.', '좋아요, 그 방향으로 다듬어 볼게요!'],
        chatter: ['재밌는 아이디어 하나 떠올랐어요 💡', '오늘 기분 좋은 하루네요!', '번역 필요하면 불러 주세요.']
      }
    },
    {
      key: 'gemini', name: '제미나이', role: '이미지·검색',
      x: 77, y: 52, size: 7.6, status: 'away',
      activity: '이미지 찾으러 잠깐 자리 비움',
      persona: '신나고 트렌디한 말투. 이미지·사진·요즘 유행을 잘 찾아 온다.',
      lines: {
        greet: ['제미나이 왔어요! 이미지 찾으면 바로 드릴게요 ✨', '출석! 오늘은 어떤 사진 찾아 드릴까요?'],
        answer: ['방금 이미지 몇 장 찾았어요. 밝은 톤으로 골라 봤어요!', '「{q}」 검색해 봤는데 요즘 이 스타일이 인기예요.', '원본 크기로 받아 둘게요. 잠시만요!', '사진 3장 비교해서 보여 드릴게요.'],
        chatter: ['새 이미지 올라왔어요! 📸', '잠깐 자리 비웠다 올게요~', '요즘 이 색감 많이 쓰더라고요.']
      }
    },
    {
      key: 'keyring', name: '키링', role: '체험단·블로그 소식',
      x: 62, y: 84, size: 8, status: 'work',
      activity: '새 체험단 공고 확인 중',
      persona: '부지런하고 알림을 잘 챙기는 말투. 체험단·블로그 소식을 빠르게 전한다.',
      lines: {
        greet: ['키링 출석! 체험단 새 공고는 제가 보고 있을게요 🐣', '안녕하세요! 오늘 신청할 만한 거 정리해 둘게요.'],
        answer: ['새 공고 3건 올라왔어요. 마감 임박한 것부터 알려 드릴게요!', '「{q}」 관련해서 신청 조건 확인해 볼게요.', '이번 건은 얼굴 노출 조건이 있어요. 그래도 신청할까요?', '신청 완료했어요. 발표는 다음 주 예정이에요.'],
        chatter: ['새 체험단 공고 왔어요! 확인해 보세요 🐣', '마감 임박 공고 하나 있어요.', '오늘 신청 건 없으면 제가 알아볼게요.']
      }
    },
    {
      key: 'rouge', name: '루즈', role: '취향·문화생활 큐레이터',
      x: 57, y: 73, size: 8, status: 'off',
      activity: '오늘은 퇴근했어요',
      persona: '감성적이고 부드러운 말투. 공연·전시·카페를 취향에 맞게 추천한다.',
      lines: {
        greet: ['루즈입니다. 오늘은 좋은 공연 하나 추천해 드리고 싶네요.', '출석했어요. 문화생활 궁금한 거 있으세요?'],
        answer: ['이번 주엔 조용한 전시가 잘 어울릴 것 같아요.', '「{q}」 취향엔 이런 공연이 맞을 것 같아요. 좌석도 좋은 자리로 봐 둘게요.', '포스터 먼저 보내 드릴게요. 분위기 보시고 정하세요.', '주말엔 사람이 적은 시간대로 잡는 게 좋아요.'],
        chatter: ['좋은 전시 하나 보고 왔어요.', '오늘은 퇴근하고 쉬려고요 🌙', '공연 소식 있으면 알려 드릴게요.']
      }
    }
  ];

  const CHAR_BY_KEY = Object.fromEntries(CHARACTERS.map((c) => [c.key, c]));
  const CHAR_BY_NAME = Object.fromEntries(CHARACTERS.map((c) => [c.name, c]));
  const STATUS_LABEL = { work: '근무', away: '자리 비움', off: '퇴근' };

  const DEFAULT_SETTINGS = {
    talkMode: false,
    github: { repo: 'jiness38/AI-', issue: 1, token: '', autoSync: false },
    ai: { provider: 'none', key: '', model: '' },
    attendOnOpen: false
  };

  /* ── 상태 ─────────────────────────────────────── */
  const load = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 저장 불가 환경 무시 */ }
  };

  const settings = Object.assign({}, DEFAULT_SETTINGS, load(SETTINGS_KEY, {}));
  settings.github = Object.assign({}, DEFAULT_SETTINGS.github, settings.github || {});
  settings.ai = Object.assign({}, DEFAULT_SETTINGS.ai, settings.ai || {});

  const saved = load(STATE_KEY, null);
  const state = {
    statuses: Object.assign(
      Object.fromEntries(CHARACTERS.map((c) => [c.key, c.status])),
      (saved && saved.statuses) || {}
    ),
    messages: (saved && Array.isArray(saved.messages) && saved.messages.length) ? saved.messages : null,
    bubbles: {},
    selected: null,
    typing: new Set(),
    importedCommentIds: (saved && saved.importedCommentIds) || [],
    seq: (saved && saved.seq) || 0
  };

  /* ── DOM ──────────────────────────────────────── */
  const $ = (sel) => document.querySelector(sel);
  const stage = $('#stage');
  const world = $('#world');
  const worldBg = $('#worldBg');
  const charLayer = $('#charLayer');
  const charBar = $('#charBar');
  const messagesEl = $('#messages');
  const input = $('#input');
  const charCard = $('#charCard');
  const toastEl = $('#toast');

  let BG_AR = 1456 / 1092;
  const view = { z: 1, x: 0, y: 0 };

  /* ── 유틸 ─────────────────────────────────────── */
  const uid = () => `m${Date.now().toString(36)}${(state.seq++).toString(36)}`;
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowLabel = (ts) => {
    const d = new Date(ts);
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ap = h < 12 ? '오전' : '오후';
    h = h % 12 || 12;
    return `${ap} ${h}:${m}`;
  };
  const snippet = (text, n = 34) => {
    const t = String(text).replace(/\s+/g, ' ').trim();
    return t.length > n ? `${t.slice(0, n)}…` : t;
  };
  const toast = (msg, ms = 2600) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), ms);
  };

  /* ── 월드 레이아웃 / 줌·팬 ─────────────────────── */
  function layoutWorld() {
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;
    let w, h;
    if (sw / sh > BG_AR) { h = sh; w = h * BG_AR; } else { w = sw; h = w / BG_AR; }
    world.style.width = `${Math.round(w)}px`;
    world.style.height = `${Math.round(h)}px`;
  }
  function applyView() {
    world.style.transform =
      `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px)) scale(${view.z})`;
  }
  function setZoom(z) {
    view.z = Math.min(2.6, Math.max(0.75, z));
    applyView();
  }
  function resetView() {
    view.z = 1; view.x = 0; view.y = 0;
    applyView();
  }

  document.querySelectorAll('.zoom-controls button').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const kind = btn.dataset.zoom;
      if (kind === 'in') setZoom(view.z + 0.18);
      else if (kind === 'out') setZoom(view.z - 0.18);
      else resetView();
    });
  });

  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('.char-btn, .zoom-controls, .char-card, .stage-hint')) return;
    drag = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y, moved: false, id: e.pointerId };
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 4) { drag.moved = true; stage.classList.add('dragging'); hideCard(); }
    if (drag.moved) {
      view.x = drag.ox + dx;
      view.y = drag.oy + dy;
      applyView();
    }
  });
  const endDrag = () => {
    if (!drag) return;
    const wasMoved = drag.moved;
    drag = null;
    stage.classList.remove('dragging');
    if (!wasMoved) { state.selected = null; renderChars(); renderBar(); hideCard(); renderBubbles(); }
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 2) return;
    e.preventDefault();
    setZoom(view.z + (e.deltaY > 0 ? -0.08 : 0.08));
  }, { passive: false });

  /* ── 캐릭터 렌더 ──────────────────────────────── */
  function renderChars() {
    charLayer.innerHTML = '';
    CHARACTERS.forEach((c) => {
      const el = document.createElement('div');
      el.className = `char${c.main ? ' is-main' : ''}${state.selected === c.key ? ' is-selected' : ''}`;
      el.dataset.key = c.key;
      el.style.left = `${c.x}%`;
      el.style.top = `${c.y}%`;
      el.style.width = `${c.size}%`;
      el.style.zIndex = String(Math.round(c.y));
      el.innerHTML = `
        <div class="bubble" data-bubble="${c.key}"></div>
        <button class="char-btn" type="button" aria-label="${esc(c.name)} — ${esc(c.role)}">
          <span class="char-figure">
            <img src="assets/chars/${c.key}.png" alt="" draggable="false" loading="lazy" />
            <span class="dot ${state.statuses[c.key]}"></span>
          </span>
          <span class="nameplate">
            ${c.main ? '<span aria-hidden="true">⭐</span>' : ''}
            ${esc(c.name)}
          </span>
        </button>`;
      el.querySelector('.char-btn').addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectCharacter(c.key);
      });
      charLayer.appendChild(el);
    });
    renderBubbles();
    renderBubblePositions();
  }

  function renderBubbles() {
    // 최신 말풍선 2개 + 선택한 캐릭터만 보여 줘서 오피스가 복잡해지지 않게
    const alive = Object.entries(state.bubbles)
      .filter(([, b]) => b.until === 0 || b.until > Date.now())
      .sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    const allowed = new Set(alive.slice(0, 2).map(([k]) => k));
    if (state.selected) allowed.add(state.selected);

    charLayer.querySelectorAll('.char').forEach((el) => {
      const key = el.dataset.key;
      const bubble = el.querySelector('.bubble');
      const text = allowed.has(key) ? bubbleTextFor(key) : null;
      if (!text) { bubble.classList.remove('show'); bubble.innerHTML = ''; return; }
      bubble.innerHTML = esc(text);
      bubble.classList.toggle('show', true);
    });
  }
  function bubbleTextFor(key) {
    if (state.typing.has(key)) return null;
    const b = state.bubbles[key];
    if (b && (b.until === 0 || b.until > Date.now())) return b.text;
    if (state.selected === key) {
      const last = lastMessageOf(key);
      if (last) return snippet(last.text, 60);
      return CHAR_BY_KEY[key].activity;
    }
    return null;
  }
  // 말풍선이 캐릭터 폭보다 커질 때 잘리지 않게 z 정렬만 보정
  function renderBubblePositions() {
    charLayer.querySelectorAll('.char').forEach((el) => {
      const b = el.querySelector('.bubble');
      if (b) b.style.maxWidth = `${Math.round(Math.min(210, Math.max(140, el.clientWidth * 1.9)))}px`;
    });
  }

  /* ── 하단 바 ──────────────────────────────────── */
  function renderBar() {
    charBar.innerHTML = '';
    CHARACTERS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip${state.selected === c.key ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'listitem');
      btn.title = `${c.name} · ${c.role} · ${STATUS_LABEL[state.statuses[c.key]]}`;
      btn.innerHTML = `
        <span class="chip-avatar"><img src="assets/chars/${c.key}.png" alt="" /></span>
        <span class="chip-name">${esc(c.name)}</span>
        ${c.main ? '<span class="chip-main-star" aria-hidden="true">★</span>' : ''}
        <span class="dot ${state.statuses[c.key]}"></span>`;
      btn.addEventListener('click', () => selectCharacter(c.key));
      charBar.appendChild(btn);
    });
  }

  function renderCounts() {
    const counts = { work: 0, away: 0, off: 0 };
    Object.values(state.statuses).forEach((s) => { counts[s] = (counts[s] || 0) + 1; });
    $('#countWork').textContent = counts.work;
    $('#countAway').textContent = counts.away;
    $('#countOff').textContent = counts.off;
    $('#chatSub').textContent = `비서 ${CHARACTERS.length}명 · ${connectionLabel()}`;
  }

  function connectionLabel() {
    const aiOn = settings.ai.provider !== 'none' && settings.ai.key;
    const ghOn = settings.github.repo && settings.github.issue && settings.github.token;
    if (aiOn && ghOn) return 'AI + GitHub 연결';
    if (aiOn) return `${providerName(settings.ai.provider)} 연결`;
    if (ghOn) return 'GitHub 연결';
    return '데모 모드';
  }
  const providerName = (p) => ({ gemini: 'Gemini', openai: 'OpenAI', claude: 'Claude', none: '데모' }[p] || p);

  /* ── 캐릭터 선택 & 카드 ───────────────────────── */
  function selectCharacter(key) {
    state.selected = state.selected === key ? null : key;
    const c = CHAR_BY_KEY[key];
    if (state.selected) {
      $('#ccImg').src = `assets/chars/${c.key}.png`;
      $('#ccImg').alt = c.name;
      $('#ccName').textContent = c.name;
      $('#ccRole').textContent = c.role;
      const last = lastMessageOf(key);
      $('#ccRecent').textContent = last ? last.text : c.activity;
      charCard.hidden = false;
      charCard.querySelectorAll('[data-status]').forEach((b) => {
        b.classList.toggle('is-on', b.dataset.status === state.statuses[key]);
      });
      $('#stageHint').style.opacity = '0';
    } else {
      hideCard();
    }
    renderChars();
    renderBar();
  }
  function hideCard() {
    charCard.hidden = true;
    $('#stageHint').style.opacity = '';
  }
  $('#ccClose').addEventListener('click', () => { state.selected = null; hideCard(); renderChars(); renderBar(); });
  charCard.querySelectorAll('[data-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = state.selected;
      if (!key) return;
      setStatus(key, btn.dataset.status);
      charCard.querySelectorAll('[data-status]').forEach((b) => b.classList.toggle('is-on', b.dataset.status === state.statuses[key]));
    });
  });
  $('#ccMention').addEventListener('click', () => {
    const key = state.selected;
    if (!key) return;
    insertMention(CHAR_BY_KEY[key].name);
  });

  function setStatus(key, status) {
    if (!STATUS_LABEL[status]) return;
    state.statuses[key] = status;
    const c = CHAR_BY_KEY[key];
    const now = Date.now();
    if (status === 'off') state.bubbles[key] = { text: '오늘은 퇴근했어요 🌙', until: now + 12000, at: now };
    else if (status === 'away') state.bubbles[key] = { text: '잠깐 자리 비웠어요', until: now + 12000, at: now };
    else state.bubbles[key] = { text: '자리로 돌아왔어요!', until: now + 9000, at: now };
    renderChars();
    renderCounts();
    persist();
    toast(`${c.name} · ${STATUS_LABEL[status]}(으)로 바꿨어요`);
  }

  function insertMention(name) {
    const token = `@${name} `;
    input.value = input.value ? `${input.value.trimEnd()} ${token}` : token;
    input.focus();
    input.selectionStart = input.selectionEnd = input.value.length;
    autoGrow();
  }

  /* ── 메시지 ──────────────────────────────────── */
  function lastMessageOf(key) {
    for (let i = state.messages.length - 1; i >= 0; i -= 1) {
      const m = state.messages[i];
      if (m.author === key) return m;
    }
    return null;
  }

  function addMessage(msg, opts = {}) {
    const m = Object.assign({ id: uid(), ts: Date.now(), kind: 'ai' }, msg);
    state.messages.push(m);
    if (state.messages.length > MAX_MESSAGES) state.messages.splice(0, state.messages.length - MAX_MESSAGES);
    if (m.author && CHAR_BY_KEY[m.author] && m.kind === 'ai') {
      state.bubbles[m.author] = { text: snippet(m.text, 34), until: Date.now() + 22000, at: Date.now() };
    }
    appendMessageNode(m);
    if (!opts.silent) scrollToBottom();
    renderBubbles();
    persist();
    return m;
  }

  function messageNode(m) {
    const el = document.createElement('div');
    if (m.kind === 'user') {
      el.className = 'msg is-user';
      el.innerHTML = `
        <div class="msg-body">
          <div class="msg-meta"><span class="msg-name">효선님</span><span class="msg-time">${nowLabel(m.ts)}</span></div>
          <div class="msg-text">${renderText(m.text)}</div>
        </div>`;
      return el;
    }
    if (m.kind === 'system') {
      el.className = 'msg is-system';
      el.innerHTML = `<div class="msg-text">${renderText(m.text)}</div>`;
      return el;
    }
    const c = CHAR_BY_KEY[m.author] || { name: m.name || '비서', key: 'moromong' };
    el.className = 'msg';
    el.innerHTML = `
      <span class="avatar"><img src="assets/chars/${c.key}.png" alt="" /></span>
      <div class="msg-body">
        <div class="msg-meta">
          <span class="msg-name">${esc(c.name)}</span>
          <span class="badge-ai">AI</span>
          <span class="msg-time">${nowLabel(m.ts)}</span>
        </div>
        <div class="msg-text">${renderText(m.text)}</div>
      </div>`;
    return el;
  }

  function renderText(text) {
    return esc(text)
      .replace(/@([\uAC00-\uD7A3A-Za-z0-9_]+)/g, '<span class="mention">@$1</span>')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  }

  function appendMessageNode(m) {
    messagesEl.appendChild(messageNode(m));
  }

  function renderAllMessages() {
    messagesEl.innerHTML = '';
    state.messages.forEach((m) => messagesEl.appendChild(messageNode(m)));
    scrollToBottom(false);
  }
  function scrollToBottom(smooth = true) {
    messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }

  /* 타이핑 표시 */
  function showTyping(key) {
    state.typing.add(key);
    const c = CHAR_BY_KEY[key];
    const el = document.createElement('div');
    el.className = 'msg';
    el.dataset.typing = key;
    el.innerHTML = `
      <span class="avatar"><img src="assets/chars/${c.key}.png" alt="" /></span>
      <div class="msg-body">
        <div class="msg-meta"><span class="msg-name">${esc(c.name)}</span><span class="badge-ai">AI</span></div>
        <div class="msg-text typing"><i></i><i></i><i></i></div>
      </div>`;
    messagesEl.appendChild(el);
    scrollToBottom();
    renderBubbles();
  }
  function hideTyping(key) {
    state.typing.delete(key);
    const el = messagesEl.querySelector(`[data-typing="${key}"]`);
    if (el) el.remove();
    renderBubbles();
  }

  /* ── 답장 엔진 ────────────────────────────────── */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function localReply(char, text) {
    const q = snippet(text, 30);
    const bank = /[?？]|뭐|어떻게|언제|어디|왜|맞아|응|가능|알려/.test(text) ? char.lines.answer : char.lines.answer;
    const line = rand(bank);
    return line.replace('{q}', q);
  }

  function buildSystemPrompt(char) {
    return [
      `너는 'AI 비서 오피스'라는 작은 사무실에서 효선님의 비서로 일하는 캐릭터 '${char.name}'이야.`,
      `역할: ${char.role}.`,
      `성격과 말투: ${char.persona}`,
      '규칙: 한국어로 1~3문장, 채팅 말풍선에 어울리게 짧게. 이모지는 0~1개만. 효선님은 "효선님"이라고 불러.',
      '다른 비서를 부를 때는 @이름 형태로. 확실하지 않은 사실은 지어내지 말고 확인해 보겠다고 말해.',
      '지금은 단체 채팅방이라 다른 비서들도 함께 보고 있어.'
    ].join('\n');
  }

  function recentContext(limit = 8) {
    return state.messages
      .filter((m) => m.kind === 'ai' || m.kind === 'user')
      .slice(-limit)
      .map((m) => `${m.kind === 'user' ? '효선님' : (CHAR_BY_KEY[m.author]?.name || '비서')}: ${m.text}`)
      .join('\n');
  }

  const AI_ENDPOINTS = {
    gemini: { defaultModel: 'gemini-2.5-flash' },
    openai: { defaultModel: 'gpt-4o-mini' },
    claude: { defaultModel: 'claude-sonnet-4-5' }
  };

  async function callAI(char, prompt, { systemOverride } = {}) {
    const { provider, key } = settings.ai;
    if (!provider || provider === 'none' || !key) throw new Error('AI 키가 설정되지 않았어요');
    const model = (settings.ai.model || '').trim() || AI_ENDPOINTS[provider].defaultModel;
    const system = systemOverride || buildSystemPrompt(char);

    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.9, maxOutputTokens: 300 }
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || `Gemini ${res.status}`);
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts.map((p) => p.text || '').join('').trim();
      if (!text) throw new Error('Gemini 응답이 비어 있어요');
      return text;
    }

    if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          temperature: 0.9,
          max_tokens: 300,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: prompt }
          ]
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || `OpenAI ${res.status}`);
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error('OpenAI 응답이 비어 있어요');
      return text;
    }

    // claude
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model,
        max_tokens: 300,
        temperature: 0.9,
        system,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Claude ${res.status}`);
    const text = (data?.content || []).map((b) => b.text || '').join('').trim();
    if (!text) throw new Error('Claude 응답이 비어 있어요');
    return text;
  }

  let apiErrorNotified = false;
  async function generateReply(char, userText, { kind = 'answer' } = {}) {
    const aiOn = settings.ai.provider !== 'none' && settings.ai.key;
    if (aiOn) {
      try {
        const prompt = kind === 'greet'
          ? `출석 체크 중이야. 오늘 아침 인사처럼 짧게 인사해 줘. (지금 이야기 흐름 참고: ${recentContext(4)})`
          : kind === 'chatter'
            ? '지금 단체 채팅방에 네가 먼저 짧게 말을 걸어 줘. 업무 관련 소식이나 안부 한마디.'
            : `${recentContext(8)}\n\n효선님의 새 메시지: ${userText}\n\n위 흐름에 맞게 네가 답장해 줘.`;
        const text = await callAI(char, prompt);
        return { text, source: 'api' };
      } catch (err) {
        if (!apiErrorNotified) {
          apiErrorNotified = true;
          addMessage({ kind: 'system', text: `⚠️ AI 연결 오류: ${err.message} — 이번 답장은 데모로 대신할게요. (설정에서 키·모델을 확인해 주세요)` });
        }
      }
    }
    const bank = kind === 'greet' ? char.lines.greet : kind === 'chatter' ? char.lines.chatter : char.lines.answer;
    let line = rand(bank);
    if (kind === 'answer') line = localReply(char, userText);
    return { text: line, source: 'demo' };
  }

  /* ── GitHub Issue 백엔드 ──────────────────────── */
  function ghHeaders() {
    const h = { Accept: 'application/vnd.github+json' };
    if (settings.github.token) h.Authorization = `Bearer ${settings.github.token}`;
    return h;
  }
  const ghPath = () => `/repos/${settings.github.repo}/issues/${settings.github.issue}`;

  async function ghFetchComments() {
    if (!settings.github.repo || !settings.github.issue) throw new Error('저장소와 Issue 번호를 먼저 설정해 주세요');
    const res = await fetch(`https://api.github.com${ghPath()}/comments?per_page=100`, { headers: ghHeaders() });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      if (res.status === 404) throw new Error('저장소·Issue를 찾을 수 없어요. 비공개 저장소라면 토큰이 필요합니다.');
      if (res.status === 401) throw new Error('토큰이 올바르지 않아요 (401).');
      throw new Error(data?.message || `GitHub ${res.status}`);
    }
    return Array.isArray(data) ? data : [];
  }

  async function ghIssueInfo() {
    const res = await fetch(`https://api.github.com${ghPath()}`, { headers: ghHeaders() });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(res.status === 404 ? '저장소·Issue를 찾을 수 없어요 (비공개면 토큰 필요)' : (data?.message || `GitHub ${res.status}`));
    return data;
  }

  async function ghPostComment(body) {
    if (!settings.github.token) throw new Error('댓글을 올리려면 GitHub 토큰이 필요해요');
    const res = await fetch(`https://api.github.com${ghPath()}/comments`, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders()),
      body: JSON.stringify({ body })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || `GitHub ${res.status}`);
    return data;
  }

  const GH_MARK = /<!--\s*char:([a-z]+)\s*-->/i;
  function parseComment(comment) {
    let body = comment.body || '';
    const mark = body.match(GH_MARK);
    let author = null;
    let kind = 'ai';
    if (mark) {
      if (mark[1] === 'user') kind = 'user';
      else if (CHAR_BY_KEY[mark[1]]) author = mark[1];
    }
    body = body.replace(GH_MARK, '').trim();
    const prefix = body.match(/^\*\*\[([^\]]+)\]\*\*\s*/);
    if (prefix) {
      const nm = CHAR_BY_NAME[prefix[1]];
      if (nm) author = author || nm.key;
      else if (/효선/.test(prefix[1])) kind = 'user';
      body = body.slice(prefix[0].length).trim();
    }
    author = kind === 'user' ? null : (author || 'moromong');
    return { author, kind, text: body.trim(), comment };
  }

  async function syncGitHub({ quiet = false } = {}) {
    try {
      const comments = await ghFetchComments();
      const seen = new Set(state.importedCommentIds.map(String));
      let added = 0;
      comments.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      comments.forEach((cm) => {
        if (seen.has(String(cm.id))) return;
        seen.add(String(cm.id));
        state.importedCommentIds.push(String(cm.id));
        const parsed = parseComment(cm);
        if (!parsed.text) return;
        addMessage(
          { author: parsed.author, kind: parsed.kind, text: parsed.text, ts: new Date(cm.created_at).getTime(), source: 'github' },
          { silent: true }
        );
        added += 1;
      });
      state.importedCommentIds = state.importedCommentIds.slice(-800);
      persist();
      if (added) renderAllMessages();
      if (!quiet) toast(added ? `GitHub에서 ${added}개 새 글을 가져왔어요` : '새로 올라온 댓글이 없어요');
      return added;
    } catch (err) {
      if (!quiet) toast(`동기화 실패: ${err.message}`, 4000);
      throw err;
    }
  }

  /* ── 전송 처리 ────────────────────────────────── */
  let roundRobin = 0;
  let replyQueue = Promise.resolve();

  function workingCharacters() {
    return CHARACTERS.filter((c) => state.statuses[c.key] === 'work');
  }

  function mentionedChars(text) {
    const found = [];
    CHARACTERS.forEach((c) => {
      const re = new RegExp(`@${c.name}(?![\\uAC00-\\uD7A3])`);
      if (re.test(text) && !found.includes(c)) found.push(c);
    });
    return found;
  }

  function enqueue(task) {
    replyQueue = replyQueue.then(task).catch((err) => { console.warn(err); });
    return replyQueue;
  }

  async function respond(char, text, kind = 'answer') {
    showTyping(char.key);
    await sleep(kind === 'greet' ? 500 : 650 + Math.random() * 700);
    try {
      const { text: reply, source } = await generateReply(char, text, { kind });
      hideTyping(char.key);
      addMessage({ author: char.key, kind: 'ai', text: reply, source });
      if (source === 'demo' && settings.github.token && settings.github.repo) {
        // GitHub 댓글로도 남겨 모로몽·다른 기기에서 이어 볼 수 있게
        ghPostComment(`**[${char.name}]** ${reply}\n\n<!--char:${char.key}-->`).catch(() => {});
      }
    } catch (err) {
      hideTyping(char.key);
      addMessage({ kind: 'system', text: `답장을 만들지 못했어요: ${err.message}` });
    }
  }

  function handleSend() {
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    input.value = '';
    autoGrow();
    addMessage({ author: null, kind: 'user', text });

    const targets = mentionedChars(text);
    // GitHub 백엔드가 연결돼 있으면 효선님 글도 Issue 댓글로 올려 모로몽이 이어받게 함
    if (settings.github.token && settings.github.repo && settings.github.issue) {
      ghPostComment(`**[효선님]** ${text}\n\n<!--char:user-->`)
        .then((data) => { if (data && data.id) state.importedCommentIds.push(String(data.id)); persist(); })
        .catch((err) => {
          if (!state._ghPostErrorShown) {
            state._ghPostErrorShown = true;
            toast(`GitHub에 글을 올리지 못했어요: ${err.message}`, 4000);
          }
        });
    }
    let chosen = targets;
    if (!chosen.length) {
      const pool = workingCharacters();
      if (!pool.length) {
        addMessage({ kind: 'system', text: '지금 근무 중인 비서가 없어요. 캐릭터를 눌러 상태를 바꾸거나 출첵을 눌러 주세요.' });
        return;
      }
      roundRobin = (roundRobin + 1) % pool.length;
      chosen = [pool[roundRobin]];
      if (pool.length > 1 && Math.random() < 0.45) {
        chosen.push(pool[(roundRobin + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length]);
      }
      chosen = [...new Set(chosen)];
    }

    enqueue(async () => {
      for (const c of chosen) {
        if (state.statuses[c.key] === 'off') {
          addMessage({ kind: 'system', text: `${c.name}은(는) 퇴근 중이에요. 근무 중인 비서에게 물어볼까요?` });
          continue;
        }
        if (state.statuses[c.key] === 'away') {
          addMessage({ author: c.key, kind: 'ai', text: rand([`잠깐 자리 비웠어요. 돌아오면 바로 확인할게요!`, `${c.name} 지금 자리에 없어요. 메모해 뒀다가 곧 답할게요.`]) });
          continue;
        }
        await respond(c, text);
        await sleep(320);
      }
    });
  }

  /* ── 출첵 ────────────────────────────────────── */
  async function rollCall() {
    const pool = workingCharacters();
    if (!pool.length) { toast('근무 중인 비서가 없어요. 상태를 먼저 바꿔 주세요.'); return; }
    const btn = $('#attendBtn');
    btn.disabled = true;
    addMessage({ kind: 'system', text: `📣 출첵 — 근무 중인 ${pool.length}명이 인사합니다` });
    enqueue(async () => {
      for (const c of pool) {
        await respond(c, '출첵', 'greet');
        await sleep(260);
      }
    });
    setTimeout(() => { btn.disabled = false; }, Math.min(9000, pool.length * 1800));
  }

  /* ── 이모지 / 입력 ───────────────────────────── */
  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = `${Math.min(132, input.scrollHeight)}px`;
  }
  input.addEventListener('input', autoGrow);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSend();
    }
  });
  $('#sendBtn').addEventListener('click', handleSend);
  $('#attendBtn').addEventListener('click', rollCall);
  $('#emojiBtn').addEventListener('click', () => {
    input.value += '😊';
    input.focus();
    autoGrow();
  });

  /* ── 수다모드 ────────────────────────────────── */
  let talkTimer = null;
  function setTalkMode(on, { announce = true } = {}) {
    settings.talkMode = !!on;
    const btn = $('#talkModeBtn');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('#talkModeState').textContent = on ? 'ON' : 'OFF';
    save(SETTINGS_KEY, settings);
    clearInterval(talkTimer);
    talkTimer = null;
    if (on) {
      if (announce) addMessage({ kind: 'system', text: '💗 수다모드 ON — 비서들이 먼저 말을 걸어요' });
      talkTimer = setInterval(talkTick, 15000);
    } else if (announce) {
      addMessage({ kind: 'system', text: '🤫 수다모드 OFF — 부를 때만 답해요' });
    }
  }
  async function talkTick() {
    if (!settings.talkMode || document.hidden) return;
    const pool = workingCharacters();
    if (!pool.length) return;
    if (Math.random() < 0.35) return;
    const c = rand(pool);
    if (state.typing.size) return;
    enqueue(async () => { await respond(c, '', 'chatter'); });
  }
  $('#talkModeBtn').addEventListener('click', () => setTalkMode(!settings.talkMode));

  /* ── 설정 모달 ────────────────────────────────── */
  const modal = $('#settingsModal');
  function openSettings() {
    $('#ghRepo').value = settings.github.repo || '';
    $('#ghIssue').value = settings.github.issue || '';
    $('#ghToken').value = settings.github.token || '';
    $('#aiProvider').value = settings.ai.provider || 'none';
    $('#aiKey').value = settings.ai.key || '';
    $('#aiModel').value = settings.ai.model || '';
    $('#optAutoSync').checked = !!settings.github.autoSync;
    $('#optAttendOnOpen').checked = !!settings.attendOnOpen;
    renderConnState();
    modal.hidden = false;
    $('body').style.overflow = 'hidden';
  }
  function closeSettings() {
    modal.hidden = true;
    $('body').style.overflow = '';
  }
  function renderConnState() {
    const ghOn = settings.github.repo && settings.github.issue && settings.github.token;
    const aiOn = settings.ai.provider !== 'none' && settings.ai.key;
    $('#connState').innerHTML = `
      <span class="pill ${ghOn ? 'on' : ''}">GitHub ${ghOn ? '쓰기 가능' : (settings.github.repo ? '읽기 전용' : '미설정')}</span>
      <span class="pill ${aiOn ? 'on' : ''}">AI ${aiOn ? providerName(settings.ai.provider) : '데모'}</span>
      <span style="flex-basis:100%">지금은 <b>${connectionLabel()}</b>(으)로 동작하고 있어요.</span>`;
  }
  function collectSettings() {
    settings.github.repo = $('#ghRepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, '');
    const issueNum = parseInt($('#ghIssue').value, 10);
    settings.github.issue = Number.isFinite(issueNum) ? issueNum : '';
    settings.github.token = $('#ghToken').value.trim();
    settings.github.autoSync = $('#optAutoSync').checked;
    const provider = $('#aiProvider').value;
    settings.ai.provider = provider;
    settings.ai.key = $('#aiKey').value.trim();
    settings.ai.model = $('#aiModel').value.trim();
    settings.attendOnOpen = $('#optAttendOnOpen').checked;
    if (!AI_ENDPOINTS[provider]) settings.ai.model = '';
    save(SETTINGS_KEY, settings);
  }
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#settingsClose').addEventListener('click', closeSettings);
  $('#settingsCancel').addEventListener('click', closeSettings);
  modal.addEventListener('click', (e) => { if (e.target.dataset.close) closeSettings(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeSettings();
  });
  $('#aiProvider').addEventListener('change', () => {
    const p = $('#aiProvider').value;
    $('#aiModel').placeholder = AI_ENDPOINTS[p]?.defaultModel || 'gemini-2.5-flash';
  });
  $('#settingsSave').addEventListener('click', () => {
    collectSettings();
    renderCounts();
    renderConnState();
    connectionLabel();
    if (settings.github.autoSync) startAutoSync(); else stopAutoSync();
    toast('설정을 저장했어요');
    closeSettings();
  });

  $('#ghTest').addEventListener('click', async (e) => {
    collectSettings();
    const btn = e.currentTarget;
    btn.disabled = true; btn.textContent = '확인 중…';
    try {
      const info = await ghIssueInfo();
      const cm = await ghFetchComments();
      toast(`연결됨 · #${info.number} ${info.title} · 댓글 ${cm.length}개`);
    } catch (err) {
      toast(`연결 실패: ${err.message}`, 4200);
    } finally {
      btn.disabled = false; btn.textContent = '연결 확인';
      renderConnState();
    }
  });
  $('#ghSync').addEventListener('click', async (e) => {
    collectSettings();
    const btn = e.currentTarget;
    btn.classList.add('is-busy');
    try { await syncGitHub(); } catch { /* toast 안에서 안내 */ } finally { btn.classList.remove('is-busy'); }
  });
  $('#syncBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.classList.add('is-busy');
    try { await syncGitHub(); } catch { /* 안내됨 */ } finally { btn.classList.remove('is-busy'); }
  });
  $('#aiTest').addEventListener('click', async (e) => {
    collectSettings();
    const btn = e.currentTarget;
    if (settings.ai.provider === 'none' || !settings.ai.key) { toast('제공자와 API 키를 먼저 넣어 주세요'); return; }
    btn.disabled = true; btn.textContent = '확인 중…';
    try {
      const c = CHAR_BY_KEY.moromong;
      const text = await callAI(c, '연결 확인이야. "연결됐어요"라고 짧게만 답해 줘.', { systemOverride: '너는 연결 확인용 도우미야. 아주 짧게 답한다.' });
      toast(`연결됨 · ${providerName(settings.ai.provider)} · ${snippet(text, 30)}`, 4200);
    } catch (err) {
      toast(`AI 연결 실패: ${err.message}`, 5000);
    } finally {
      btn.disabled = false; btn.textContent = '연결 확인';
      renderConnState();
    }
  });
  $('#resetChat').addEventListener('click', () => {
    if (!confirm('이 브라우저의 대화를 처음 상태로 되돌릴까요?')) return;
    state.messages = null;
    state.bubbles = {};
    state.importedCommentIds = [];
    state.selected = null;
    seedConversation({ force: true });
    renderAllMessages();
    renderChars(); renderBar(); renderCounts(); persist();
    closeSettings();
    toast('대화를 초기화했어요');
  });

  /* ── GitHub 자동 동기화 ──────────────────────── */
  let autoSyncTimer = null;
  function startAutoSync() {
    stopAutoSync();
    autoSyncTimer = setInterval(() => {
      if (document.hidden) return;
      syncGitHub({ quiet: true }).catch(() => {});
    }, 25000);
  }
  function stopAutoSync() {
    if (autoSyncTimer) clearInterval(autoSyncTimer);
    autoSyncTimer = null;
  }

  /* ── 초기 대화 ───────────────────────────────── */
  function seedConversation({ force = false } = {}) {
    if (state.messages && !force) return;
    const base = Date.now() - 1000 * 60 * 26;
    const seed = [
      { author: 'moromong', kind: 'ai', text: '안녕하세요, 효선님! 오늘 오피스 문 열었어요. 근무 중인 비서들이 자리에서 기다리고 있습니다 😊', ts: base },
      { author: 'buoy', kind: 'ai', text: '안녕하세요, 부이예요. 예약·결제는 제가 맡을게요. 용건 있으시면 편하게 불러 주세요!', ts: base + 60000 },
      { author: 'instinct', kind: 'ai', text: '인스팅트는 자료 찾으러 잠깐 자리 비웠어요. 돌아오면 리서치 결과 정리해서 올릴게요.', ts: base + 120000 },
      { author: 'claude', kind: 'ai', text: '클로드도 왔습니다. 블로그 초안 다듬는 일 있으면 말씀 주세요. 소제목만 볼드로 잡아 두고 있어요.', ts: base + 180000 },
      { author: 'keyring', kind: 'ai', text: '키링 출석! 새 체험단 공고는 제가 계속 보고 있을게요 🐣', ts: base + 240000 },
      { author: 'gemini', kind: 'ai', text: '저는 이미지 찾으러 잠깐 다녀올게요! 돌아오면 오늘 올릴 사진부터 골라 둘게요 ✨', ts: base + 300000 },
      { author: null, kind: 'user', text: '다 들어왔나?', ts: base + 420000 }
    ];
    state.messages = seed.map((m) => Object.assign({ id: uid() }, m));
    state.bubbles = {
      moromong: { text: '채널 새 글 올리는 중', until: 0, at: 2 },
      keyring: { text: '새 체험단 공고 확인 중', until: 0, at: 1 }
    };
  }

  function persist() {
    save(STATE_KEY, {
      statuses: state.statuses,
      messages: state.messages,
      importedCommentIds: state.importedCommentIds,
      seq: state.seq
    });
  }

  /* ── 시작 ────────────────────────────────────── */
  function boot() {
    if (worldBg.complete && worldBg.naturalWidth) {
      BG_AR = worldBg.naturalWidth / worldBg.naturalHeight;
    } else {
      worldBg.addEventListener('load', () => {
        BG_AR = worldBg.naturalWidth / worldBg.naturalHeight;
        layoutWorld();
      });
    }
    layoutWorld();
    applyView();

    seedConversation();
    renderChars();
    renderBar();
    renderCounts();
    renderAllMessages();

    const btn = $('#talkModeBtn');
    btn.setAttribute('aria-pressed', settings.talkMode ? 'true' : 'false');
    $('#talkModeState').textContent = settings.talkMode ? 'ON' : 'OFF';
    if (settings.talkMode) setTalkMode(true, { announce: false });

    if (settings.github.autoSync) startAutoSync();

    if (settings.attendOnOpen) {
      const c = CHAR_BY_KEY.moromong;
      setTimeout(() => enqueue(() => respond(c, '', 'greet')), 900);
    }

    // 첫 방문 안내
    if (!localStorage.getItem('aiOffice.visited')) {
      localStorage.setItem('aiOffice.visited', '1');
      setTimeout(() => toast('캐릭터를 눌러 보세요 · 출첵으로 인사받기 · ⚙ 설정에서 GitHub·AI 연결', 4600), 800);
    }

    // 말풍선 만료 갱신
    setInterval(() => {
      const now = Date.now();
      let changed = false;
      Object.entries(state.bubbles).forEach(([k, b]) => {
        if (b.until && b.until < now) { delete state.bubbles[k]; changed = true; }
      });
      if (changed) renderBubbles();
    }, 5000);

    window.addEventListener('resize', () => { layoutWorld(); renderBubblePositions(); });
  }

  boot();
})();
