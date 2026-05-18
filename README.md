# ClearNote

노션의 높은 학습 곡선을 줄인 **쉬운 AI 필기 웹앱** (소프트웨어공학 과제).

- 폴더 → 노트 **2단계** 구조
- **고정 툴바** (슬래시 명령 없음)
- **템플릿** 3종: 일기, 회의록, 강의 필기
- **오픈소스 AI**: [Ollama](https://ollama.com) + 오픈 weights 모델

## 프로젝트 구조

```
frontend/   UI 컴포넌트·템플릿
backend/    API 비즈니스 로직 (services)
ai/         Ollama 연동·프롬프트
db/         Prisma 스키마·클라이언트
src/app/    Next.js 라우트 (진입점)
```

자세한 설명: [docs/architecture.md](./docs/architecture.md)

## 요구사항 문서

- [docs/requirements.md](./docs/requirements.md) — 요구사항 분석·기능/비기능 명세
- [docs/architecture.md](./docs/architecture.md) — 아키텍처·디자인 패턴
- [docs/process.md](./docs/process.md)

## 실행 방법

### 1. 의존성 설치

```bash
npm install
cp .env.example .env
npm run db:push
```

### 2. Ollama (AI, 오픈소스)

```bash
# https://ollama.com 설치 후
ollama serve
ollama pull llama3.2
```

`.env`에서 모델명 변경 가능:

```
OLLAMA_MODEL=llama3.2
```

### 3. 개발 서버

```bash
npm run dev
```

브라우저에서 http://localhost:3000

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트 | Next.js 15, React 19, Tailwind 4 |
| 에디터 | TipTap |
| DB | SQLite + Prisma (`db/`) |
| AI | Ollama (로컬 LLM API) |

## 과제 증빙

- 저장소: https://github.com/So1ky/ClearNote
- 이슈/PR로 기능 단위 개발·토의 기록 권장
- 마감: 2026-06-09

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm run db:push` | DB 스키마 반영 |
| `npm run db:studio` | Prisma Studio |
