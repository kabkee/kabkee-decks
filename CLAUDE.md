# kabkee-decks — 작업 규칙

슬라이드·리포트 정적 사이트. 운영 주소 <https://kabkee-decks.netlify.app>
(색인 전면 차단 — `netlify.toml` 의 `X-Robots-Tag`. 공개용은 kabkee.github.io 블로그로)

## 구조

| 경로 | 무엇 |
|---|---|
| `index.html` | 홈 겸 **카드 원본**. `#source > section[data-cat]` 안의 `a.deck-card` 를 스크립트가 읽어 홈·전체 목록·📦 아카이브를 그린다 |
| `weekly-reports/*.md → .html` | marp 덱. `./build-marp.sh` 로 빌드(테마 `themes/clean.css`·`look360.css` 는 **이미 밝다**) |
| `reports/*.html` | 리포트·검수 도구 페이지(대개 단일 파일) |
| `reports/_assets/` | 리포트 **공통 테마**(아래) |
| `netlify/functions/` | 아카이브·코멘트·검수 피드백 API(Netlify Blobs) |
| `scripts/` | `build-dist.sh`(배포본 생성) · `deploy.sh`(배포) · `serve.py`(로컬, netlify rewrite 적용) |

배포: `./scripts/deploy.sh "메시지"` · 로컬 확인: `./serve.sh 8088` 뒤 `http://127.0.0.1:8088`
(Netlify CLI 직접 호출은 `claude_works/rules/scripts.md` §Netlify CLI 를 따를 것 — AI 가 맨손으로 부르면 좀비가 쌓인다)

## ⭐ 테마는 «밝게» 가 기본 (2026-11-27 오너 결정)

새로 만드는 `reports/*.html` 은 밝은 테마로 만든다. 색을 직접 박지 말고 공통 재료를 쓴다:

```html
<link rel="stylesheet" href="/reports/_assets/report-light.css">
<script src="/reports/_assets/report-theme.js" defer></script>
```

- 본보기: `/reports/_assets/theme-example.html` (변수·표·상자·버튼 한 장에 다 있음)
- 색은 `var(--bg) · var(--panel) · var(--tx) · var(--dim) · var(--line) · var(--accent)` 등으로. 그래야 우상단 **밝게/어둡게/시스템** 토글이 먹고, 선택이 사이트 전체에 공유된다. 선택이 없으면 **밝게**
- 🚫 공통 css/js 를 `themes/` 에 두지 말 것 — `build-dist.sh` 허용 목록에서 빠져 배포되지 않는다(`reports/_assets/` 는 배포됨)
- 예외: 사진·영상 **화질을 눈으로 비교**하는 페이지는 어둡게 둔다(배경이 밝으면 체감 화질이 달라진다)
- **기존 페이지는 건드리지 않는다**(오너 지시). 어두운 옛 페이지가 섞여 있는 건 그대로 둔다

## ⭐ 분류는 index.html 의 카테고리 섹션으로만

- 자료를 묶어 보여 달라는 요청 = `index.html` 에 **섹션(`data-cat`) + 카드** 를 쓰라는 뜻이다.
  🚫 **별도 허브·목록 페이지를 새로 만들지 말 것** — index 카드와 영구 중복이고 손갱신이라 바로 갈라진다
  (폐기 사례: `/reports/review` 「검수 세션 허브」 — 2026-11-27 삭제, `/#/list?cat=judge` 로 301)
- 오너 판정이 막고 있는 자료는 `data-cat="judge"` 「🔴 판정 필요 · 오너 결정 대기」 섹션에 카드로 넣는다.
  판정이 끝나면 원래 카테고리로 되돌리거나 📦 아카이브로 보낸다
- 새 덱·리포트는 해당 섹션 **맨 위**에 `a.deck-card` 로 추가(날짜·제목·meta·tag). 화면 정렬은 날짜순 자동

## 주소(netlify.toml)

- 날짜 파일명 대신 고정 주소를 rewrite(`status = 200`)로 공유한다
- 장소 글 버전 페이지는 **`/reports/place-scores/*` 한 갈래 아래 탭으로만** 늘린다(v1~v3 보관 · v4 · v4-opus · v4-report · v4-all).
  최상위 `/reports/xxx` 를 새로 파지 말 것(폐기: `/reports/content-v4` → `v4-report` 301)
- 🚫 **html 파일과 같은 이름의 폴더를 만들지 말 것** — pretty URL 이 충돌해 「배포는 성공인데 다른 화면」이 된다(2026-11-13 실측)

## 함정

- **카드의 `href` 를 바꾸면 그 덱의 📦 아카이브 상태가 풀린다.** 아카이브 id = href 정규화값이고 같은 규칙이 `index.html` 의 `cardId()` 와 `netlify/functions/archive.mjs` 양쪽에 있다 — 고칠 땐 둘 다
- **이 저장소는 여러 Claude 세션이 동시에 커밋한다**(2026-11-27 실측: 커밋 간격 56초, 한쪽이 지운 파일이 되살아남). 편집·커밋 직전에 `git log` 를 다시 볼 것
- 덱에 스크린샷 클릭 확대·코멘트를 손으로 복붙하지 말 것 — `build-marp.sh` 가 `scripts/inject-lightbox.mjs`·`inject-comments.mjs` 로 주입한다
