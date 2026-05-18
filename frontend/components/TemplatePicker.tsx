"use client";

import { NOTE_TEMPLATES, type TemplateId } from "@/frontend/lib/templates";
import { FileText, Users, GraduationCap } from "lucide-react";

const ICONS: Record<TemplateId, React.ReactNode> = {
  diary: <FileText className="h-6 w-6 text-indigo-500" />,
  meeting: <Users className="h-6 w-6 text-emerald-500" />,
  lecture: <GraduationCap className="h-6 w-6 text-amber-500" />,
};

interface TemplatePickerProps {
  onSelect: (templateId: TemplateId) => void;
  disabled?: boolean;
}

export function TemplatePicker({ onSelect, disabled }: TemplatePickerProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8">
      <div className="max-w-lg text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          ClearNote에 오신 것을 환영합니다
        </h1>
        <p className="mt-2 text-slate-600">
          복잡한 명령 없이, 템플릿 한 번 클릭으로 시작하세요.
        </p>
      </div>
      <div className="mt-8 grid w-full max-w-2xl gap-4 sm:grid-cols-3">
        {NOTE_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(t.id)}
            className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-md disabled:opacity-50"
          >
            <div className="mb-3 w-fit rounded-lg bg-slate-50 p-2 group-hover:bg-indigo-50">
              {ICONS[t.id]}
            </div>
            <span className="font-semibold text-slate-900">{t.label}</span>
            <span className="mt-1 text-sm text-slate-500">{t.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
