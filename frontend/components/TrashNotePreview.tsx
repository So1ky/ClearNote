"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { RotateCcw, Trash2 } from "lucide-react";
import type { TrashedNoteSummary } from "@/frontend/types";

interface TrashNotePreviewProps {
  note: TrashedNoteSummary;
  onRestore: () => void;
  onPermanentDelete: () => void;
}

function formatDeletedAt(value: string) {
  return new Date(value).toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TrashNotePreview({ note, onRestore, onPermanentDelete }: TrashNotePreviewProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: false }),
      Heading.configure({ levels: [1, 2] }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { class: "note-image" },
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: note.content,
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "prose-editor" },
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.commands.setContent(note.content, false);
  }, [editor, note.id, note.content]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b border-border bg-warning-bg px-5 py-3">
        <p className="text-sm text-warning-fg">
          휴지통에 있는 노트입니다. 내용을 확인한 뒤 복원하거나 영구 삭제할 수 있습니다.
        </p>
      </div>

      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="min-w-0 text-xs text-muted">
          <span>{note.folder.name}</span>
          <span className="mx-2">·</span>
          <span>{formatDeletedAt(note.deletedAt)} 삭제</span>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={onRestore}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground hover:bg-accent-hover"
          >
            <RotateCcw className="h-4 w-4" />
            복원
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(`"${note.title}"을(를) 영구 삭제할까요? 되돌릴 수 없습니다.`)
              ) {
                onPermanentDelete();
              }
            }}
            className="flex items-center gap-1.5 rounded-lg border border-danger/40 px-3 py-1.5 text-sm font-medium text-danger hover:bg-danger-muted"
          >
            <Trash2 className="h-4 w-4" />
            영구 삭제
          </button>
        </div>
      </div>

      <div className="border-b border-border px-5 py-4">
        <h1 className="text-2xl font-bold text-foreground">{note.title}</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
