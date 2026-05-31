"use client";

import { RotateCcw, Trash2, Archive } from "lucide-react";
import type { TrashedNoteSummary } from "@/frontend/types";
import { useState } from "react";

interface TrashPanelProps {
  items: TrashedNoteSummary[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
}

function formatDeletedAt(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TrashPanel({
  items,
  selectedNoteId,
  onSelectNote,
  onRestore,
  onPermanentDelete,
}: TrashPanelProps) {
  const [open, setOpen] = useState(items.length > 0);

  return (
    <div className="border-t border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-white"
      >
        <span className="flex items-center gap-2">
          <Archive className="h-4 w-4 text-slate-400" />
          휴지통
          {items.length > 0 && (
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
              {items.length}
            </span>
          )}
        </span>
        <span className="text-xs text-slate-400">{open ? "접기" : "펼치기"}</span>
      </button>

      {open && (
        <div className="max-h-48 overflow-y-auto border-t border-slate-200 px-2 py-2">
          {items.length === 0 ? (
            <p className="px-2 py-3 text-xs text-slate-400">휴지통이 비어 있습니다.</p>
          ) : (
            <ul className="space-y-1">
              {items.map((note) => (
                <li
                  key={note.id}
                  className={`group rounded-md border bg-white px-2 py-2 ${
                    selectedNoteId === note.id
                      ? "border-indigo-300 bg-indigo-50"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectNote(note.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-medium text-slate-700">{note.title}</p>
                      <p className="truncate text-xs text-slate-400">
                        {note.folder.name} · {formatDeletedAt(note.deletedAt)}
                      </p>
                    </button>
                    <div className="flex shrink-0 gap-0.5">
                      <button
                        type="button"
                        title="복원"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRestore(note.id);
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="영구 삭제"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (
                            window.confirm(
                              `"${note.title}"을(를) 영구 삭제할까요? 되돌릴 수 없습니다.`
                            )
                          ) {
                            onPermanentDelete(note.id);
                          }
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
