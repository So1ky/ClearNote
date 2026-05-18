# 개발 프로세스 (ClearNote)

## 코드 배치 규칙

| 변경 종류 | 폴더 |
|-----------|------|
| UI·컴포넌트 | `frontend/components/` |
| 클라이언트 API | `frontend/api/` |
| 화면 상태·훅 | `frontend/hooks/` |
| 유스케이스·도메인 | `backend/services/`, `backend/domain/` |
| DB 접근 구현 | `backend/repositories/` |
| LLM·프롬프트 | `ai/` |
| 스키마·DB | `db/` |
| HTTP 라우트만 | `src/app/api/` |

새 기능 추가 시 **인터페이스(backend/domain) → 구현 → 서비스 → API → frontend/api → hook → component** 순으로 확장합니다.

## 브랜치 전략

- `main`: 안정 버전
- `feat/*`, `fix/*`: 기능·수정 단위 PR

## 이슈 라벨 (권장)

- `requirements`, `design`, `implementation`, `test`, `docs`
- `mvp`, `v2`

## PR 체크리스트

- [ ] 연결된 Issue 번호
- [ ] 스크린샷 (UI 변경 시)
- [ ] 로컬 실행 확인
- [ ] AI/비밀 파일 미포함

## 바이브코딩 기록 (보고서용)

각 PR 설명에 간단히 기록:

1. AI에게 요청한 프롬프트 요지
2. 수용/수정한 부분
3. 직접 검증한 항목 (테스트·클릭 수 등)
