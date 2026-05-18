"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { noteApi } from "@/frontend/api/noteApi";
import type { NoteSummary } from "@/frontend/types";

type SaveStatus = "idle" | "saving" | "saved";

/** SRP: 선택된 노트 편집·자동 저장만 관리 */
export function useNoteEditor(noteId: string | null, onSaved?: () => void) {
  const [activeNote, setActiveNote] = useState<NoteSummary | null>(null);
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

  const applyNote = useCallback((note: NoteSummary) => {
    setActiveNote(note);
    setTitle(note.title);
    setContent(note.content);
  }, []);

  const save = useCallback(
    async (data: { title: string; content: string }) => {
      if (!noteId) return;
      setSaveStatus("saving");
      await noteApi.update(noteId, {
        title: data.title,
        content: data.content,
      });
      setSaveStatus("saved");
      onSaved?.();
      setTimeout(() => setSaveStatus("idle"), 1500);
    },
    [noteId, onSaved]
  );

  const scheduleSave = useCallback(
    (data: { title: string; content: string }) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void save(data);
      }, 800);
    },
    [save]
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
    setTitle,
    setContent,
    loadNote,
    applyNote,
    scheduleSave,
    save,
  };
}
