/* 밝게 / 어둡게 토글 — 기본값은 «밝게» (2026-11-27 오너 결정)
 *
 * 쓰는 법: <script src="/reports/_assets/report-theme.js" defer></script>
 *          report-light.css 와 같이 쓴다(색을 var(--bg) 등으로 써야 전환된다).
 *
 * 고른 값은 localStorage 에 저장돼 이 사이트의 모든 페이지가 같이 따라간다.
 * 선택이 없으면 시스템 설정이 아니라 «밝게» 로 간다 — 오너 지시.
 */
(() => {
  const KEY = 'kabkee-decks.theme';   // 'light' | 'dark' | 'system'
  const read = () => { try { return localStorage.getItem(KEY) || 'light'; } catch { return 'light'; } };
  const systemDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  const effective = (m) => (m === 'system' ? (systemDark() ? 'dark' : 'light') : m);

  function paint(mode) {
    document.documentElement.dataset.theme = effective(mode);
  }

  // 1) 깜빡임 방지 — DOM 이 그려지기 전에 먼저 칠한다
  let mode = read();
  paint(mode);

  // 2) 토글 버튼
  const LABEL = { light: '☀️ 밝게', dark: '🌙 어둡게', system: '💻 시스템' };
  const NEXT = { light: 'dark', dark: 'system', system: 'light' };

  function mount() {
    if (document.querySelector('.theme-toggle')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-toggle';
    b.title = '밝게 → 어둡게 → 시스템 설정 순으로 바뀐다 (이 사이트 전체에 적용)';
    b.style.cssText = [
      'position:fixed', 'top:10px', 'right:12px', 'z-index:9999',
      'font:600 12px/1 -apple-system,"Pretendard","Noto Sans KR",sans-serif',
      'padding:7px 11px', 'border-radius:999px', 'cursor:pointer',
      'border:1px solid var(--line,#e3e6eb)', 'background:var(--panel,#fff)',
      'color:var(--tx,#1f2430)', 'box-shadow:0 1px 3px rgba(16,24,40,.12)', 'opacity:.85',
    ].join(';');
    b.addEventListener('mouseenter', () => { b.style.opacity = '1'; });
    b.addEventListener('mouseleave', () => { b.style.opacity = '.85'; });
    b.addEventListener('click', () => {
      mode = NEXT[mode] || 'light';
      try { localStorage.setItem(KEY, mode); } catch {}
      paint(mode);
      b.textContent = LABEL[mode];
    });
    b.textContent = LABEL[mode];
    document.body.append(b);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  // 3) 시스템 설정을 고른 상태에서 OS 다크모드가 바뀌면 따라간다
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (mode === 'system') paint(mode); });

  // 4) 다른 탭에서 바꿔도 맞춘다
  addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    mode = e.newValue;
    paint(mode);
    const b = document.querySelector('.theme-toggle');
    if (b) b.textContent = LABEL[mode];
  });
})();
