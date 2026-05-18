"use client";

import { useCallback, useEffect, useState } from "react";
import { folderApi } from "@/frontend/api/folderApi";
import type { FolderWithNotes } from "@/frontend/types";

/** SRP: 폴더 목록·CRUD 상태만 관리 */
export function useFolders() {
  const [folders, setFolders] = useState<FolderWithNotes[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const data = await folderApi.list();
    setFolders(data);
    return data;
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "폴더를 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh]);

  const createFolder = useCallback(
    async (name: string) => {
      const folder = await folderApi.create(name);
      await refresh();
      return folder;
    },
    [refresh]
  );

  const deleteFolder = useCallback(
    async (id: string) => {
      await folderApi.delete(id);
      return refresh();
    },
    [refresh]
  );

  return {
    folders,
    loading,
    error,
    refresh,
    createFolder,
    deleteFolder,
  };
}
