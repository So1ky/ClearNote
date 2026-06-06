# 개발 프로세스 (ClearNote)

## 구현 현황 요약

| 영역 | 포함 기능 |
|------|-----------|
| 인증 | 회원가입, 로그인, JWT 세션, 미들웨어 보호 |
| 노트 | CRUD, 자동 저장, 템플릿, 도움말, 다크 테마 |
| 에디터 | TipTap — 제목, 굵게, 표, 이미지, 링크 임베드 |
| 휴지통 | 소프트 삭제, 미리보기, 복원, 영구 삭제 |
| 공유·협업 | 멤버 초대, 권한, 실시간 편집 (Yjs/Hocuspocus) |
| AI | Ollama 로컬 LLM 채팅 패널 |

상세 요구사항: [requirements.md](./requirements.md) · 아키텍처: [architecture.md](./architecture.md)

## 코드 배치 규칙

| 변경 종류 | 폴더 |
|-----------|------|
| UI·컴포넌트 | `frontend/components/` |
| TipTap 확장 | `frontend/extensions/` |
| 클라이언트 API | `frontend/api/` |
| 화면 상태·훅 | `frontend/hooks/` |
| 에디터·도움말 유틸 | `frontend/lib/` |
| 유스케이스·도메인 | `backend/services/`, `backend/domain/` |
| 권한·세션·공통 lib | `backend/lib/` |
| DB 접근 구현 | `backend/repositories/` |
| LLM·프롬프트 | `ai/` |
| 협업 WebSocket | `collab/` |
| 스키마·DB | `db/` |
| HTTP 라우트·페이지 | `src/app/` |

새 기능 추가 시 **인터페이스(backend/domain) → 구현 → 서비스 → API → frontend/api → hook → component** 순으로 확장합니다.

## 브랜치 전략

- `main`: 안정 버전
- `develop`: 통합 개발 브랜치
- `feat/*`, `fix/*`: 기능·수정 단위 PR

## 이슈 라벨 (권장)

- `requirements`, `design`, `implementation`, `test`, `docs`
- `mvp`, `v1`, `v2`

## PR 체크리스트

- [ ] 연결된 Issue 번호
- [ ] 스크린샷 (UI 변경 시)
- [ ] 로컬 실행 확인 (`npm run dev`, 필요 시 `npm run collab:dev`)
- [ ] AI/비밀 파일 미포함

## 로컬 실행 체크리스트

```bash
npm install && cp .env.example .env && npm run db:push
npm run dev                    # http://localhost:3000
npm run collab:dev             # 공유 노트 실시간 편집 시 (별도 터미널)
ollama serve && ollama pull llama3.2   # AI 사용 시
```

## 바이브코딩 기록 (보고서용)

각 PR 설명에 간단히 기록:

1. AI에게 요청한 프롬프트 요지
2. 수용/수정한 부분
3. 직접 검증한 항목 (테스트·클릭 수 등)

## 주요 커밋 흐름 (참고)

| 기능 | 요약 |
|------|------|
| MVP | 폴더·노트·템플릿·툴바·AI |
| 로그인 | 인증·사용자별 데이터 |
| 이미지 | 업로드·에디터 삽입 |
| 휴지통 | 소프트 삭제·미리보기 |
| 협업 | 멤버 초대·실시간 편집 |
| UI | 다크 테마·도움말 |
| 링크 임베드 | URL 미리보기 카드 |
