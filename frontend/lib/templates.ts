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
    content: `<h2>오늘의 한 줄</h2><p></p><h2>좋았던 일</h2><p></p><h2>내일 할 일</h2><p></p>`,
  },
  {
    id: "meeting",
    label: "회의록",
    description: "참석자·안건·결정 사항",
    title: "회의록",
    content: `<h2>회의 정보</h2><p><strong>일시:</strong> </p><p><strong>참석:</strong> </p><h2>안건</h2><p></p><h2>결정 사항</h2><p></p><h2>다음 액션</h2><p></p>`,
  },
  {
    id: "lecture",
    label: "강의 필기",
    description: "핵심 개념과 질문",
    title: "강의 필기",
    content: `<h2>주제</h2><p></p><h2>핵심 개념</h2><p></p><h2>예시 / 정리</h2><p></p><h2>질문</h2><p></p>`,
  },
];

export function getTemplate(id: TemplateId): NoteTemplate | undefined {
  return NOTE_TEMPLATES.find((t) => t.id === id);
}
