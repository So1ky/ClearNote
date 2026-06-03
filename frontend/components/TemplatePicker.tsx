"use client";

import { NOTE_TEMPLATES, type TemplateId } from "@/frontend/lib/templates";
import { APP_HELP_TIPS } from "@/frontend/lib/helpContent";
import { FileText, Users, GraduationCap, HelpCircle } from "lucide-react";

const ICONS: Record<TemplateId, React.ReactNode> = {
  diary: <FileText className="h-6 w-6 text-accent" />,
  meeting: <Users className="h-6 w-6 text-success" />,
  lecture: <GraduationCap className="h-6 w-6 text-warning-fg" />,
};

interface TemplatePickerProps {
  onSelect: (templateId: TemplateId) => void;
  disabled?: boolean;
}

export function TemplatePicker({ onSelect, disabled }: TemplatePickerProps) {
  return (
    <div className="flex flex-1 flex-col items-center overflow-y-auto bg-background p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          ClearNote에 오신 것을 환영합니다
        </h1>
        <p className="mt-2 text-muted-foreground">
          템플릿을 고르거나, 폴더를 선택한 뒤 사이드바 「노트」로 빈 노트를 만들 수 있습니다.
        </p>
      </div>

      <div className="mt-8 grid w-full max-w-2xl gap-4 sm:grid-cols-3">
        {NOTE_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(t.id)}
            className="group flex flex-col rounded-lg border border-border bg-card p-5 text-left transition hover:border-muted hover:bg-surface-hover disabled:opacity-50"
          >
            <div className="mb-3 w-fit rounded-lg bg-surface p-2 group-hover:bg-accent-muted">
              {ICONS[t.id]}
            </div>
            <span className="font-semibold text-foreground">{t.label}</span>
            <span className="mt-1 text-sm text-muted">{t.description}</span>
          </button>
        ))}
      </div>

      <section className="mt-10 w-full max-w-2xl rounded-lg border border-border bg-card p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <HelpCircle className="h-4 w-4 text-accent" />
          도움말
        </h2>
        <ul className="mt-4 space-y-4">
          {APP_HELP_TIPS.map((tip) => (
            <li key={tip.title}>
              <p className="text-sm font-medium text-foreground">{tip.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-muted">{tip.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
