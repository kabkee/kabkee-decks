---
marp: true
theme: clean
paginate: true
themeToggle: true
title: 운영 중인 VR 파노라마 사후 모자이크 — 계획 (2026-12-05)
---

<style>
section pre code { background: none; border: 0; padding: 0; color: inherit; }
section pre { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 14px 18px; font-size: 16px; line-height: 1.45; }
</style>

<!-- _class: cover -->
<!-- _paginate: false -->

# 운영 중인 VR 파노라마 사후 모자이크

## 올라간 타일에서 복원 → 모자이크 → 다시 타일링 → 반영

<hr>

계획 확정 · 착수 전 &nbsp;·&nbsp; 2026-12-05 기준

---

<!-- _class: agenda -->

## 이 자료에서 보여드릴 것

<div class="cols">
<div class="col">

### 개발사항 공유 (계획)
- ① 왜 만드나
- ② 실측으로 확인한 사실
- ③ 오너 결정 D1~D6
- ④ 흐름 · 경로
- ⑤ 보관·삭제 규칙
- ⑥ 단계 W0~W6 · 이후

</div>
<div class="col">

### 핵심 한 줄
- <span class="hl-green">원본 equirect 가 없어도 최대 레벨 타일로 원래 해상도 복원 가능</span>
- <span class="hl-blue">겹치는 타일만 교체 → 나머지 손상 0</span>
- <span class="hl-amber">원본은 새 버킷 없이 로컬 백업 체계에 영구 보관</span>

</div>
</div>

---

## ① 왜 만드나

- 운영 중인 레거시 콘텐츠(예: `look360.kr/vr/indyspot/indyspot`)를 보다가 모자이크가 필요하면, 지금은 **레거시 데이터를 고쳐 레거시 방식으로 다시 배포**해야 해서 너무 번거롭습니다.
- 같은 기능을 **플랫폼에서도** 쓰고, **유료 사용자 제공 기능**(셀프 모자이크·편집)으로도 쓸 수 있습니다.
- 궁디팡팡(1774) 같은 프로젝트는 **일단 서버에 올린 뒤, 이후 수정은 look360 에 올라간 것을 기준으로** 작업해 다시 올리면 수고가 줄어듭니다.
- 타일러(krpano 1.24 · jpg+webp)는 나중에 **UCC CMS** 업로드 타일링에도 그대로 씁니다.

---

## ② 실측 — 레거시에는 원본이 없지만 복원은 된다 <span class="badge-date">12/04</span>

<div class="cols">
<div class="col">

### S3 장면 폴더에 있는 것
- 큐브 타일 `mres_{b,d,f,l,r,u}/lN/…` · 큐브면 `512/1024` · `pv` · `view_*` · `imglink_*` · `sphere_*`
- **전부 jpg + webp 쌍**
- 원본 equirect(retouched) **없음** — `retouched_7000` S3 0개(NAS 에 385개뿐) · `sphere_2000` 46개
- 기존 타일 품질 ≈ **jpg q60 · 4:2:0** (추정)

</div>
<div class="col">

### 1774/1 앞면 타일로 시험
| 레벨 | 격자 | 면 해상도 |
|---|---|---|
| `l1` | 8×8 | **3820** |
| `l2` | 4×4 | 2048 |
| `l3` | 2×2 | 1024 |

→ equirect **12000 폭** 복원 = 작업실 표 `12000: 3820, 2048, 1024` 와 일치 → 다시 타일링하면 **같은 구조**

</div>
</div>

---

## ② 실측 — 이미 있는 것과 구멍

<div class="cols">
<div class="col">

### 360 작업실에 이미 있음
- 모자이크 편집기 · 자동 검출(GPU)
- krpano 타일 생성
- **「🚀 레거시에 올리기」** (11-04 · 1774/1 실사용) — 백업 → 덮어쓰기 → CloudFront 무효화

</div>
<div class="col">

### <span class="hl-amber">막아야 할 구멍</span>
- 작업실 타일러는 **webp 를 안 만듦** → webp 장면은 모자이크가 화면에 안 보임 → **krpano 1.24 로 jpg·webp 동시 생성**
- 덮어쓰기만 하고 삭제 안 함 → **복원 폭 = 등록 폭** 고정
- 기존 백업: S3 이전 버전 30일 · 로컬 증분 최대 12개월 → 09-13 이후 파일은 **원본이 사라질 수 있음**

</div>
</div>

---

## ③ 오너 결정 <span class="badge-date">12/05</span>

| # | 결정 |
|---|---|
| D1 | 원본 보관용 **새 S3 버킷 없음** (Glacier 최소 보관 과금·꺼내기 비용) → **기존 로컬 백업 체계**에 최소 용량으로 · 서버 쪽 백업은 남기지 않음 |
| D2 | 작업용 마스터 **15일** 보관 후 삭제 |
| D3 | 교체 타일 품질 **q90 고정** (jpg·webp) |
| D4 | 개발 위치 = **기존 360 작업실** (admin FE · 새 studio 아님) |
| D5 | 로컬에 **업로드됐던 원본 타일 + 모자이크 버전 타일 모두 저장** |
| D6 | 신규 프로젝트도 **«서버에 먼저 → 이후 수정은 look360 기준»** |

---

## ④ 흐름

```
레거시 장면 고르기(장소·번호)
 → S3 에서 최대 레벨 타일만 받기 (읽기 전용)
 → 큐브면 6장 복원 → equirect 마스터 (등록 폭 고정 · PNG 무손실)
 → 작업실 프로젝트 폴더로 → 축소본(2000)으로 검출·편집 → 비율 좌표로 원본 해상도에 적용
 → krpano 1.24 : jpg q90 · webp q90 을 마스터에서 각각 1회 인코딩
 → 모자이크 영역과 겹치는 타일 + 파생물(pv·512/1024·view·imglink·sphere)만 교체 목록
 → 원본 보관 tar 기록 (before · after · mask · manifest) · sha256
 → 🚀 레거시에 올리기 (부분 교체) → CloudFront 무효화
 → look360.kr · 플랫폼 화면 확인 (jpg 장면 · webp 장면 각각)
```

- <span class="hl-green">재편집도 항상 원본에서</span> — «원본 + 누적 마스크 전부» 로 다시 만들어 손상이 쌓이지 않습니다.

---

## ④ 경로

```
운영 (경로 불변 · 덮어쓰기)
  s3://look360-v1-files/pano/<k>/<uid>/<번호>/…

원본 영구 보관 (로컬 · 새 버킷 없음 · 미러가 자동으로 archive1 → mac2020)
  /mnt/h/look360-v1-files-backup-20260913/pano-originals/<k>/<uid>/<번호>/<시각>-<작업ID>.tar
    before/  교체 전 원본 바이트 (jpg+webp)      after/  모자이크 버전 (jpg+webp)
    mask.json  영역·방식·작업자·사유             manifest.csv  key · 전후 size/md5

작업 공간 (C 드라이브 밖)
  /mnt/linux-backup/work/<작업ID>/      타일 다운로드 · 복원 마스터 · 생성 타일
작업실 프로젝트 (NAS)
  vr_studio/projects/<…(장소UID)>/VR/<번호 이름>/.look360/
```

- 미러 스크립트가 백업 폴더 전체를 `--delete` 없이 복사 → **새 코드 없이 3중 · 영구**

---

## ⑤ 보관 · 삭제 규칙

| 대상 | 위치 | 보관 |
|---|---|---|
| 원본 바이트 `before/` | 로컬 `pano-originals/` + archive1 + mac2020 | **영구 · 삭제 금지** |
| 모자이크 버전 `after/` · mask · manifest | 같은 tar | **영구** |
| 복원 마스터 · 모자이크 마스터 | 작업 공간 | 반영 확인 후 **15일** |
| NAS 편집용 retouched | 작업실 프로젝트 | **15일** (기록은 유지) |
| 로컬 생성 타일 세트 | 작업 공간 | 업로드 대조 후 **즉시** |
| S3 이전 버전 | 운영 버킷 | 현행 30일 (빠른 되돌리기) |

- 되돌리기: 30일 안 = S3 이전 버전 · 이후 = tar `before/` 재업로드 · **추가 클라우드 비용 0**

---

## ⑥ 단계

| 단계 | 내용 | 검증 |
|---|---|---|
| W0 | 작업실 접근 우선 **tailnet 전용** (외부 입구는 직원 사용 시점에 결정) | — |
| W1 | 📥 레거시 장면 가져오기 (최대 레벨 판정 → 복원 → 프로젝트) | 1774/1 재타일 = 원본과 구조 일치 |
| W2 | 타일러 교체 — krpano 1.24 · jpg/webp q90 · 독립 모듈 | 워터마크 없음 · 격자·쌍 수 일치 |
| W3 | 부분 교체 선택기 (마스크 × 레벨별 타일) | 비교체 타일 바이트 불변 |
| W4 | 원본 보관 tar · 서버 EBS 백업 제거 | tar 복원 리허설 |
| W5 | 레거시에 올리기 보강 (부분 교체 · webp · 무효화) | look360.kr + 플랫폼 화면 |
| W6 | 15일 정리 타이머 · 되돌리기 버튼 | 정리 dry-run |
| 이후 | 궁디팡팡 «서버 먼저» 흐름 · UCC CMS 타일러 · 유료 사용자 기능 | — |

- 첫 시험 장면 **1774/1** · 상세 계획서: SilverBullet `claude_works/look360-platform-implementation/2026-12-05-legacy-pano-mosaic-plan`
