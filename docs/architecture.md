# ClearNote 아키텍처 및 설계

> 요구사항 분석 완료 후 확정한 구조·패턴 문서 (v1 기능 반영)  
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
    Ext[TipTap Extensions]
  end
  subgraph application [응용 계층]
    Routes[Next.js API Routes]
    Services[Auth / Folder / Note / Share / Image / LinkPreview / Ai]
  end
  subgraph realtime [실시간 협업]
    Collab[Hocuspocus Server]
    Yjs[Yjs CRDT]
  end
  subgraph infrastructure [인프라 계층]
    Repo[Prisma Repositories]
    LLM[Ollama Provider]
    DB[(SQLite)]
  end
  UI --> Hooks --> ClientAPI --> Routes --> Services
  Services --> Repo --> DB
  Services --> LLM
  Ext --> UI
  UI --> Collab
  Collab --> Yjs
  Collab --> Repo
```

| 계층 | 폴더 | 책임 |
|------|------|------|
| 표현 | `frontend/` | 화면·사용자 입력·상태·TipTap 확장 |
| 응용 | `backend/services/`, `src/app/api/` | 유스케이스·HTTP 어댑터·권한 검사 |
| 실시간 | `collab/` | WebSocket 협업, Yjs 문서 동기화·저장 |
| 인프라 | `backend/repositories/`, `ai/`, `db/` | DB·외부 LLM·파일 저장 |

### 1.2 배포 관점

| 프로세스 | 역할 | 실행 |
|----------|------|------|
| **Next.js** | 웹 UI + REST API | `npm run dev` |
| **Hocuspocus** | 실시간 협업 WebSocket | `npm run collab:dev` |
| **Ollama** | 로컬 LLM (선택) | `ollama serve` |

### 1.3 모듈 구조

`frontend`, `backend`, `ai`, `db`, `collab`로 **기술·역할 단위** 분리.

---

## 2. 디자인 패턴

### 2.1 백엔드

| 패턴 | 적용 위치 | 목적 |
|------|-----------|------|
| **Repository** | `IUserRepository`, `IFolderRepository`, `INoteRepository`, `IShareRepository`, `IImageRepository` | 영속성 캡슐화 |
| **Service Layer** | `AuthService`, `FolderService`, `NoteService`, `ShareService`, `ImageService`, `LinkPreviewService`, `AiService` | 유스케이스 로직 |
| **Dependency Injection** | 생성자로 Repository/Provider 주입 | 구현체 교체·테스트 |
| **Composition Root** | `backend/container.ts` | 의존성 한곳에서 조립 |
| **Strategy** | `IChatProvider` ← `OllamaChatProvider` | LLM 백엔드 교체 |
| **Adapter** | `src/app/api/*` | HTTP ↔ Service 변환 |
| **Access Control** | `backend/lib/noteAccess.ts` | 노트 소유자·멤버 권한 (owner/editor/viewer) |

### 2.2 프론트엔드

| 패턴 | 적용 위치 | 목적 |
|------|-----------|------|
| **Custom Hook** | `useAuth`, `useFolders`, `useNoteEditor`, `useTrash`, `useAiChat` | UI와 상태 분리 |
| **Facade** | `useNoteWorkspace` | 폴더·노트·휴지통·공유 유스케이스 통합 |
| **API Client** | `frontend/api/*` | HTTP 단일 진입점, 쿠키 인증 |
| **Presentational 분리** | `ClearNoteApp` vs `Sidebar`/`NoteEditor`/`CollabNoteEditor` | 조합은 얇게, 표시는 하위 위임 |
| **Template** | `frontend/lib/templates.ts` | 일기·회의록·강의 필기 초기 HTML |
| **TipTap Extension** | `frontend/extensions/LinkEmbed.tsx` | 링크 임베드 노드·React NodeView |

### 2.3 공통 원칙

| 원칙 | 적용 |
|------|------|
| **SOLID — SRP** | Service·Hook·Component 각각 단일 책임 |
| **SOLID — OCP** | `IChatProvider` 확장으로 LLM 추가 |
| **SOLID — DIP** | Service → Interface, 구현은 Repository |
| **낮은 결합** | UI는 `/api`만 알고, Service는 HTTP 세부사항을 모름 |
| **높은 응집** | 기능별 Service + Hook + API 클라이언트 묶음 |

---

## 3. 주요 설계 결정 (ADR 요약)

| 결정 | 대안 | 선택 이유 |
|------|------|-----------|
| 폴더→노트 2단계만 | 노션식 무한 중첩 | 학습 곡선·위치 파악 용이 |
| `/` 대신 고정 툴바 | 슬래시 커맨드 | 초보자에게 명시적 |
| Ollama 로컬 LLM | OpenAI API | 오픈소스·비용 |
| Prisma + SQLite | PostgreSQL | 로컬 실행 단순화 |
| JWT HTTP-only 쿠키 | localStorage 토큰 | XSS 완화 |
| Yjs + Hocuspocus | 자체 WebSocket | CRDT·TipTap 협업 생태계 |
| 링크 미리보기 서버 fetch | 클라이언트 직접 fetch | CORS·봇 차단 우회, oEmbed 폴백 |
| 소프트 삭제 (`deletedAt`) | 즉시 영구 삭제 | 휴지통·복원 UX |

---

## 4. 디렉터리 구조

```
ClearNote/
├── frontend/
│   ├── api/                 # HTTP 클라이언트 (auth, note, trash, share, image, link-preview)
│   ├── components/          # UI (Sidebar, NoteEditor, CollabNoteEditor, ShareModal, …)
│   ├── extensions/          # TipTap 확장 (LinkEmbed)
│   ├── hooks/               # useAuth, useNoteWorkspace, useTrash, …
│   ├── lib/                 # templates, helpContent, editorExtensions, linkEmbedInsert
│   └── types/
├── backend/
│   ├── domain/              # Repository 인터페이스·타입
│   ├── lib/                 # session, noteAccess, collabExtensions, linkEmbedAttributes
│   ├── repositories/        # Prisma 구현
│   ├── services/            # 비즈니스 로직
│   └── container.ts
├── collab/
│   └── server.ts            # Hocuspocus 협업 서버
├── ai/
├── db/
└── src/app/
    ├── api/                 # REST 엔드포인트
    ├── login/, signup/      # 인증 페이지
    └── invite/[token]/      # 초대 수락
```

## 5. 의존 방향

```
components → hooks → api → routes → services → repositories → db
                                    ↘ IChatProvider (ai/)
CollabNoteEditor → HocuspocusProvider → collab/server → prisma
```

역방향 의존 없음: `repositories` → `services`, `db` → `frontend` 금지.

## 6. 데이터 모델

```
User 1 ── * Folder 1 ── * Note
  │                      │
  │                      ├── deletedAt (휴지통)
  │                      ├── yjsState (협업 문서)
  │                      ├── * NoteMember (공유 멤버)
  │                      └── * NoteInvite (대기 초대)
  └── * Image (업로드 파일)
```

### 주요 엔티티

| 모델 | 설명 |
|------|------|
| `User` | 이메일, 이름, bcrypt 비밀번호 |
| `Folder` | 사용자 소유 폴더 |
| `Note` | 제목, HTML 본문, 태그, 소프트 삭제, Yjs 상태 |
| `NoteMember` | 노트별 멤버·역할 (`editor` / `viewer`) |
| `NoteInvite` | 이메일 초대·토큰·만료 |
| `Image` | 사용자 업로드 이미지 (노트 연결 선택) |

## 7. API 개요

| 경로 | 설명 |
|------|------|
| `/api/auth/*` | 회원가입, 로그인, 로그아웃, 세션, WS 토큰 |
| `/api/folders`, `/api/notes` | 폴더·노트 CRUD |
| `/api/trash` | 휴지통 목록·복원·영구 삭제 |
| `/api/notes/[id]/members` | 멤버 목록·초대·제거 |
| `/api/notes/shared` | 공유받은 노트 목록 |
| `/api/invites/[token]/accept` | 초대 수락 |
| `/api/images` | 이미지 업로드·조회 |
| `/api/link-preview` | URL 메타데이터 (OG + oEmbed 폴백) |
| `/api/ai/chat` | Ollama 채팅 |

## 8. 실시간 협업 흐름

1. 사용자가 공유 노트를 열면 `CollabNoteEditor`가 `/api/auth/ws-token`으로 JWT를 받는다.
2. `HocuspocusProvider`가 `collab/server`에 WebSocket 연결한다.
3. 서버가 `onAuthenticate`에서 JWT·노트 접근 권한을 검증한다.
4. `onLoadDocument`에서 DB의 `yjsState` 또는 HTML을 Yjs 문서로 시드한다.
5. 편집 시 Yjs가 동기화되고, `onStoreDocument`에서 HTML·`yjsState`를 DB에 저장한다.

## 9. 링크 임베드 흐름

1. 사용자가 URL만 붙여넣으면 `linkEmbedInsert`가 TipTap `linkEmbed` 노드를 삽입한다.
2. `/api/link-preview`가 HTML Open Graph 메타를 파싱한다.
3. 봇 차단(403 등) 시 **noembed.com** oEmbed API로 폴백한다.
4. 제목·설명·썸네일이 노드 속성에 저장되고, HTML `data-*` 속성으로 영속화된다.

## 10. 경로 별칭

| 별칭 | 폴더 |
|------|------|
| `@/frontend/*` | `frontend/` |
| `@/backend/*` | `backend/` |
| `@/ai/*` | `ai/` |
| `@/db/*` | `db/` |
