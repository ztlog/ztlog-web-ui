# ztlog-web-ui

ztlog 개발 블로그(https://ztlog.io)의 프론트엔드입니다. 데이터는 모두 별도 Spring 백엔드(`ztlog-server-release`의 `ztlog-api` 모듈)의 `/front/api/v1/*` API에서 가져옵니다.

## 기술 스택

- **Next.js 15** (App Router, `standalone` 출력)
- **React 18**, **TypeScript 5**
- **Bootstrap 5**(CDN)와 직접 작성한 CSS, 다크 모드 지원
- **@uiw/react-markdown-preview** 본문 렌더링, **rehype-sanitize**로 XSS 방어
- **Giscus** 댓글 (GitHub Discussions, `ztlog/ztlog-comment` 저장소). 게시물마다 `/contents/{게시물 번호}` 제목의 Discussion에 연결하며, 백엔드 댓글 통계가 이 제목으로 게시물을 찾으므로 형식을 바꾸지 않습니다.
- **Google Analytics**

## 시작하기

```bash
npm install
npm run dev      # http://localhost:3000
```

프로젝트 루트에 `.env.local`을 만듭니다.

```env
# 브라우저에서 API를 호출할 기본 경로
NEXT_PUBLIC_BE_API_URL=/front/api/v1
# 백엔드 origin. 기본값 http://localhost:8086
BACKEND_URL=http://localhost:8086
```

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드 결과 실행 |

테스트 스위트는 없습니다. 변경 후에는 `npx tsc --noEmit`과 `npm run build`로 확인합니다.

### 환경 변수

| 변수 | 적용 시점 | 설명 |
|------|-----------|------|
| `NEXT_PUBLIC_BE_API_URL` | 빌드 | 브라우저가 호출하는 API 경로. Docker 빌드에서는 `/front/api/v1`로 고정 |
| `BACKEND_URL` | 실행 | API 프록시·사이트맵·게시물 상세 페이지가 호출하는 백엔드 origin |
| `IMAGE_ORIGINS` | 빌드 | 본문 이미지를 허용할 출처(CSP `img-src`). 공백으로 여러 개 지정, 기본값은 S3 버킷 |

## 화면

| 경로 | 화면 |
|------|------|
| `/` | 게시물 목록 (`?page=`) |
| `/contents/[id]` | 게시물 상세, 댓글, 링크 공유. 서버에서 조회해 렌더링하고, 없거나 삭제된 게시물은 404 |
| `/categories` | 카테고리 트리. `?cateNo=&cateName=&page=`이면 카테고리별 게시물 목록 |
| `/tags` | 태그 목록. `?tagNo=&tagName=&page=`이면 태그별 게시물 목록 |
| `/search` | 검색 결과 (`?type=&param=&page=`, 검색어 최대 100자) |
| `/about` | 블로그 소개 |
| `/sitemap.xml` | 사이트맵. 요청 시점에 백엔드에서 게시물 목록을 받아 생성하고 1시간 캐시 |
| `/robots.txt` | 크롤러 설정 |

공통 레이아웃에는 헤더(About·카테고리·태그 메뉴, 검색, 다크 모드 전환), 왼쪽 사이드바(프로필, 카테고리), 오른쪽 사이드바(Trending Topics)가 있습니다.

## 프로젝트 구조

```
src/
├── app/
│   ├── layout.tsx                 # Root layout (Bootstrap, GA, 테마 초기화)
│   ├── providers.tsx              # Theme, Responsive 프로바이더
│   ├── page.tsx                   # /
│   ├── contents/[id]/
│   │   ├── page.tsx               # 게시물 조회, 메타데이터 생성, 404·오류 처리 (서버)
│   │   └── ContentsView.tsx       # 본문 렌더링 (브라우저, 서버에서 받은 게시물 사용)
│   ├── categories/page.tsx
│   ├── tags/page.tsx
│   ├── search/page.tsx
│   ├── about/page.tsx
│   ├── sitemap.ts
│   ├── robots.ts
│   └── front/api/v1/[...path]/route.ts   # 백엔드 API 프록시
├── components/                    # 화면별 컴포넌트 (home, contents, categories, tags, search, about, layout)
├── contexts/                      # 테마(다크 모드), 반응형 컨텍스트
├── lib/
│   ├── apiError.ts                # API 오류 응답에서 백엔드 오류 문구(message) 추출
│   ├── markdownSanitize.ts        # 본문 sanitize 스키마
│   ├── params.ts                  # 검색어 길이, page 쿼리 해석
│   ├── site.ts                    # 사이트 주소, 백엔드 주소, 한국 시간 날짜 해석
│   └── fontawesome.ts
└── styles/                        # 전역 CSS, 다크 모드 CSS
```

## API 연동

브라우저는 `NEXT_PUBLIC_BE_API_URL`(`/front/api/v1`)로 요청하고, `app/front/api/v1/[...path]/route.ts`가 `BACKEND_URL`로 중계합니다. 조회(GET)만 중계하고 `.`·`..`이 들어간 경로는 거부하며, 백엔드에 연결할 수 없으면 502를 반환합니다. 오류 응답의 `message`(백엔드 문구)를 화면에 그대로 표시합니다.

| 기능 | 메서드 | 엔드포인트 | 사용처 |
|------|--------|-----------|--------|
| 게시물 목록 | GET | `/contents?page=` | 홈, 사이트맵 |
| 게시물 상세 | GET | `/contents/{ctntNo}` | 상세 화면·메타데이터 (서버에서 요청마다 조회) |
| 게시물 검색 | GET | `/contents/search?type=&param=&page=` | 검색 |
| 카테고리 목록 | GET | `/categories` | 카테고리, 왼쪽 사이드바 |
| 카테고리별 게시물 | GET | `/categories/{cateNo}?page=` | 카테고리 |
| 태그 목록 | GET | `/tags` | 태그, Trending Topics |
| 태그별 게시물 | GET | `/tags/{tagNo}?page=` | 태그 |

사이트맵과 게시물 상세 페이지는 서버에서 `BACKEND_URL`로 직접 호출합니다. 백엔드 날짜(`yyyy-MM-dd HH:mm:ss`)는 한국 시간으로 해석합니다.

## 보안

- 게시물 본문은 저장 시 sanitize되지 않으므로, 렌더링 단계에서 `rehype-sanitize`로 걸러냅니다(`lib/markdownSanitize.ts`).
- `next.config.js`에서 CSP, `X-Content-Type-Options`, `X-Frame-Options` 헤더를 설정합니다. 외부 리소스는 Google Fonts, jsDelivr, Google Analytics, Giscus, 본문 이미지 출처(`IMAGE_ORIGINS`)만 허용합니다.

## 배포

배포는 수동입니다. 브랜치에 push하거나 머지해도 자동으로 배포되지 않고, GitHub Actions에서 workflow를 골라 "Run workflow"로 실행합니다. 각 workflow는 대상 브랜치가 아닌 브랜치로 실행하면 건너뜁니다.

| workflow | 브랜치 | 이미지 | 포트 |
|----------|--------|--------|------|
| Deploy to PRD (`deploy.yml`) | `main` | Docker Hub `ztlog-web-ui:latest` | 3000 (`docker-compose.yml`) |
| Deploy to DEV (`deploy-dev.yml`) | `develop` | GHCR `ztlog-web-ui:dev` | 3001 (`docker-compose.dev.yml`) |

```bash
gh workflow run "Deploy to PRD" --ref main
gh workflow run "Deploy to DEV" --ref develop
```

workflow는 Docker 이미지를 빌드해 레지스트리에 올리고 EC2에서 `docker-compose`로 실행합니다. `BACKEND_URL`은 컨테이너 실행 시 주입합니다. 본문 이미지 출처를 바꾸려면 빌드 인자 `IMAGE_ORIGINS`를 넘깁니다.

작업 브랜치는 PR로 `develop`에 머지한 뒤 `main`으로 올립니다. 백엔드 API에 의존하는 변경은 백엔드를 먼저 배포한 다음 프론트를 배포합니다.
