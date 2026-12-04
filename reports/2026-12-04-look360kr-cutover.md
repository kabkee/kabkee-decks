---
marp: true
theme: clean
paginate: true
themeToggle: true
title: look360.kr 전환 — 배포 시나리오 · 전환 시나리오 · 인프라 구조 (2026-12-04)
---

<style>
/* 코드 블록 안 줄마다 인라인 code 상자가 그려지지 않게 */
section pre code { background: none; border: 0; padding: 0; color: inherit; }
section pre { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 14px 18px; font-size: 17px; line-height: 1.5; }
</style>

<!-- _class: cover -->
<!-- _paginate: false -->

# look360.kr 전환

## 배포 시나리오 · 전환 시나리오 · 인프라 구조

<hr>

목표일 2027-01-01 &nbsp;·&nbsp; IND-10334 &nbsp;·&nbsp; 2026-12-04 기준

---

<!-- _class: agenda -->

## 이 자료에서 보여드릴 것

<div class="cols">
<div class="col">

### 개발사항 공유
- ① 브랜치별 자동 배포 구조
- ② 전환 후 look360.kr 라우팅
- ③ 인프라 신설·변경·유지
- ④ 전환 단계 W1~W6
- ⑤ 전환 당일 runbook · 롤백

</div>
<div class="col">

### 안건 결정
- ⑥ 전환 전 오너 결정 K1~K8
- ⑦ 새 제안 — «새 서비스 체험하기» 서브도메인

### 핵심 한 줄
- <span class="hl-green">배포는 레거시 서버를 건드리지 않습니다</span>
- <span class="hl-blue">전환 = 운영 CloudFront 경로 분기 1회 변경</span>

</div>
</div>

---

## 한눈에 보기 — 지금과 전환 후

<div class="cols">
<div class="col">

### 지금 (전환 전)
- **look360.kr** = 레거시 PHP 전체판 (EC2 · S3 Files · 레거시 RDS)
- **beta.look360.co.kr** = 플랫폼 내부 검수판 (S3 + CloudFront · 로그인 게이트)
- **:5174** = 개발 서버 (Vite dev — 빌드본이 아니라 속도 판단에 쓰지 않음)
- 공개판 파이프라인은 준비됐지만 저장소 변수가 비어 있어 **배포가 멈추게** 되어 있음

</div>
<div class="col">

### 전환 후
- **look360.kr** = 플랫폼 공개판 (마켓 숨김)
- `/vr/embed/*` = 레거시가 계속 응답 (고객사 화면 그대로)
- `/place/*` → 301 검색 · `/comparison/*` → 410
- 레거시 admin = `origin.look360.kr` (CloudFront + 사무실 IP 2개만)
- 운영 BE = AWS 신설 (ECS Fargate + ALB + 운영 RDS)

</div>
</div>

> 🔑 전환은 **DNS 변경이 아닙니다.** 기존 운영 CloudFront(`E134ZI2PZY55NN`)의 경로 분기를 **한 번에** 바꾸고, 되돌리기는 «설정 스냅샷 복원 1회»입니다.

---

<!-- _class: sec -->

<span class="sec-num">Section 01</span>

## 개발사항 공유

배포 구조 → 라우팅 → 인프라 → 단계 → 당일 runbook

---

## ① 배포 시나리오 — 브랜치 3단 자동 배포 <span class="badge-date">D9 · D12</span>

| 브랜치 | 누가 보나 | 배포 방식 | 배포 대상 |
|---|---|---|---|
| `paperclip` | 개발 (유일한 개발 브랜치) | PM2 Vite dev 서버가 바로 반영 | `:5174` · 마켓 표시 |
| `beta` | 내부 검수자 | push → `deploy-beta.yml` 자동 빌드·배포 | `beta.look360.co.kr` · CF `E339MOTG0IBADG` · 마켓 숨김 |
| `main` | 사용자 (공개판) | push → `deploy-public.yml` 자동 빌드·배포 | 공개판 버킷·배포 (W4 생성 · 저장소 변수로만 주입) |

- 승격은 항상 `paperclip` → `beta` → `main` **fast-forward**. 코드는 같고 차이는 빌드 플래그 `VITE_FEATURE_MARKET` 뿐입니다.
- <span class="hl-green">원칙</span> 두 워크플로 모두 **S3 업로드 + 자기 CloudFront 무효화**만 합니다. 레거시 EC2·look360.kr 운영 CloudFront 를 바꾸는 단계는 없습니다(워크플로 원문 확인). 공개판 워크플로는 beta 버킷·배포 ID 가 들어오면 첫 단계에서 멈춥니다.

---

## ① 배포 시나리오 — 주의할 점 2가지 <span class="badge-date">12/04</span>

<div class="cols">
<div class="col">

### <span class="hl-amber">paperclip 커밋 ≠ beta 반영</span>
- 12-04 21:14 부터 beta 배포 트리거가 `paperclip` → **`beta` 브랜치**로 바뀌었습니다 (IND-10409)
- 개발 브랜치에 커밋해도 beta 에는 **자동으로 올라가지 않습니다**
- 검수하려면 `paperclip` → `beta` 로 따로 올립니다

</div>
<div class="col">

### <span class="hl-red">main push = 공개판 배포</span>
- 지금은 공개판 저장소 변수 3개가 비어 있어 Guard 단계에서 멈춥니다 (12-04 run `47333540148` 정상 실패)
- W4 에서 변수를 채운 뒤에는 **`main` push 하는 순간 look360.kr 공개판으로 배포**됩니다
- beta 를 올릴 때 `main` 을 같이 밀지 않습니다

</div>
</div>

---

## ② 전환 후 look360.kr 라우팅 <span class="badge-date">운영 CF E134ZI2PZY55NN</span>

```text
look360.kr  (WAF · 인증서 · 별칭은 운영 값 유지)
├─ /vr/embed/*  + 레거시 리소스(접두사 기반)  → 레거시 (EC2 · 레거시 RDS)   ← 고객사 embed 그대로
├─ /legacy_files/*                            → look360-v1-files (레거시 파일)
├─ /files/*                                   → 플랫폼 스토리지 먼저 → 없으면 레거시 폴백
├─ /api/* · /files/view360-xml/* · /sitemap…  → 운영 BE (신설)
├─ /place/*                                   → 301 /search?q={장소명}   (D13)
├─ /comparison/*                              → 410
└─ 그 외 전부                                  → 플랫폼 공개판 FE (자산은 /_l3/ 접두사)
```

- **경로 충돌 회피**: 새 FE 자산을 `/_l3/` 로 옮겼고, 레거시 behavior 는 확장자 패턴(`/*.js`)을 버리고 **접두사 기반**(`/layouts/*`, `/modules/*` …)으로 다시 짭니다.
- **레거시 링크 매핑**: `/vr/{장소}/{투어}/{장면}` → `/vr/{domain}/{장면}`(장면 번호 보존) · KVS 16,820키로 변환합니다.

---

## ③ 인프라 구조 변경 — 무엇을 만들고 무엇을 유지하나

| 영역 | 변경 | 비고 |
|---|---|---|
| client FE 공개판 | <span class="hl-blue">신설</span> S3 + OAC + 저장소 변수 3개 | `PUBLIC_S3_BUCKET` · `PUBLIC_CF_DISTRIBUTION_ID` · `PUBLIC_AWS_ROLE_ARN` |
| 운영 CloudFront | <span class="hl-amber">변경</span> behavior·오리진·함수를 리허설과 같게(한 번에) | 리허설 `E36VXJBFDQ2X4L` 로 검증 · 차이표 58행 |
| 엣지 함수 | <span class="hl-blue">신설</span> CF Function 4 · KVS · Lambda@Edge 2 (`l3-*`) | 기존 운영 함수는 지우지 않음(롤백용) |
| 버킷 정책 | <span class="hl-amber">추가</span> 공개판 배포 ARN 허용 | 플랫폼 스토리지 · `look360-v1-files` · `indyspot-projects-storage` |
| 운영 BE | <span class="hl-blue">신설</span> ECS Fargate + ALB | IND-10340 · **전환의 임계 경로** |
| DB | <span class="hl-blue">신설</span> 운영 RDS `db.t4g.micro` | 오너 결정 12-04 **micro + micro** — 레거시와 합치지 않음 (IND-10344) |
| 레거시 | <span class="hl-green">유지</span> EC2 · S3 Files · 레거시 RDS · 전체판 | 슬림화는 **전환 이후**(D7) · RDS `max_connections` 60 / 12-01 `Max_used` 63 |

---

## ④ 전환 단계 W1~W6

| 단계 | 내용 |
|---|---|
| W1 | embed 런타임 리소스 목록 확정(브라우저 추적) · 레거시 admin 입구 확인 |
| W2 | ⏸ **전환 이후로 이동**(D7) — 슬림판 저장소 · `legacy_files/` 표기 · 정리 · 서버 축소/이전 |
| W3 | 새 FE 경로 접두사 · 마켓 숨김 플래그 · 공개판 배포 워크플로 · 레거시 링크 매핑 |
| W4 | 리허설 CloudFront 구축 (look360.kr 설정 복제 + 새 라우팅) |
| W5 | 리허설 대조 검증 — 같은 스크립트로 «현 look360.kr» vs «리허설» 화면·콘솔 에러·실패 요청 비교. 하나라도 나쁘면 FAIL |
| W6 | 전환 runbook · 롤백 runbook · 실제 전환 (운영 BE 준비 + **오너 승인** 후) |

> D10 — 1월 1일 전에 **리허설 + 실제 운영처럼 돌리는 시험 운영 기간**을 끝냅니다. 운영 RDS 1차 적재는 로컬 DB 복사가 아니라 **실제 마이그레이션**으로 합니다.

---

## ⑤ 전환 당일 runbook — 준비와 실행 <span class="badge-date">문서 §10 · IND-10415</span>

<div class="cols">
<div class="col">

### 전날까지 (P1~P12)
- 운영 BE 준비 판정
- 운영 DB 유료·구매·포인트 **0건** 확인 — 1건이라도 있으면 중단
- 공개판 버킷·저장소 변수 설정
- 운영 CloudFront **설정 스냅샷 저장**
- KVS·함수·Lambda@Edge 운영명 발행 · 버킷 정책 ARN 추가
- 레거시 RDS 연결 수 기준선 · **beta 최종 확인**

</div>
<div class="col">

### D-day (S1~S5) — 오너 «실행» 지시 후
- S1 스냅샷 재저장 (ETag 같아야 진행)
- S2 공개판 FE 먼저 배포 (아직 트래픽 없음)
- S3 운영 CloudFront behavior **한 번에** 변경 → Deployed (5~15분)
- S4 캐시 무효화
- S5 **1분 스모크** → 이상 있으면 즉시 롤백

</div>
</div>

---

## ⑤ 1분 스모크와 롤백

| 1분 스모크 | 기대 |
|---|---|
| `look360.kr/` | 새 FE 200 · 마켓·스튜디오 메뉴 없음 |
| `look360.kr/vr/embed/artitaya/artitaya_room/8107` | 레거시 embed 200 · krpano 시작 · 콘솔 에러 0 |
| `look360.kr/modules/vr/vr.js` | 200 (레거시 경로 유지) |
| `/place/x` · `/comparison/x` | 301 `/search?q=…` · 410 |
| `/_l3/assets/` 해시 자산 1건 | 200 (레거시 `/assets` 와 겹침 없음) |

> 🔙 **롤백** = 저장해 둔 운영 CloudFront 설정으로 `update-distribution` **1회**. 레거시 전체판은 그대로 두고, 새로 만든 함수·버킷은 연결만 끊기면 무해합니다. 전환 후 24시간은 1시간 간격으로 표본을 다시 잽니다.

---

<!-- _class: sec -->

<span class="sec-num">Section 02</span>

## 안건 결정

전환 전 오너 결정 K1~K8 → 새 제안(체험용 서브도메인)

---

## 🗳️ ⑥ 전환 전에 정해야 할 것 K1~K8 <span class="badge-date">결정 전 해당 단계 진행 금지</span>

| # | 항목 | 막히는 단계 |
|---|---|---|
| K1 | beta 전용 API 를 어떻게 둘지 (EM 추천: api `beta` 빌드본을 별도 pm2) | beta 검수 |
| K2 | 공개판에 서명 자산 쿠키(`VITE_SIGNED_ASSET_COOKIE`) 적용 여부 | P4 |
| K3 | admin 공개판 접두 경로 — beta 와 같은 값 vs 새 값 | P4(admin) |
| K4 | `No-referer-block` 함수 유지 여부 (www→apex 301 · 이미지 핫링크 차단) | S3 |
| K5 | admin·api 도 브랜치 3단으로 갈지 | P11 |
| K6 | <span class="hl-green">결정 12/04</span> 레거시 회원(md5 212명) 안내 — **이메일 사전 공지 안 함.** 로그인 실패 시 재설정 안내로 대체 (IND-10397 구현 완료) | 해소 |
| K7 | 운영에만 있는 `/project*` · `/files/*.xml` · `*php` behavior 보존 여부 | S3 |
| K8 | danbinews4 embed 간헐 404 조사 결과 반영 (IND-10414) | V1 |

---

## 🗳️ ⑦ 새 제안 — 전환 전 «새 서비스 체험하기» <span class="badge-date">12/04</span> <span class="badge-new">NEW</span>

레거시와 플랫폼을 동시에 운영하다가, **원하는 사용자는 먼저 플랫폼을 써 보고** 나중에 한 번에 전환하자는 아이디어입니다.

<div class="cols">
<div class="col">

### <span class="hl-red">비추천</span> Route53 weighted 로 나누기
- CloudFront 는 같은 도메인을 **배포 하나에만** 붙일 수 있습니다
- 사용자가 고르는 게 아니라 DNS 조회마다 **무작위**로 갈립니다 — TTL 이 끝나면 같은 사람도 반대편으로 넘어가 로그인이 풀리고 주소가 404 납니다
- 고객사 embed·검색엔진도 같은 URL 이 요청마다 다른 서버에서 응답합니다

</div>
<div class="col">

### <span class="hl-green">추천</span> 체험용 서브도메인 opt-in
- 공개판 CloudFront 에 서브도메인(예: `new.look360.kr`)만 먼저 붙입니다
- 레거시 화면에 «새 서비스 체험하기» 링크 → 원하는 사람만 넘어옵니다
- 전환일에 look360.kr 을 한 번에 바꾸고 서브도메인은 301
- 비율 기반 전환이 필요하면 DNS 가 아니라 **CloudFront continuous deployment**(최대 15% · 세션 고정)

</div>
</div>

> 🗳️ **정할 것**: 체험용 서브도메인을 둘지, 이름을 무엇으로 할지.

---

## 좌표

| 대상 | 위치 |
|---|---|
| 전환 EPIC · runbook | [IND-10334](https://kabkee-main.tailfe017f.ts.net:8443/IND/issues/IND-10334) · [IND-10415](https://kabkee-main.tailfe017f.ts.net:8443/IND/issues/IND-10415) |
| 운영 BE · 운영 RDS | [IND-10340](https://kabkee-main.tailfe017f.ts.net:8443/IND/issues/IND-10340) · [IND-10344](https://kabkee-main.tailfe017f.ts.net:8443/IND/issues/IND-10344) |
| 설계 SSOT | `look360_v3_client/docs/look360kr-cutover-spec.md` (§2 라우팅 · §6 단계 · §10 runbook · §11 롤백) |
| 워크플로 | `look360_v3_client/.github/workflows/deploy-beta.yml` · `deploy-public.yml` |
| CloudFront | 운영 `E134ZI2PZY55NN` · beta `E339MOTG0IBADG` · 리허설 `E36VXJBFDQ2X4L` |
| 리허설 | `look360_v3_client/infra/rehearsal/` · 차이표 `.artifacts/IND-10334/W6/rehearsal-vs-prod.tsv` |

> 이 자료는 2026-12-04 시점의 설계 문서·워크플로·AWS 설정을 직접 확인해서 만든 스냅샷입니다. 진행 상태는 paperclip 이 기준입니다.

---

<!-- _class: closing -->
<!-- _paginate: false -->

## 정리

배포는 브랜치별로 자동이고 레거시 운영에는 영향을 주지 않습니다. 전환은 운영 CloudFront 경로 분기를 한 번 바꾸는 작업이고, 스냅샷 복원 한 번으로 되돌릴 수 있습니다. 체험용 서브도메인을 둘지 정해 주시면 설계 문서에 반영하겠습니다.

<hr>

IND-10334 &nbsp;·&nbsp; 2026-12-04
