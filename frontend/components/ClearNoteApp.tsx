"use client";

import { useState } from "react";
import { Bot } from "lucide-react";
import { useAuth } from "@/frontend/hooks/useAuth";
import { useNoteWorkspace } from "@/frontend/hooks/useNoteWorkspace";
import { Sidebar } from "./Sidebar";
import { TemplatePicker } from "./TemplatePicker";
import { NoteEditor } from "./NoteEditor";
import { TrashNotePreview } from "./TrashNotePreview";
import { AiAssistant } from "./AiAssistant";

/** SRP: 레이아웃 조합만 담당 — 비즈니스 로직은 hooks로 위임 */
export function ClearNoteApp() {
  const [aiOpen, setAiOpen] = useState(false);
  const { user, loading: authLoading, logout } = useAuth();
  const ws = useNoteWorkspace();

  if (authLoading || !user || (ws.loading && ws.folders.length === 0)) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">
        불러오는 중…
      </div>
    );
  }

  const { editor } = ws;
  const showEditor = ws.selectedNoteId && editor.activeNote;
  const showTrashPreview = ws.selectedTrashedNote;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        user={user}
        folders={ws.folders}
        trashedNotes={ws.trashedNotes}
        selectedFolderId={ws.selectedFolderId}
        selectedNoteId={ws.selectedNoteId}
        selectedTrashedNoteId={ws.selectedTrashedNoteId}
        onSelectFolder={ws.selectFolder}
        onSelectNote={ws.setSelectedNoteId}
        onSelectTrashedNote={ws.selectTrashedNote}
        onCreateFolder={() => void ws.handleCreateFolder()}
        onCreateNote={() => void ws.createEmptyNote()}
        onDeleteFolder={(id) => void ws.handleDeleteFolder(id)}
        onDeleteNote={(id) => void ws.handleDeleteNote(id)}
        onRestoreNote={(id) => void ws.handleRestoreNote(id)}
        onPermanentDeleteNote={(id) => void ws.handlePermanentDeleteNote(id)}
        onLogout={() => void logout()}
      />
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {editor.saveStatus !== "idle" && showEditor && (
          <span className="absolute right-4 top-3 z-10 rounded-full bg-slate-800/80 px-3 py-1 text-xs text-white">
            {editor.saveStatus === "saving" ? "저장 중…" : "저장됨"}
          </span>
        )}
        {showTrashPreview ? (
          <TrashNotePreview
            key={showTrashPreview.id}
            note={showTrashPreview}
            onRestore={() => void ws.handleRestoreNote(showTrashPreview.id)}
            onPermanentDelete={() => void ws.handlePermanentDeleteNote(showTrashPreview.id)}
          />
        ) : showEditor ? (
          <NoteEditor
            key={editor.activeNote!.id}
            noteId={editor.activeNote!.id}
            title={editor.title}
            content={editor.content}
            onTitleChange={editor.setTitle}
            onContentChange={editor.setContent}
            onSave={(data) =>
              editor.scheduleSave({
                title: data.title,
                content: data.content,
              })
            }
          />
        ) : (
          <TemplatePicker
            onSelect={(id) => void ws.createFromTemplate(id)}
            disabled={ws.loading}
          />
        )}
      </main>
      {!aiOpen && (
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-indigo-700"
          aria-label="AI 어시스턴트 열기"
        >
          <Bot className="h-5 w-5" />
          AI 도움
        </button>
      )}
      <AiAssistant open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
