# 주식회사 원더플랜트 — 공식 홈페이지

빌드 도구 없는 **순수 정적 사이트**(HTML5 / CSS3 / Vanilla JS)입니다.
GitHub Pages에 그대로 올리면 바로 동작합니다. npm, 번들러, 프레임워크 모두 필요 없습니다.

---

## 파일 구조

```
.
├── index.html                    홈
├── about.html                    회사소개 (미션 · 문제 · 가치 · 연혁 · 회사정보)
├── platform-nebalson.html        네발손님 (펫택시 플랫폼)
├── platform-familyquest.html     패밀리 퀘스트 (동기부여 할일 앱)
├── pricing.html                  네발손님 요금 안내
├── notice.html                   공지사항 목록 (카테고리 · 검색 · 페이지네이션)
├── notice-<id>.html              ⚙ 공지 상세 — 생성물. 직접 고치지 마세요
├── notice-detail.html            예전 주소 호환용 (정적 페이지로 넘김 · noindex)
├── guide.html                    ⚙ 가이드 허브 — 생성물
├── guide-<slug>.html             ⚙ 가이드 본문 — 생성물. 직접 고치지 마세요
├── contact.html                  문의하기
├── terms.html / operation.html / privacy.html   약관 · 운영정책 · 개인정보처리방침
├── 404.html                      404 페이지
├── robots.txt
├── sitemap.xml                   ⚙ 생성물
├── ads.txt
├── .nojekyll                     GitHub Pages의 Jekyll 처리 비활성화
├── content/
│   └── guides/*.html             ★ 가이드 원고 (meta 블록 + 본문 HTML)
├── tools/
│   ├── build.mjs                 ★ 정적 페이지 생성기 — node tools/build.mjs
│   └── weekly-notice.ps1         주간 공지 작성 도우미
└── assets/
    ├── css/style.css             전체 스타일 (CI 기반 디자인 토큰 · 반응형 · 단일 테마)
    ├── img/ci-logo.webp          CI 워드마크 (헤더) · ci-logo-light.webp 는 어두운 푸터용
    ├── img/ci-emblem.webp        CI 엠블럼 (홈 히어로 · 회사소개)
    ├── img/screens/              네발손님 Google Play 스크린샷 (540×960 webp)
    ├── img/favicon*.png · .ico   파비콘 (워드마크 속 토끼 실루엣)
    └── js/
        ├── site-config.js        ★ 회사 정보 · 메뉴 · 푸터 링크 (여기만 고치면 전 페이지 반영)
        ├── layout.js             헤더 · 모바일 드로어 마크업 생성 (푸터는 build.mjs 가 정적으로)
        ├── main.js               스크롤 동작 · 드로어 토글 · 리빌 · 카운트업 · 문의 폼
        ├── notices-data.js       ★ 공지사항 데이터 (여기만 고치면 됩니다)
        ├── notice-list.js        목록 렌더링 · 필터 · 검색 · 페이지네이션
        └── notice-detail.js      상세 렌더링 · 이전/다음 글
```

---

## ⚙ 글을 올린 뒤에는 반드시 빌드하세요

```bash
node tools/build.mjs
```

공지와 가이드는 **JS 로만 그리면 크롤러에게 빈 페이지로 보입니다.**
검색과 애드센스 모두 "정적 HTML 안에 본문이 있는가"를 보기 때문에,
글마다 실제 파일을 만들어 두어야 합니다. 이 명령이 하는 일은 다음과 같습니다.

| 만드는 것 | 원본 |
| --- | --- |
| `notice-<id>.html` | `assets/js/notices-data.js` |
| `guide-<slug>.html` · `guide.html` | `content/guides/*.html` |
| `notice.html` 안의 정적 목록 | `assets/js/notices-data.js` |
| `sitemap.xml` | 위 전부 + 고정 페이지 |
| `rss.xml` | 가이드·공지 본문 전체. 네이버 서치어드바이저 제출용 |
| 모든 `*.html` 의 정적 푸터 · 본문 상단 '인기 가이드' 줄 | `assets/js/site-config.js` |

빌드 산출물은 커밋에 포함합니다. GitHub Pages 에는 빌드 과정이 없습니다.

### 공지 올리기

1. `assets/js/notices-data.js` 배열 맨 앞에 객체를 추가합니다.
2. `node tools/build.mjs`
3. 커밋 · 푸시

### 가이드 올리기

1. `content/guides/<slug>.html` 파일을 만듭니다. 맨 위에 meta 블록, 그 아래가 본문입니다.

```html
<!--meta
{
  "title":       "제목",
  "description": "목록과 검색결과에 보이는 두 문장",
  "category":    "반려동물 이동",
  "date":        "2026-11-06",
  "order":       7,
  "related":     ["다른-slug", "또-다른-slug"]
}
meta-->
<p>본문은 평범한 HTML 입니다.</p>
<h2>큰 제목</h2>
<div class="callout">강조 박스</div>
<div class="table-wrap"><table class="table table--compact">…</table></div>
```

2. 분류를 새로 만들었다면 `tools/build.mjs` 의 `CATEGORY_ORDER` 에 추가합니다.
3. `node tools/build.mjs`
4. 헤더·푸터 메뉴에도 넣으려면 `assets/js/site-config.js` 의 `가이드` 항목에 링크를 추가합니다.
   본문 상단 '인기 가이드' 줄은 같은 파일의 `popularGuides` 입니다. 고친 뒤 다시 빌드하세요.

---

## 주간 가이드 자동 작성 (로컬)

이 PC 의 **Windows 작업 스케줄러**가 매주 **일요일 밤 10시**에 글 한 편을 씁니다.
클라우드가 아니라 로컬에서 돌기 때문에 PC 가 켜져 있어야 하고,
꺼져 있었다면 다음에 켤 때 밀린 작업이 실행됩니다 (`StartWhenAvailable`).

| | |
| --- | --- |
| 작업 이름 | `WonderPlant-WeeklyGuide` |
| 실행 파일 | `tools/weekly-guide.ps1` |
| 지시문 | `tools/weekly-guide-prompt.md` ← **글 방향을 바꾸려면 여기** |
| 주제 대기열 | `content/guides/BACKLOG.md` ← **다음 주제를 바꾸려면 여기** |
| 집필 규칙 | `content/guides/WRITING-GUIDE.md` |
| 로그 | `%LOCALAPPDATA%\wonderplant\logs\` |

### 매주 하는 일

주제 선택 → 사실 확인 → 원고 작성 → `node tools/build.mjs` → 백로그 갱신 →
**로컬 커밋** → 슬랙 전송.

**푸시는 하지 않습니다.** 글을 읽어 보고 직접 `git push` 해야 사이트에 올라갑니다.

### 작업 중인 파일과 섞이지 않습니다

글은 저장소 밖 임시 작업 폴더(git worktree)에서 쓰고, 완성된 커밋만 `main` 에 반영합니다.
다른 파일을 편집 중이어도 실행됩니다. 다음 경우에는 멈추거나 사람 손이 필요하고, 사유는 로그에 남습니다.

- `content/guides/` 에 커밋 안 된 변경이 있으면 시작하지 않습니다. **백로그를 고쳤으면 커밋해 두세요**
- 현재 브랜치가 `main` 이 아니면 시작하지 않습니다
- 편집 중인 파일과 겹쳐 `main` 에 반영하지 못하면 글을 `weekly-guide/<날짜>` 브랜치에 남깁니다. 작업을 커밋한 뒤 `git merge` 하세요

### 손으로 실행하기

```bash
powershell -ExecutionPolicy Bypass -File tools\weekly-guide.ps1
```

점검만 하고 아무것도 바꾸지 않으려면 `-WhatIfOnly` 를 붙입니다.

### 일정·중지

```powershell
Get-ScheduledTaskInfo -TaskName 'WonderPlant-WeeklyGuide'              # 다음 실행 시각
Disable-ScheduledTask  -TaskName 'WonderPlant-WeeklyGuide'             # 잠시 중지
Enable-ScheduledTask   -TaskName 'WonderPlant-WeeklyGuide'             # 재개
Unregister-ScheduledTask -TaskName 'WonderPlant-WeeklyGuide' -Confirm:$false   # 삭제
```

---

## 슬랙 알림

글이 완성되면 `tools/notify-slack.mjs` 가 제목·분류·글자수·본문 전문을 슬랙으로 보냅니다.

```bash
node tools/notify-slack.mjs <slug>             # 전송
node tools/notify-slack.mjs <slug> --dry-run   # 보낼 내용만 출력
```

### 실패 알림

주간 자동 작성이 중단되거나 글이 `main` 에 들어가지 못하면 `tools/weekly-guide.ps1` 이 사유와 로그 위치를 같은 채널로 보냅니다.
정상적으로 끝난 주에는 글만 옵니다. 일요일 밤에 **글도 실패 알림도 없으면** 스크립트가 시작되지 않았거나
(PC 꺼짐, Windows 로그아웃), 제한 시간 1시간을 넘겨 강제 종료됐거나, 슬랙 전송 자체가 실패한 것입니다.

```powershell
powershell -ExecutionPolicy Bypass -File tools\weekly-guide.ps1 -TestAlert   # 시험 알림 보내기
```

### ⚠ 웹훅 주소는 저장소에 넣지 마세요

이 저장소는 GitHub Pages 로 공개됩니다. 웹훅 주소가 커밋에 들어가면
누구나 이 슬랙 채널에 메시지를 보낼 수 있게 됩니다.

주소는 **사용자 환경변수**에만 둡니다.

```powershell
setx WONDERPLANT_SLACK_WEBHOOK "https://hooks.slack.com/services/..."
```

설정 후 새 터미널부터 적용됩니다. 환경변수가 없으면 글은 그대로 쓰고 전송만 건너뜁니다.

---

## 광고 코드 배치 원칙

애드센스 스크립트는 **본문이 있는 페이지에만** 넣습니다.
약관·운영정책·개인정보처리방침·문의 폼처럼 읽을 거리가 없는 페이지에 광고가 붙으면
"콘텐츠 없이 광고만 있는 페이지"로 분류될 수 있습니다.

| 광고 있음 | 광고 없음 |
| --- | --- |
| `index` · `about` · `platform-*` · `pricing` · `notice` · `notice-*` · `guide` · `guide-*` | `terms` · `operation` · `privacy` · `contact` · `404` · `notice-detail` |

생성물의 광고 여부는 `tools/build.mjs` 의 `page({ ads: … })` 에서 정합니다.

---

## 헤더 · 푸터는 한 곳에서 관리합니다

정적 사이트는 보통 헤더/푸터를 페이지마다 복사해 두기 때문에, 회사 정보 하나를
바꾸려면 모든 HTML 을 다 고쳐야 합니다. 이 사이트는 그러지 않습니다.

**대표자명·사업자등록번호·주소·이메일·메뉴·푸터 링크는 전부 `site-config.js` 한 파일**에 있습니다.
다만 반영되는 방식이 둘로 나뉩니다.

| 영역 | 페이지 안의 모습 | 누가 채우나 | 고친 뒤 |
| --- | --- | --- | --- |
| 헤더 · 모바일 드로어 | `<div id="site-header"></div>` 자리표시자 | 브라우저에서 `layout.js` | 바로 반영 |
| 푸터 | `<!-- BUILD:FOOTER -->` … `<!-- /BUILD:FOOTER -->` 사이의 **정적 HTML** | `node tools/build.mjs` | **빌드 필요** |
| 본문 상단 '인기 가이드' 줄 | `<!-- BUILD:GUIDE-LINKS -->` … `<!-- /BUILD:GUIDE-LINKS -->` 사이의 **정적 HTML** | `node tools/build.mjs` | **빌드 필요** |

푸터와 인기 가이드 줄을 정적으로 넣는 이유는 크롤러입니다. JS 로 그린 링크는 HTML 소스에
남지 않아서, 자바스크립트를 실행하지 않는 크롤러는 그 링크를 따라가지 못합니다.
표식 사이는 빌드할 때마다 통째로 다시 쓰이므로 **직접 고치지 말고 `site-config.js` 를 고친 뒤 빌드**하세요.

인기 가이드 줄은 `site-config.js` 의 `popularGuides` 앞에서부터 4개를 보여 주고,
지금 보고 있는 글은 빼고 다음 항목으로 채웁니다. `guide.html`(허브)과 `notice-detail.html`(넘김 페이지)에는 넣지 않습니다.

### 페이지별로 다르게 하고 싶을 때

모바일 드로어 맨 아래 버튼만 페이지마다 다릅니다. 자리표시자에 속성을 붙이면 됩니다.

```html
<div id="site-header" data-cta="드라이버 가입 문의하기" data-cta-href="contact.html"></div>
```

속성이 없으면 `site-config.js` 의 `drawerCta` 기본값을 씁니다.

### 스크립트 로드 순서 (중요)

```html
<script src="assets/js/site-config.js" defer></script>
<script src="assets/js/layout.js" defer></script>
<script src="assets/js/main.js" defer></script>
```

`layout.js` 가 만든 DOM 에 `main.js` 가 이벤트를 붙이므로 **이 순서를 바꾸면 메뉴가 동작하지 않습니다.**
`defer` 는 문서에 적힌 순서대로 실행되므로 셋 다 `defer` 를 유지하세요.

### 페이지를 새로 추가할 때

1. 기존 페이지 하나를 복사해 `<main>` 안쪽 내용만 바꿉니다.
   `BUILD:FOOTER` · `BUILD:GUIDE-LINKS` 표식은 그대로 둡니다 (안쪽 내용은 빌드가 다시 채웁니다).
2. `site-config.js` 의 `nav` / `footerGroups` 에 링크를 추가합니다.
3. `node tools/build.mjs`

> **참고 — 크롤링**: 헤더 메뉴 링크는 여전히 JS 로 생성되어 HTML 소스에 남지 않습니다.
> 푸터와 인기 가이드 줄은 정적 HTML 이라 크롤러가 그대로 따라갑니다.
> 새 페이지를 추가할 때도 본문이나 푸터 어딘가에서 한 번은 링크되도록 해주세요.

---

## 로컬에서 보기

`index.html`을 브라우저로 바로 열어도 동작합니다(공지 데이터를 `fetch`가 아니라
JS 파일로 넣었기 때문에 `file://`에서도 깨지지 않습니다).

로컬 서버로 띄우고 싶다면:

```bash
python -m http.server 8000
```

---

## GitHub Pages 배포

### 1) 사용자/조직 사이트 (`계정명.github.io`)

저장소 이름을 `계정명.github.io` 로 만들고 이 폴더 내용을 push 하면 끝입니다.

```bash
git add -A
git commit -m "feat: 원더플랜트 홈페이지"
git push origin main
```

GitHub 저장소 → **Settings → Pages → Source: Deploy from a branch → main / (root)**

### 2) 프로젝트 사이트 (`계정명.github.io/저장소명/`)

동일하게 push 후 Pages 설정을 하면 되지만, **`404.html` 안의 경로만** 수정해야 합니다.
`404.html`은 어느 깊이에서든 열릴 수 있어 루트 절대경로(`/assets/...`)를 쓰고 있는데,
프로젝트 사이트에서는 앞에 저장소 이름이 붙어야 합니다.

```html
<!-- 예: 저장소명이 wonderplant_home 인 경우 -->
<link rel="stylesheet" href="/wonderplant_home/assets/css/style.css">
<a class="btn btn--primary btn--lg" href="/wonderplant_home/">홈으로 가기</a>
```

나머지 페이지는 전부 상대경로라 그대로 동작합니다.

### 3) 커스텀 도메인

`CNAME` 파일을 루트에 만들고 도메인만 한 줄 적으면 됩니다.

---

## 공지사항 글 올리기

`assets/js/notices-data.js` **한 파일만** 고치면 됩니다. 배열 맨 앞에 객체를 추가하세요.

```js
var WP_NOTICES = [
  {
    id: 'unique-slug',          // URL 에 쓰입니다: notice-detail.html?id=unique-slug
    category: '공지',            // 공지 | 보도자료 | 업데이트 | 채용
    title: '제목',
    date: '2026-09-01',          // YYYY-MM-DD
    pinned: false,               // true 면 목록 최상단 고정 (선택)
    excerpt: '목록에 보이는 한 줄 요약',
    body: '<p>본문 HTML</p>'     // h3 / p / ul·li / strong / a 사용 가능
  },
  // ...기존 글
];
```

- 작성일이 **최근 14일 이내**면 목록에 자동으로 `NEW` 배지가 붙습니다.
- 카테고리를 추가하려면 `notice.html`의 칩 버튼과 `style.css`의
  `.notice-item__cat[data-cat="..."]` 색상 규칙만 함께 추가하면 됩니다.
- 페이지당 글 수는 `notice-list.js` 상단의 `PER_PAGE` 값입니다(기본 8).

> ⚠️ 현재 들어 있는 11건은 **레이아웃 확인용 샘플**입니다. 실제 공지로 교체하세요.

---

## 반드시 교체해야 할 항목

| 항목 | 위치 | 상태 |
|---|---|---|
| 대표이사명 · 사업자등록번호 · 주소 · 이메일 | `assets/js/site-config.js` | ✅ 입력됨 |
| 설립일 | `about.html` 회사 정보 · 연혁 | ⚠️ 2025년 11월로 가정 |
| 연혁 내용 | `about.html` `.timeline` | ⚠️ 제품 개발 이력 기준 예시 |
| 공지사항 샘플 11건 | `assets/js/notices-data.js` | ⚠️ 샘플 |
| 운영 시간 | `contact.html` | ⚠️ 평일 10–19시로 가정 |
| 사이트 도메인 | `robots.txt`, 각 페이지의 `<link rel="canonical">` | ⚠️ 미설정 |

> ⚠️ **채용 카테고리**: 공지 목록의 `채용` 칩과 푸터 채용 링크는 현재 꺼져 있는데,
> `notices-data.js` 에는 `category: '채용'` 인 샘플 글(`hiring-flutter`)이 남아 있습니다.
> 그래서 `전체` 탭에서는 그 글이 채용 배지를 달고 보입니다.
> 채용을 안 쓸 거라면 그 항목을 지우고, 나중에 다시 열려면
> `notice.html` 의 주석 처리된 칩과 `site-config.js` 의 안내 주석을 되살리면 됩니다.

---

## 문의 폼에 대하여

정적 사이트라 서버가 없습니다. 현재 문의 폼은 입력값을 정리해
**사용자의 메일 클라이언트를 여는 `mailto:` 방식**으로 동작합니다.

실제 수신함으로 바로 받고 싶다면 아래 중 하나를 붙이면 됩니다(모두 정적 사이트 호환).

- [Formspree](https://formspree.io/) — `<form action="https://formspree.io/f/XXXX" method="POST">` 로 바꾸고
  `contact.html`의 `id="contact-form"`을 제거(또는 `main.js`의 `initContactForm` 비활성화)
- [Getform](https://getform.io/), [Web3Forms](https://web3forms.com/) 등도 동일한 방식
- Google Forms 임베드

---

## 디자인 메모

- **브랜드 컬러** `#00A97F` (딥 민트 그린) — 「네발손님」의 민트(`#00B894`)와
  「패밀리 퀘스트」의 옐로(`#FFD93D`)를 함께 품을 수 있는 중간 톤으로 잡았습니다.
- 두 플랫폼 상세 페이지는 각자의 디자인 시스템 톤을 부분적으로 반영합니다.
  네발손님은 민트 그린, 패밀리 퀘스트는 레트로 아케이드(하드 섀도 · 3px 테두리).
- 모든 색·간격·라운드 값은 `style.css` 상단의 CSS 변수(`:root`)에 모여 있습니다.
- 히어로의 폰 목업은 **이미지가 아니라 CSS**로 그렸습니다. 실제 앱 스크린샷이 준비되면
  `.mockups` 블록을 `<img>` 로 교체하면 됩니다.
- 폰트는 [Pretendard](https://github.com/orioncactus/pretendard) (jsDelivr CDN).
  오프라인 배포가 필요하면 웹폰트를 `assets/fonts/` 에 내려받아 `@font-face` 로 바꾸세요.

## 접근성 / 호환성

- 시맨틱 마크업, `skip-link`, `aria-*` 속성, 키보드 포커스 링(`:focus-visible`)
- `prefers-reduced-motion` 존중 — 애니메이션 비활성화 시 즉시 표시
- 모바일 우선 반응형 (브레이크포인트 1024 / 860 / 640 / 400px)
- JavaScript 없이도 본문·네비게이션은 읽힙니다(공지 목록 제외)
- 최신 Chrome · Edge · Safari · Firefox, iOS Safari · Android Chrome 대응
