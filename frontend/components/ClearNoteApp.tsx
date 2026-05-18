"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot } from "lucide-react";
import type { FolderWithNotes, NoteSummary } from "@/frontend/types";
import { NOTE_TEMPLATES, type TemplateId } from "@/frontend/lib/templates";
import { Sidebar } from "./Sidebar";
import { TemplatePicker } from "./TemplatePicker";
import { NoteEditor } from "./NoteEditor";
import { AiAssistant } from "./AiAssistant";

export function ClearNoteApp() {
  const [folders, setFolders] = useState<FolderWithNotes[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<NoteSummary | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [aiOpen, setAiOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  const loadFolders = useCallback(async () => {
    const res = await fetch("/api/folders");
    const data = (await res.json()) as FolderWithNotes[];
    setFolders(data);
    if (!selectedFolderId && data[0]) {
      setSelectedFolderId(data[0].id);
    }
    return data;
  }, [selectedFolderId]);

  const loadNote = useCallback(async (noteId: string) => {
    const res = await fetch(`/api/notes/${noteId}`);
    if (!res.ok) return;
    const note = (await res.json()) as NoteSummary;
    setActiveNote(note);
    setTitle(note.title);
    setContent(note.content);
  }, []);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      await loadFolders();
      setLoading(false);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (selectedNoteId) {
      void loadNote(selectedNoteId);
    } else {
      setActiveNote(null);
      setTitle("");
      setContent("");
    }
  }, [selectedNoteId, loadNote]);

  const refreshAndSelectNote = async (noteId: string, folderId: string) => {
    const data = await loadFolders();
    setSelectedFolderId(folderId);
    setSelectedNoteId(noteId);
    const folder = data.find((f) => f.id === folderId);
    const note = folder?.notes.find((n) => n.id === noteId);
    if (note) {
      setActiveNote(note);
      setTitle(note.title);
      setContent(note.content);
    } else {
      await loadNote(noteId);
    }
  };

  const handleTemplate = async (templateId: TemplateId) => {
    const template = NOTE_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    let folderId = selectedFolderId;
    if (!folderId) {
      const data = await loadFolders();
      folderId = data[0]?.id ?? null;
    }
    if (!folderId) return;

    setLoading(true);
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        folderId,
        title: template.title,
        content: template.content,
      }),
    });
    const note = (await res.json()) as NoteSummary;
    await refreshAndSelectNote(note.id, folderId);
    setLoading(false);
  };

  const handleCreateFolder = async () => {
    const name = window.prompt("새 폴더 이름", "새 폴더");
    if (!name?.trim()) return;
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const folder = (await res.json()) as FolderWithNotes;
    await loadFolders();
    setSelectedFolderId(folder.id);
    setSelectedNoteId(null);
  };

  const handleCreateNote = async () => {
    if (!selectedFolderId) return;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        folderId: selectedFolderId,
        title: "제목 없음",
        content: "<p></p>",
      }),
    });
    const note = (await res.json()) as NoteSummary;
    await refreshAndSelectNote(note.id, selectedFolderId);
  };

  const handleDeleteFolder = async (id: string) => {
    if (!window.confirm("폴더와 안의 노트가 모두 삭제됩니다. 계속할까요?")) return;
    await fetch(`/api/folders/${id}`, { method: "DELETE" });
    const data = await loadFolders();
    if (selectedFolderId === id) {
      setSelectedFolderId(data[0]?.id ?? null);
      setSelectedNoteId(null);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!window.confirm("이 노트를 삭제할까요?")) return;
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (selectedNoteId === id) setSelectedNoteId(null);
    await loadFolders();
  };

  const handleSave = async (data: { title: string; content: string }) => {
    if (!selectedNoteId) return;
    setSaveStatus("saving");
    await fetch(`/api/notes/${selectedNoteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: data.title.trim() || "제목 없음",
        content: data.content,
      }),
    });
    setSaveStatus("saved");
    await loadFolders();
    setTimeout(() => setSaveStatus("idle"), 1500);
  };

  if (loading && folders.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">
        불러오는 중…
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        folders={folders}
        selectedFolderId={selectedFolderId}
        selectedNoteId={selectedNoteId}
        onSelectFolder={(id) => {
          setSelectedFolderId(id);
          setSelectedNoteId(null);
        }}
        onSelectNote={setSelectedNoteId}
        onCreateFolder={() => void handleCreateFolder()}
        onCreateNote={() => void handleCreateNote()}
        onDeleteFolder={(id) => void handleDeleteFolder(id)}
        onDeleteNote={(id) => void handleDeleteNote(id)}
      />
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {saveStatus !== "idle" && (
          <span className="absolute right-4 top-3 z-10 rounded-full bg-slate-800/80 px-3 py-1 text-xs text-white">
            {saveStatus === "saving" ? "저장 중…" : "저장됨"}
          </span>
        )}
        {selectedNoteId && activeNote ? (
          <NoteEditor
            key={activeNote.id}
            noteId={activeNote.id}
            title={title}
            content={content}
            onTitleChange={setTitle}
            onContentChange={setContent}
            onSave={(data) => void handleSave(data)}
          />
        ) : (
          <TemplatePicker
            onSelect={(id) => void handleTemplate(id)}
            disabled={loading}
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

