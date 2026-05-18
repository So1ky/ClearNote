# ClearNote 프로젝트 구조

역할별로 폴더를 분리하고, **SOLID·낮은 결합·높은 응집**을 적용했습니다.

```
ClearNote/
├── frontend/              # UI (표현 계층)
│   ├── api/               # HTTP 클라이언트 — fetch 단일 책임
│   ├── hooks/             # 상태·유스케이스 (useFolders, useNoteEditor…)
│   ├── components/        # 화면 조합 (얇은 컴포넌트)
│   ├── lib/
│   └── types/
├── backend/               # 서버 비즈니스 로직
│   ├── domain/            # 인터페이스·도메인 타입 (DIP)
│   ├── repositories/      # Prisma 구현체
│   ├── services/          # 유스케이스 (FolderService, NoteService…)
│   └── container.ts       # Composition Root (의존성 조립)
├── ai/
│   └── ollamaProvider.ts  # IChatProvider 구현 (교체 가능)
├── db/
│   ├── prisma/schema.prisma
│   └── client.ts
└── src/app/api/           # HTTP 진입점 → container의 서비스 호출
```

## SOLID 적용 요약

| 원칙 | 적용 |
|------|------|
| **S**RP | `FolderService` / `NoteService` / `AiService`, `useFolders` / `useNoteEditor` 등 역할 분리 |
| **O**CP | `IChatProvider` — Ollama 외 다른 LLM 추가 시 Provider만 교체 |
| **L**SP | `PrismaFolderRepository` 등이 `IFolderRepository` 계약 준수 |
| **I**SP | 폴더·노트·채팅 Repository/Provider 인터페이스 분리 |
| **D**IP | 서비스 → 인터페이스 의존, `container.ts`에서 구현체 주입 |

## 의존 방향 (결합도 ↓)

```
components  →  hooks  →  api  →  /api/routes  →  services  →  repositories  →  db
                                                      ↘  ai (IChatProvider)
```

- UI는 `fetch`를 직접 호출하지 않음 → `frontend/api`
- API 라우트는 Prisma를 직접 호출하지 않음 → `backend/container`
- AI 서비스는 Ollama HTTP를 직접 호출하지 않음 → `OllamaChatProvider`

## 경로 별칭

| 별칭 | 폴더 |
|------|------|
| `@/frontend/*` | `frontend/` |
| `@/backend/*` | `backend/` |
| `@/ai/*` | `ai/` |
| `@/db/*` | `db/` |
