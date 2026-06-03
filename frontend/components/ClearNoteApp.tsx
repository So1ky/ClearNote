"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bot, UserPlus } from "lucide-react";
import { useAuth } from "@/frontend/hooks/useAuth";
import { useNoteWorkspace } from "@/frontend/hooks/useNoteWorkspace";
import { Sidebar } from "./Sidebar";
import { TemplatePicker } from "./TemplatePicker";
import { NoteEditor } from "./NoteEditor";
import { CollabNoteEditor } from "./CollabNoteEditor";
import { TrashNotePreview } from "./TrashNotePreview";
import { ShareModal } from "./ShareModal";
import { AiAssistant } from "./AiAssistant";

/** SRP: 레이아웃 조합만 담당 — 비즈니스 로직은 hooks로 위임 */
export function ClearNoteApp() {
  const [aiOpen, setAiOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { user, loading: authLoading, logout } = useAuth();
  const ws = useNoteWorkspace();
  const searchParams = useSearchParams();

  useEffect(() => {
    const noteId = searchParams.get("note");
    if (noteId) void ws.selectSharedNote(noteId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (authLoading || !user || (ws.loading && ws.folders.length === 0)) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-muted">
        불러오는 중…
      </div>
    );
  }

  const { editor } = ws;
  const showEditor = ws.selectedNoteId && editor.activeNote;
  const showTrashPreview = ws.selectedTrashedNote;
  const canManageShare = editor.activeNote?.access.canManage ?? false;
  const canEdit = editor.activeNote?.access.canEdit ?? true;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        user={user}
        folders={ws.folders}
        sharedNotes={ws.sharedNotes}
        trashedNotes={ws.trashedNotes}
        selectedFolderId={ws.selectedFolderId}
        selectedNoteId={ws.selectedNoteId}
        selectedTrashedNoteId={ws.selectedTrashedNoteId}
        onSelectFolder={ws.selectFolder}
        onSelectNote={ws.setSelectedNoteId}
        onSelectSharedNote={(id) => void ws.selectSharedNote(id)}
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
        {canManageShare && showEditor && !showTrashPreview && (
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="absolute right-4 top-3 z-10 flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover"
          >
            <UserPlus className="h-3.5 w-3.5" />
            공유
          </button>
        )}
        {editor.saveStatus !== "idle" && showEditor && !editor.isCollaborative && (
          <span className="absolute right-28 top-3 z-10 rounded-md bg-surface px-3 py-1 text-xs text-muted-foreground">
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
        ) : showEditor && editor.isCollaborative ? (
          <CollabNoteEditor
            key={editor.activeNote!.id}
            noteId={editor.activeNote!.id}
            title={editor.title}
            userName={user.name}
            readOnly={!canEdit}
            onTitleChange={editor.setTitle}
            onTitleSave={(nextTitle) => void editor.saveTitle(nextTitle)}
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
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-medium text-accent-foreground shadow-lg hover:bg-accent-hover"
          aria-label="AI 어시스턴트 열기"
        >
          <Bot className="h-5 w-5" />
          AI 도움
        </button>
      )}
      <AiAssistant open={aiOpen} onClose={() => setAiOpen(false)} />
      {editor.activeNote && (
        <ShareModal
          noteId={editor.activeNote.id}
          noteTitle={editor.activeNote.title}
          open={shareOpen}
          onClose={() => {
            setShareOpen(false);
            if (ws.selectedNoteId) void editor.loadNote(ws.selectedNoteId);
          }}
        />
      )}
    </div>
  );
}
