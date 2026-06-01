"use client";

import {
  ChevronDown,
  ChevronRight,
  FolderPlus,
  FilePlus,
  Trash2,
  Folder,
  FileText,
  LogOut,
  Users,
} from "lucide-react";
import type { AuthUser, FolderWithNotes, NoteSummary, TrashedNoteSummary } from "@/frontend/types";
import { TrashPanel } from "./TrashPanel";
import { useState } from "react";

interface SidebarProps {
  user: AuthUser;
  folders: FolderWithNotes[];
  sharedNotes: NoteSummary[];
  trashedNotes: TrashedNoteSummary[];
  selectedFolderId: string | null;
  selectedNoteId: string | null;
  selectedTrashedNoteId: string | null;
  onSelectFolder: (id: string) => void;
  onSelectNote: (id: string) => void;
  onSelectSharedNote: (id: string) => void;
  onSelectTrashedNote: (id: string) => void;
  onCreateFolder: () => void;
  onCreateNote: () => void;
  onDeleteFolder: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onRestoreNote: (id: string) => void;
  onPermanentDeleteNote: (id: string) => void;
  onLogout: () => void;
}

export function Sidebar({
  user,
  folders,
  sharedNotes,
  trashedNotes,
  selectedFolderId,
  selectedNoteId,
  selectedTrashedNoteId,
  onSelectFolder,
  onSelectNote,
  onSelectSharedNote,
  onSelectTrashedNote,
  onCreateFolder,
  onCreateNote,
  onDeleteFolder,
  onDeleteNote,
  onRestoreNote,
  onPermanentDeleteNote,
  onLogout,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const isExpanded = (id: string) => expanded[id] !== false;

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-50">
      <div className="border-b border-slate-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-indigo-600">ClearNote</span>
          <button
            type="button"
            onClick={onLogout}
            title="로그아웃"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1 truncate text-xs text-slate-500">{user.name}</p>
      </div>
      <div className="flex gap-1 border-b border-slate-200 p-2">
        <button
          type="button"
          onClick={onCreateFolder}
          className="flex flex-1 items-center justify-center gap-1 rounded-md bg-white px-2 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-100"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          폴더
        </button>
        <button
          type="button"
          onClick={onCreateNote}
          disabled={!selectedFolderId}
          className="flex flex-1 items-center justify-center gap-1 rounded-md bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          <FilePlus className="h-3.5 w-3.5" />
          노트
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        {folders.map((folder) => (
          <div key={folder.id} className="mb-1">
            <div className="group flex items-center gap-1 rounded-md hover:bg-white">
              <button
                type="button"
                onClick={() =>
                  setExpanded((e) => ({ ...e, [folder.id]: !isExpanded(folder.id) }))
                }
                className="p-1 text-slate-400"
              >
                {isExpanded(folder.id) ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className={`flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${
                  selectedFolderId === folder.id && !selectedNoteId
                    ? "bg-indigo-50 font-medium text-indigo-700"
                    : "text-slate-700"
                }`}
              >
                <Folder className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate">{folder.name}</span>
              </button>
              <button
                type="button"
                title="폴더 삭제"
                onClick={() => onDeleteFolder(folder.id)}
                className="mr-1 hidden rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 group-hover:block"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            {isExpanded(folder.id) && (
              <ul className="ml-6 mt-0.5 space-y-0.5 border-l border-slate-200 pl-2">
                {folder.notes.map((note) => (
                  <li key={note.id} className="group flex items-center">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFolder(folder.id);
                        onSelectNote(note.id);
                      }}
                      className={`flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${
                        selectedNoteId === note.id
                          ? "bg-indigo-100 font-medium text-indigo-800"
                          : "text-slate-600 hover:bg-white"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{note.title}</span>
                    </button>
                    <button
                      type="button"
                      title="휴지통으로 이동"
                      onClick={() => onDeleteNote(note.id)}
                      className="hidden rounded p-1 text-slate-400 hover:text-red-600 group-hover:block"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                ))}
                {folder.notes.length === 0 && (
                  <li className="px-2 py-1 text-xs text-slate-400">노트 없음</li>
                )}
              </ul>
            )}
          </div>
        ))}
        {sharedNotes.length > 0 && (
          <div className="mt-4 border-t border-slate-200 pt-3">
            <p className="mb-2 flex items-center gap-1.5 px-2 text-xs font-medium uppercase text-slate-400">
              <Users className="h-3.5 w-3.5" />
              공유받은 노트
            </p>
            <ul className="space-y-0.5">
              {sharedNotes.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSharedNote(note.id)}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${
                      selectedNoteId === note.id
                        ? "bg-indigo-100 font-medium text-indigo-800"
                        : "text-slate-600 hover:bg-white"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{note.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
      <TrashPanel
        items={trashedNotes}
        selectedNoteId={selectedTrashedNoteId}
        onSelectNote={onSelectTrashedNote}
        onRestore={(id) => onRestoreNote(id)}
        onPermanentDelete={(id) => onPermanentDeleteNote(id)}
      />
    </aside>
  );
}
