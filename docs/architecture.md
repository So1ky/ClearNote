# ClearNote 프로젝트 구조

역할별로 폴더를 분리했습니다. Next.js App Router(`src/app`)는 라우팅·API 진입점만 담당합니다.

```
ClearNote/
├── frontend/          # UI (React 컴포넌트, 템플릿, 타입)
│   ├── components/
│   ├── lib/
│   └── types/
├── backend/           # 비즈니스 로직 (서비스 레이어)
│   └── services/
├── ai/                # 오픈소스 LLM (Ollama) 연동
│   ├── ollama.ts
│   └── prompts.ts
├── db/                # 데이터베이스 (Prisma + SQLite)
│   ├── prisma/schema.prisma
│   └── client.ts
├── src/app/           # Next.js 라우트 (얇은 핸들러)
│   ├── api/           # → backend/services 호출
│   ├── page.tsx
│   └── layout.tsx
└── docs/              # 요구사항·프로세스·아키텍처
```

## 의존 방향

```
frontend  →  /api/*  →  backend/services  →  db
                              ↓
                            ai (Ollama)
```

- **frontend**: `fetch('/api/...')`로만 백엔드 접근
- **src/app/api**: HTTP 파싱·응답만, 로직은 `backend/services`
- **db**: Prisma 클라이언트 단일 진입 (`db/client.ts`)
- **ai**: Ollama API; `backend/services/aiService`가 래핑

## 경로 별칭 (tsconfig)

| 별칭 | 폴더 |
|------|------|
| `@/frontend/*` | `frontend/` |
| `@/backend/*` | `backend/` |
| `@/ai/*` | `ai/` |
| `@/db/*` | `db/` |
| `@/*` | 프로젝트 루트 |
