# ClearNote 아키텍처 및 설계

> 요구사항 분석 완료 후 확정한 구조·패턴 문서  
> 관련: [requirements.md](./requirements.md)

## 1. 아키텍처 스타일

### 1.1 전체: 계층형 아키텍처 (Layered Architecture)

클라이언트·서버·데이터를 **역할별 계층**으로 나누어, 상위 계층은 하위 계층에만 의존한다.

```mermaid
flowchart TB
  subgraph presentation [표현 계층]
    UI[React Components]
    Hooks[Custom Hooks]
    ClientAPI[frontend/api]
  end
  subgraph application [응용 계층]
    Routes[Next.js API Routes]
    Services[FolderService / NoteService / AiService]
  end
  subgraph infrastructure [인프라 계층]
    Repo[Prisma Repositories]
    LLM[Ollama Provider]
    DB[(SQLite)]
  end
  UI --> Hooks --> ClientAPI --> Routes --> Services
  Services --> Repo --> DB
  Services --> LLM
```

| 계층 | 폴더 | 책임 |
|------|------|------|
| 표현 | `frontend/` | 화면·사용자 입력·상태 |
| 응용 | `backend/services/`, `src/app/api/` | 유스케이스·HTTP 어댑터 |
| 인프라 | `backend/repositories/`, `ai/`, `db/` | DB·외부 LLM 연동 |

### 1.2 배포 관점: 클라이언트–서버 (Next.js 풀스택)

- **클라이언트**: 브라우저에서 React SPA 형태로 동작
- **서버**: Next.js API Routes가 JSON REST 형태로 응답
- **데이터**: SQLite 파일 DB (로컬·데모용)

### 1.3 모듈 구조: 역할 기반 패키지 (Package by Feature / Layer)

`frontend`, `backend`, `ai`, `db`로 **기술·역할 단위** 분리 → 응집도 ↑, 변경 영향 범위 ↓.

---

## 2. 디자인 패턴

### 2.1 백엔드

| 패턴 | 적용 위치 | 목적 |
|------|-----------|------|
| **Repository** | `IFolderRepository`, `INoteRepository` + `Prisma*Repository` | 영속성 로직 캡슐화, Service와 DB 분리 |
| **Service Layer** | `FolderService`, `NoteService`, `AiService` | 도메인·유스케이스 로직 집중 (응집) |
| **Dependency Injection** | 생성자로 Repository/Provider 주입 | 구현체 교체·테스트 용이 |
| **Composition Root** | `backend/container.ts` | 의존성을 한곳에서 조립, 결합도 ↓ |
| **Strategy** | `IChatProvider` ← `OllamaChatProvider` | LLM 백엔드 교체 (Ollama → 다른 API) |
| **Adapter** | `src/app/api/*` | HTTP 요청/응답 ↔ Service 호출 변환 |

### 2.2 프론트엔드

| 패턴 | 적용 위치 | 목적 |
|------|-----------|------|
| **Custom Hook** | `useFolders`, `useNoteEditor`, `useAiChat` | UI와 상태·부수효과 분리 (SRP) |
| **Facade** | `useNoteWorkspace` | 폴더·노트·선택 유스케이스를 하나의 API로 단순화 |
| **API Client** | `frontend/api/*` | `fetch` 중복 제거, HTTP 단일 진입점 |
| **Presentational 분리** | `ClearNoteApp` vs `Sidebar`/`NoteEditor` | 조합 컴포넌트는 얇게, 표시는 하위에 위임 |
| **Template** | `frontend/lib/templates.ts` | 일기·회의록·강의 필기 초기 HTML 제공 |

### 2.3 공통 원칙

| 원칙 | 적용 |
|------|------|
| **SOLID — SRP** | Service·Hook·Component 각각 단일 책임 |
| **SOLID — OCP** | `IChatProvider` 확장으로 LLM 추가, 기존 Service 수정 최소화 |
| **SOLID — DIP** | Service → Interface, 구현은 Repository/Provider |
| **낮은 결합** | UI는 `/api`만 알고, Service는 Prisma/Ollama HTTP를 모름 |
| **높은 응집** | 폴더 관련 코드는 `folderService` + `useFolders` + `folderApi`에만 |

---

## 3. 주요 설계 결정 (ADR 요약)

| 결정 | 대안 | 선택 이유 |
|------|------|-----------|
| 폴더→노트 2단계만 | 노션식 무한 중첩 | 학습 곡선·위치 파악 용이 (FR-01) |
| `/` 대신 고정 툴바 | 슬래시 커맨드 | 초보자에게 명시적 (FR-03) |
| Ollama 로컬 LLM | OpenAI API | 오픈소스·비용·과제 NFR-03 |
| Prisma + SQLite | PostgreSQL | 개인 과제·로컬 실행 단순화 |
| Repository 인터페이스 | Service에서 Prisma 직접 호출 | DIP·단위 테스트·보고서 설계 근거 |

---

## 4. 디렉터리 구조

```
ClearNote/
├── frontend/              # 표현 계층
│   ├── api/               # HTTP 클라이언트
│   ├── hooks/             # 상태·유스케이스 Facade
│   ├── components/
│   ├── lib/
│   └── types/
├── backend/               # 응용 계층
│   ├── domain/            # 인터페이스·도메인 타입
│   ├── repositories/      # Repository 구현
│   ├── services/          # Service Layer
│   └── container.ts       # Composition Root
├── ai/                    # LLM Strategy 구현
├── db/                    # 영속성 스키마·클라이언트
└── src/app/api/           # HTTP Adapter (Next.js)
```

## 5. 의존 방향

```
components → hooks → api → routes → services → repositories → db
                                    ↘ IChatProvider (ai/)
```

- **금지 방향**: `repositories` → `services`, `db` → `frontend` (역방향 의존 없음)

## 6. 데이터 모델 (개념)

```
Folder 1 ── * Note
  id          id, title, content, tags, folderId
  name
```

## 7. 경로 별칭

| 별칭 | 폴더 |
|------|------|
| `@/frontend/*` | `frontend/` |
| `@/backend/*` | `backend/` |
| `@/ai/*` | `ai/` |
| `@/db/*` | `db/` |
