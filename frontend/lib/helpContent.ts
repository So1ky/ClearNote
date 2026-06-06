/** 새 노트 생성 시 기본으로 들어가는 안내 본문 (HTML) */
export const DEFAULT_NOTE_CONTENT = `<h2>시작하기</h2><p>이 안내는 지우고 자유롭게 적어 보세요.</p><ul><li><strong>노트</strong> 버튼 — 빈 노트 추가</li><li><strong>링크</strong> — URL을 붙여넣으면 미리보기 카드로 표시 (클릭 시 사이트 이동)</li><li><strong>툴바</strong> — 제목, 굵게, 표, 이미지 (붙여넣기·드래그로 이미지 삽입)</li><li><strong>AI 도움</strong> (우측 하단) — 사용법·정리 질문</li><li><strong>공유</strong> — 이메일로 멤버 초대, 실시간 공동 편집</li><li><strong>휴지통</strong> — 삭제한 노트 복원·영구 삭제</li></ul><h2>메모</h2><p></p>`;

export const APP_HELP_TIPS = [
  {
    title: "노트 만들기",
    body: "폴더를 선택한 뒤 사이드바 「노트」를 누르거나, 아래 템플릿을 골라 바로 시작하세요.",
  },
  {
    title: "링크·이미지",
    body: "URL을 붙여넣으면 링크 카드가 만들어집니다. 이미지는 툴바·붙여넣기·드래그로 넣을 수 있습니다.",
  },
  {
    title: "공유·협업",
    body: "노트를 연 상태에서 「공유」로 멤버를 초대하면 함께 실시간으로 편집할 수 있습니다.",
  },
  {
    title: "AI 도움",
    body: "우측 하단 버튼으로 ClearNote 사용법이나 글 다듬기를 물어볼 수 있습니다.",
  },
] as const;
