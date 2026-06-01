"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { noteApi } from "@/frontend/api/noteApi";
import type { NoteDetail } from "@/frontend/types";

type SaveStatus = "idle" | "saving" | "saved";

export function isCollaborativeNote(note: NoteDetail | null) {
  if (!note) return false;
  return note.access.role !== "owner" || (note.members?.length ?? 0) > 0;
}

/** SRP: 선택된 노트 편집·자동 저장만 관리 */
export function useNoteEditor(noteId: string | null, onSaved?: () => void) {
  const [activeNote, setActiveNote] = useState<NoteDetail | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadNote = useCallback(async (id: string) => {
    const note = await noteApi.get(id);
    setActiveNote(note);
    setTitle(note.title);
    setContent(note.content);
    return note;
  }, []);

  useEffect(() => {
    if (!noteId) {
      setActiveNote(null);
      setTitle("");
      setContent("");
      return;
    }
    void loadNote(noteId);
  }, [noteId, loadNote]);

  const applyNote = useCallback((note: NoteDetail) => {
    setActiveNote(note);
    setTitle(note.title);
    setContent(note.content);
  }, []);

  const save = useCallback(
    async (data: { title: string; content: string }) => {
      if (!noteId || isCollaborativeNote(activeNote)) return;
      setSaveStatus("saving");
      const note = await noteApi.update(noteId, {
        title: data.title,
        content: data.content,
      });
      setActiveNote(note);
      setSaveStatus("saved");
      onSaved?.();
      setTimeout(() => setSaveStatus("idle"), 1500);
    },
    [noteId, activeNote, onSaved]
  );

  const saveTitle = useCallback(
    async (nextTitle: string) => {
      if (!noteId || !activeNote?.access.canEdit) return;
      setSaveStatus("saving");
      const note = await noteApi.update(noteId, { title: nextTitle });
      setActiveNote(note);
      setTitle(note.title);
      setSaveStatus("saved");
      onSaved?.();
      setTimeout(() => setSaveStatus("idle"), 1500);
    },
    [noteId, activeNote, onSaved]
  );

  const scheduleSave = useCallback(
    (data: { title: string; content: string }) => {
      if (isCollaborativeNote(activeNote)) return;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void save(data);
      }, 800);
    },
    [save, activeNote]
  );

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  return {
    activeNote,
    title,
    content,
    saveStatus,
    isCollaborative: isCollaborativeNote(activeNote),
    setTitle,
    setContent,
    loadNote,
    applyNote,
    scheduleSave,
    save,
    saveTitle,
  };
}
