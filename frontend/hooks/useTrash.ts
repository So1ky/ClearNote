"use client";

import { useCallback, useEffect, useState } from "react";
import { trashApi } from "@/frontend/api/trashApi";
import type { TrashedNoteSummary } from "@/frontend/types";

export function useTrash() {
  const [items, setItems] = useState<TrashedNoteSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await trashApi.list();
    setItems(data);
    return data;
  }, []);

  useEffect(() => {
    void refresh().finally(() => setLoading(false));
  }, [refresh]);

  const restore = useCallback(
    async (id: string) => {
      await trashApi.restore(id);
      await refresh();
    },
    [refresh]
  );

  const permanentDelete = useCallback(
    async (id: string) => {
      await trashApi.permanentDelete(id);
      await refresh();
    },
    [refresh]
  );

  return { items, loading, refresh, restore, permanentDelete };
}
