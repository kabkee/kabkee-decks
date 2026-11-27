---
marp: true
theme: clean
paginate: true
title: 번역 오역 전수 검사 — 심각 2,601건 직접 수정 (IND-9870)
---

<!-- _class: cover -->
<!-- _paginate: false -->

# 번역 오역 전수 검사

## 장소 소개문 100% · 국내 지명 100% — 심각 오역은 레거시 운영 DB 까지 직접 고쳤습니다

<hr>

Indyspot AI Corp &nbsp;·&nbsp; 2026-11-27 &nbsp;·&nbsp; IND-9870 &nbsp;·&nbsp; https://kabkee-decks.netlify.app/reports/translation-review

---

<!-- _class: agenda -->

## 요약 — 10% 표본에서 <span class="hl-green">100% 전수</span>로 넓혔고, 심각은 고쳤습니다

<div class="cols">
<div class="col">

### 🔍 검사 범위
- 장소 번역 **1,904행** (플랫폼 1,786 + 레거시 118) · **1,796,991자**
- 국내 지명 **2,343개 노드** × 8개 언어 = 18,744칸
- 11-25: 장소 행 9% · 문자 24% (본문을 2,600자에서 자름) → **자르지 않음**

### 🔑 찾은 것
- 장소 **4,852건** — 심각 1,596 · 보통 2,415 · 참고 841
- 지명 **2,565건** — 심각 1,010 · 보통 1,274 · 참고 281

</div>
<div class="col">

### ✅ 고친 것 (심각 · 교차검증 확정)
- 플랫폼 dev 장소 번역 **1,505곳**
- <span class="hl-red">레거시 운영 DB</span> **109곳** (행 32개)
- 국내 지명 **1,009칸**

### 🔲 남은 것
- 심각 확정 중 자동 치환 조건을 못 맞춘 것 **87건** → 검수 페이지 «수동 검토»
- 보통·참고는 고치지 않았습니다 → 검수 페이지에서 피드백
- 교차검증에서 기각된 지적 14건 (목록엔 남김)

</div>
</div>

---

## 🔖 작업 순서 — 백업 → 전수 감사 → 교차 검증 → 수정 → 보존

| 단계 | 한 일 | 좌표 |
|---|---|---|
| ① 백업 | 레거시 RDS `look360_place_multilang`·`look360_place` + dev `l3_place_i18n`·`l3_place` 덤프 | 서버 `~/backup-ind9870-20261127-100921/` · 로컬 `.artifacts/IND-9870/backup/full-audit-20261127-100921/` |
| ② 전수 감사 | 원문↔번역 쌍으로 5필드 전부 · 220배치 + 지명 34배치 | `scripts/ind9870-full-audit.mjs` · `ind9870-area-full-audit.mjs` |
| ③ 교차 검증 | «반박하는 쪽» 두 번째 감수자가 심각 후보를 재판정 · 치환 문구 보정 | `scripts/ind9870-full-verify.mjs` |
| ④ 수정 | 문구 단위 치환 · 읽을 때 해시가 같을 때만 UPDATE | `scripts/ind9870-full-apply.mjs` · `ind9870-area-apply.mjs` |
| ⑤ 보존 | git 추적 원장 + 재마이그 체크리스트 등록 | `database-migration/i18n-corrections/` |

---

## 🔖 장소 소개문 — 이렇게 고쳤습니다

| 장소 | 원문 | 기존 번역 | 고친 번역 |
|---|---|---|---|
| 한국영상대학교 (us) | 교외 21종의 장학금 | `21 types of scholarships in the suburbs` | `21 types of off-campus scholarships` |
| 안산어촌민속박물관 (us) | 대부도 탄도항 부근 … 연건평 2,569㎡ | `near Tando Port in Yeongeon-pyeong with` | `near Tando Port on Daebudo, with a total floor…` |
| [경기관광공사]창룡문 (us) | 총안 14개가 나 있다 | `has a total of 14 plans that can target` | `has 14 gun embrasures that can target` |
| 인제대학교(서울캠퍼스) (us) | '인술제세, 인덕제세' | `“the art system, the induction system,”` | `“Insul Jese, Indeok Jese,”` |
| [서울관광재단]청계천 (us) | 1958년 6월부터 복개공사에 착수 | `and restoration work began in June 1958` | `and work to cover the stream began in June 195…` |
| [경기관광공사]국립수목원 (de) | 1997년부터 삼림욕장을 폐쇄하였으며 | `wurde der Waldstrand 1997 geschlossen` | `wurde der Waldbadepark 1997 geschlossen` |
| 2026 서울국제불교박람회 (de) | 공(空)을 놀이처럼 즐기고 | `den Ball (Himmel) als Spiel genießen` | `die Leere (Śūnyatā) wie ein Spiel genießen` |

심각 확정 1,592건: 동음이의 오독 623 · 고유명사 뜻번역 364 · 의미 왜곡 279 · 사실·숫자 오류 189 · 원문에 없는 내용 60
언어별: `us` 1302 · `jp` 128 · `cn` 76 · `es` 26 · `ru` 23 · `th` 19

---

## 🔖 국내 지명 — 이름을 «뜻으로» 번역한 것

| 지명 (경로) | 언어 | 기존 | 고친 표기 |
|---|---|---|---|
| 강원도 > 강릉시 > 강동면 > 정동진리 | en | `Jeongdong truth` | `Jeongdongjin-ri` |
| 강원도 > 강릉시 > 성산면 > 어흘리 | en | `Ow` | `Eoheul-ri` |
| 강원도 > 강릉시 > 왕산면 > 대기리 | en | `Waiting` | `Daegi-ri` |
| 강원도 > 강릉시 > 주문진읍 > 삼교리 | en | `Three Doctrines` | `Samgyo-ri` |
| 강원도 > 동해시 > 묵호진동 | en | `Mukho vibration` | `Mukhojin-dong` |
| 강원도 > 원주시 > 소초면 | en | `Socho noodles` | `Socho-myeon` |
| 강원도 > 원주시 > 지정면 | en | `Designated side` | `Jijeong-myeon` |
| 강원도 > 원주시 > 원동 | en | `impetus` | `Won-dong` |

11-25 감사는 1차 필터 295개 중 16개만 판정했고 필터가 `ja·zh·ru·th` 단독 오역을 못 잡았습니다. 이번엔 **2,343개 노드 × 8개 언어 전부**를 봤습니다.

---

## 🔖 재마이그에서 사라지지 않게

<div class="cols">
<div class="col">

### 레거시 수기 번역 (118행)
- **레거시 운영 DB 를 직접 고쳤습니다** ⇒ 재마이그가 다시 복사해도 교정본이 옵니다
- 레거시 서비스(look360.kr) 화면도 함께 고쳐집니다
- dev 에서만 고친 11-25 표기 복원은 원장의 `legacy_before` 로 되돌립니다

</div>
<div class="col">

### 플랫폼 기계 번역 (약 1,670행) · 지명
- 레거시에 없어 **재마이그로 사라지고**, AWS 재번역 때 같은 오역이 다시 생깁니다
- git 추적 원장에 **dev 전 행 스냅샷**을 남겼습니다 — `place-i18n-IND-9870.jsonl` · `area-i18n-IND-9870.jsonl`
- `reapply.cjs` 를 `CLEAN_REMIGRATION_CHECKLIST.md` 에 넣었습니다 · 한국어 원문이 같을 때만 적용
- 🔑 클린 재마이그 직후 상태를 흉내 낸 DB 로 리허설했습니다

</div>
</div>

---

## 🔖 검수 페이지 — 모든 지적을 보고 피드백을 남깁니다

- **기존 번역 · 안내 문구 · 원문 · 권장 번역**을 한 줄에 보여 줍니다 (문맥 발췌 포함)
- 심각도 · 언어 · 분류 · 검증 · 반영 상태 · 출처 · 피드백 상태로 **필터**, 심각도·장소·언어·분류·반영·최근 피드백으로 **정렬**
- 항목마다 **승인 / 수정 필요 / 보류 / 기각** + 코멘트 + 대안 번역 → 서버(`/api/review`)에 저장되고 모두가 같은 상태를 봅니다
- 기록은 덮어쓰지 않고 이력으로 쌓입니다 · 현재 필터 결과를 **CSV** 로 받을 수 있습니다
- 🔑 «수정 필요» 피드백은 다음 반영 때 `ind9870-full-apply.mjs` 로 dev·레거시에 넣고 원장을 갱신합니다

---

<!-- _class: closing -->
<!-- _paginate: false -->

## 다음

⚠️ 이번 범위는 **장소 소개문과 국내 지명**입니다. 핫스팟 이름(`…pano_hotspot_auto_i18n` 36만 행)·게시판·VR 콘텐츠 번역은 아직 보지 않았습니다.

<div class="links">
<a href="https://kabkee-decks.netlify.app/reports/translation-review">검수 페이지 — 필터·정렬·피드백</a>
<a href="https://kabkee-main.tailfe017f.ts.net:8443/IND/issues/IND-9870">IND-9870</a>
</div>

Indyspot AI Corp &nbsp;·&nbsp; 2026-11-27
