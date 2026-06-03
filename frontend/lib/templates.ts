export type TemplateId = "diary" | "meeting" | "lecture";

export interface NoteTemplate {
  id: TemplateId;
  label: string;
  description: string;
  title: string;
  content: string;
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: "diary",
    label: "일기",
    description: "오늘의 기분과 하루를 기록",
    title: "오늘의 일기",
    content: `<h2>오늘의 한 줄</h2><p><em>오늘 하루를 한 문장으로 적어 보세요.</em></p><h2>좋았던 일</h2><p><em>기억에 남는 순간을 적어 보세요.</em></p><h2>내일 할 일</h2><p><em>내일 하고 싶은 일을 적어 보세요.</em></p>`,
  },
  {
    id: "meeting",
    label: "회의록",
    description: "참석자·안건·결정 사항",
    title: "회의록",
    content: `<h2>회의 정보</h2><p><strong>일시:</strong> <em>예: 2026년 6월 1일 14:00</em></p><p><strong>참석:</strong> <em>참석자 이름을 적어 보세요.</em></p><h2>안건</h2><p><em>논의할 주제를 적어 보세요.</em></p><h2>결정 사항</h2><p><em>회의에서 정한 내용을 적어 보세요.</em></p><h2>다음 액션</h2><p><em>담당자와 할 일을 적어 보세요.</em></p>`,
  },
  {
    id: "lecture",
    label: "강의 필기",
    description: "핵심 개념과 질문",
    title: "강의 필기",
    content: `<h2>주제</h2><p><em>강의·챕터 제목을 적어 보세요.</em></p><h2>핵심 개념</h2><p><em>중요한 개념을 bullet로 정리해 보세요.</em></p><h2>예시 / 정리</h2><p><em>예시나 요약을 적어 보세요.</em></p><h2>질문</h2><p><em>이해가 안 된 부분을 적어 보세요.</em></p>`,
  },
];

export function getTemplate(id: TemplateId): NoteTemplate | undefined {
  return NOTE_TEMPLATES.find((t) => t.id === id);
}
