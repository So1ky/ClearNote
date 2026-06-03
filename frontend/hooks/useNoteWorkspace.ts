"use client";

import { useCallback, useEffect, useState } from "react";
import { noteApi } from "@/frontend/api/noteApi";
import { trashApi } from "@/frontend/api/trashApi";
import { shareApi } from "@/frontend/api/shareApi";
import { DEFAULT_NOTE_CONTENT } from "@/frontend/lib/helpContent";
import { getTemplate } from "@/frontend/lib/templates";
import type { TemplateId } from "@/frontend/lib/templates";
import type { NoteSummary } from "@/frontend/types";
import { useFolders } from "./useFolders";
import { useNoteEditor } from "./useNoteEditor";
import { useTrash } from "./useTrash";

/**
 * Facade: 폴더·노트 선택과 유스케이스를 조합 (UI는 얇게 유지)
 */
export function useNoteWorkspace() {
  const {
    folders,
    loading: foldersLoading,
    refresh: refreshFolders,
    createFolder,
    deleteFolder,
  } = useFolders();

  const trash = useTrash();

  const [sharedNotes, setSharedNotes] = useState<NoteSummary[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedTrashedNoteId, setSelectedTrashedNoteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const editor = useNoteEditor(selectedNoteId, () => {
    void refreshFolders();
    void refreshSharedNotes();
  });

  const refreshSharedNotes = useCallback(async () => {
    const data = await shareApi.listShared();
    setSharedNotes(data);
    return data;
  }, []);

  useEffect(() => {
    void refreshSharedNotes();
  }, [refreshSharedNotes]);

  const resolveFolderId = useCallback(async () => {
    if (selectedFolderId) return selectedFolderId;
    const data = await refreshFolders();
    const id = data[0]?.id ?? null;
    if (id) setSelectedFolderId(id);
    return id;
  }, [selectedFolderId, refreshFolders]);

  const selectNote = useCallback(
    async (noteId: string, folderId: string) => {
      setSelectedFolderId(folderId);
      setSelectedNoteId(noteId);
      setSelectedTrashedNoteId(null);
      await editor.loadNote(noteId);
    },
    [editor]
  );

  const createFromTemplate = useCallback(
    async (templateId: TemplateId) => {
      const template = getTemplate(templateId);
      if (!template) return;

      const folderId = await resolveFolderId();
      if (!folderId) return;

      setBusy(true);
      try {
        const note = await noteApi.create({
          folderId,
          title: template.title,
          content: template.content,
        });
        await selectNote(note.id, folderId);
      } finally {
        setBusy(false);
      }
    },
    [resolveFolderId, selectNote]
  );

  const createEmptyNote = useCallback(async () => {
    if (!selectedFolderId) return;
    setBusy(true);
    try {
      const note = await noteApi.create({
        folderId: selectedFolderId,
        title: "제목 없음",
        content: DEFAULT_NOTE_CONTENT,
      });
      await selectNote(note.id, selectedFolderId);
    } finally {
      setBusy(false);
    }
  }, [selectedFolderId, selectNote]);

  const handleCreateFolder = useCallback(async () => {
    const name = window.prompt("새 폴더 이름", "새 폴더");
    if (!name?.trim()) return;
    const folder = await createFolder(name);
    setSelectedFolderId(folder.id);
    setSelectedNoteId(null);
  }, [createFolder]);

  const handleDeleteFolder = useCallback(
    async (id: string) => {
      if (!window.confirm("폴더와 안의 노트가 모두 삭제됩니다. 계속할까요?")) return;
      const data = await deleteFolder(id);
      if (selectedFolderId === id) {
        setSelectedFolderId(data[0]?.id ?? null);
        setSelectedNoteId(null);
      }
    },
    [deleteFolder, selectedFolderId]
  );

  const handleDeleteNote = useCallback(
    async (id: string) => {
      if (!window.confirm("이 노트를 휴지통으로 이동할까요?")) return;
      await noteApi.delete(id);
      if (selectedNoteId === id) setSelectedNoteId(null);
      if (selectedTrashedNoteId === id) setSelectedTrashedNoteId(null);
      await Promise.all([refreshFolders(), trash.refresh()]);
    },
    [selectedNoteId, selectedTrashedNoteId, refreshFolders, trash]
  );

  const handleRestoreNote = useCallback(
    async (id: string) => {
      const note = await trashApi.restore(id);
      setSelectedTrashedNoteId(null);
      await Promise.all([refreshFolders(), trash.refresh()]);
      await selectNote(note.id, note.folderId);
    },
    [trash, refreshFolders, selectNote]
  );

  const handlePermanentDeleteNote = useCallback(
    async (id: string) => {
      await trash.permanentDelete(id);
      if (selectedTrashedNoteId === id) setSelectedTrashedNoteId(null);
    },
    [trash, selectedTrashedNoteId]
  );

  const selectSharedNote = useCallback(
    async (noteId: string) => {
      setSelectedTrashedNoteId(null);
      setSelectedNoteId(noteId);
      await editor.loadNote(noteId);
    },
    [editor]
  );

  const selectFolder = useCallback((id: string) => {
    setSelectedFolderId(id);
    setSelectedNoteId(null);
    setSelectedTrashedNoteId(null);
  }, []);

  const selectTrashedNote = useCallback((id: string) => {
    setSelectedTrashedNoteId(id);
    setSelectedNoteId(null);
  }, []);

  useEffect(() => {
    if (!selectedFolderId && folders[0]) {
      setSelectedFolderId(folders[0].id);
    }
  }, [folders, selectedFolderId]);

  const selectedTrashedNote =
    trash.items.find((note) => note.id === selectedTrashedNoteId) ?? null;

  return {
    folders,
    sharedNotes,
    trashedNotes: trash.items,
    selectedTrashedNote,
    loading: foldersLoading || busy || trash.loading,
    selectedFolderId,
    selectedNoteId,
    selectedTrashedNoteId,
    editor,
    setSelectedNoteId: (id: string) => {
      setSelectedTrashedNoteId(null);
      setSelectedNoteId(id);
    },
    selectFolder,
    selectSharedNote,
    selectTrashedNote,
    refreshSharedNotes,
    createFromTemplate,
    createEmptyNote,
    handleCreateFolder,
    handleDeleteFolder,
    handleDeleteNote,
    handleRestoreNote,
    handlePermanentDeleteNote,
  };
}
