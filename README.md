# ClearNote

노션의 높은 학습 곡선을 줄인 **쉬운 AI 필기 웹앱** (소프트웨어공학 과제).

폴더 → 노트 **2단계** 구조, **고정 툴바**, **템플릿**으로 바로 시작하고, **로그인·공유·실시간 협업**까지 지원합니다.

## 주요 기능

| 기능 | 설명 |
|------|------|
| **로그인·회원가입** | 이메일/비밀번호, 사용자별 폴더·노트 분리 |
| **노트 편집** | TipTap 리치 텍스트 — 제목, 굵게, 표, 이미지(붙여넣기·드래그) |
| **링크 임베드** | URL 붙여넣기 → 제목·설명·썸네일 미리보기 카드 (Notion 스타일) |
| **템플릿** | 일기, 회의록, 강의 필기 — 섹션별 작성 안내 포함 |
| **휴지통** | 노트 소프트 삭제, 미리보기, 복원, 영구 삭제 |
| **멤버 초대·공유** | 이메일 초대, 편집자/보기 전용 권한 |
| **실시간 협업** | Yjs + Hocuspocus — 여러 사용자 동시 편집·커서 표시 |
| **AI 어시스턴트** | Ollama 로컬 LLM — 사용법 질문·글 다듬기 |
| **다크 테마** | Notion 스타일 어두운 UI |

## 빠른 시작

```bash
# 1. 설치
npm install
cp .env.example .env
npm run db:push

# 2. 웹 앱 실행
npm run dev
```

브라우저에서 **http://localhost:3000** 접속 → 회원가입 후 사용.

> 포트가 이미 사용 중이면 `http://localhost:3001` 등 다른 포트로 안내될 수 있습니다.

## 실행 가이드

### 웹 앱 (필수)

```bash
npm run dev
```

### 실시간 협업 (공유 노트 편집 시)

별도 터미널에서 실행합니다. 브라우저를 열지 않습니다.

```bash
npm run collab:dev
```

`Collab server running on ws://localhost:1234` 메시지가 보이면 정상입니다.

### AI (선택)

[Ollama](https://ollama.com) 설치 후:

```bash
ollama serve
ollama pull llama3.2
```

`.env`에서 모델 변경 가능: `OLLAMA_MODEL=llama3.2`

## 환경 변수

`.env.example`을 복사해 `.env`를 만듭니다.

| 변수 | 설명 |
|------|------|
| `DATABASE_URL` | SQLite DB 경로 |
| `AUTH_SECRET` | 로그인 세션 JWT 서명 키 |
| `OLLAMA_BASE_URL` | Ollama API 주소 |
| `OLLAMA_MODEL` | 사용할 모델명 |
| `COLLAB_PORT` | 협업 WebSocket 포트 (기본 1234) |
| `NEXT_PUBLIC_COLLAB_WS_URL` | 프론트가 접속할 WS URL |

## 프로젝트 구조

```
ClearNote/
├── frontend/          # UI, hooks, API 클라이언트, TipTap 확장
├── backend/           # services, repositories, 도메인
├── ai/                # Ollama 연동
├── collab/            # Hocuspocus 실시간 협업 서버
├── db/                # Prisma 스키마·클라이언트
└── src/app/           # Next.js 페이지·API 라우트
```

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트 | Next.js 15, React 19, Tailwind 4 |
| 에디터 | TipTap (이미지, 표, 링크 임베드, 협업) |
| 인증 | bcrypt, jose (JWT 쿠키) |
| DB | SQLite + Prisma |
| 협업 | Yjs, Hocuspocus |
| AI | Ollama (로컬 LLM) |

## 문서

| 문서 | 내용 |
|------|------|
| [docs/requirements.md](./docs/requirements.md) | 요구사항·기능 명세·수용 기준 |
| [docs/architecture.md](./docs/architecture.md) | 계층 구조·디자인 패턴·데이터 모델 |
| [docs/process.md](./docs/process.md) | 개발 프로세스·코드 배치 규칙 |

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | Next.js 개발 서버 |
| `npm run collab:dev` | 실시간 협업 WebSocket 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm run db:push` | DB 스키마 반영 |
| `npm run db:studio` | Prisma Studio |

## 저장소·일정

- GitHub: https://github.com/So1ky/ClearNote
- 과제 마감: 2026-06-09
