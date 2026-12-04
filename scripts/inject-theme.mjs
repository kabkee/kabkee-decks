#!/usr/bin/env node
/**
 * 밝게/어둡게 토글을 marp 덱 html 에 주입한다 (opt-in · 2026-12-04 오너 요청).
 *
 * 왜: reports/*.html 리포트는 report-theme.js 로 밝게/어둡게를 고를 수 있는데 marp 덱은 clean 테마(밝게) 고정이었다.
 *     오너가 «테마가 바뀌는 게 좋다 · 슬라이드 형태로» 를 요청해 덱에도 같은 토글을 붙인다.
 *
 * opt-in: 같은 이름의 .md 프런트매터에 `themeToggle: true` 가 있을 때만 주입한다.
 *         기존 덱은 건드리지 않는다(kabkee-decks CLAUDE.md «기존 페이지는 건드리지 않는다»).
 *
 * 하는 일: ① 어둡게일 때 clean 테마 변수·고정색을 덮어쓰는 <style data-deck-theme> ② 사이트 공통 토글
 *          /reports/_assets/report-theme.js 를 <script data-deck-theme> 로 로드. 선택값은 사이트 전체가 공유한다.
 *          이미 있으면 갈아끼운다(재빌드 안전).
 *
 * 사용법: node scripts/inject-theme.mjs <html> [...]   (build-marp.sh 가 빌드 직후 자동으로 부른다)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

// 선택자 우선순위: marp(bespoke) 는 테마 css 를 `div#\:\$p > svg > foreignObject > section …` (id 1개) 로 감싼다.
// 같은 경로 앞에 `html[data-theme="dark"]` 를 붙여 한 단계 더 구체적으로 만들어 이긴다.
// 🔴 `div.marpit` 으로 쓰면 bespoke 출력에 그 클래스가 없어 아무것도 안 바뀐다(2026-12-04 실측).
const D = 'html[data-theme="dark"] div#\\:\\$p > svg > foreignObject > section';
const CSS = `
html[data-theme="dark"] body { background: #0b1020; }
${D} {
  --ink: #E0E7FF; --ink-2: #C7D2FE; --body: #CBD5E1; --muted: #94A3B8;
  --accent: #818CF8; --accent-l: #6366F1; --accent-bg: #1E1B4B;
  --line: #334155; --surface: #172033; --white: #0F172A;
  background: var(--white); color: var(--body);
}
${D} th { background: #1E1B4B; color: #E0E7FF; }
${D} pre { background: #111827; color: #E5E7EB; border-color: #334155; }
${D} .badge-new { background: #14321f; color: #86efac; }
${D} .hl-blue  { background: #1e3a5f; color: #bfdbfe; }
${D} .hl-green { background: #14321f; color: #86efac; }
${D} .hl-red   { background: #3b1518; color: #fca5a5; }
${D} .hl-amber { background: #3a2c10; color: #fcd34d; }
${D} .hl-teal  { background: #0f2f2c; color: #5eead4; }
${D} .hl-gray  { color: #CBD5E1; }
${D}.cover, ${D}.closing { background: #070b18; }
`.trim();

const BLOCK = `<style data-deck-theme>\n${CSS}\n</style>\n<script data-deck-theme src="/reports/_assets/report-theme.js" defer></script>\n`;

const files = process.argv.slice(2);
if (!files.length) { console.error('사용법: node scripts/inject-theme.mjs <html> [...]'); process.exit(1); }

for (const f of files) {
  const md = f.replace(/\.html$/, '.md');
  const front = existsSync(md) ? (readFileSync(md, 'utf8').match(/^---\n([\s\S]*?)\n---/) || [, ''])[1] : '';
  let html = readFileSync(f, 'utf8');
  html = html.replace(/<style data-deck-theme>[\s\S]*?<\/style>\n?/g, '').replace(/<script data-deck-theme[^>]*><\/script>\n?/g, '');
  if (!/^themeToggle:\s*true\s*$/m.test(front)) { writeFileSync(f, html); continue; }
  if (!html.includes('</head>')) { console.error(`❌ ${f} — </head> 를 찾을 수 없습니다`); process.exit(1); }
  html = html.replace('</head>', `${BLOCK}</head>`);
  writeFileSync(f, html);
  console.log(`🌓 ${f} — 밝게/어둡게 토글 주입`);
}
