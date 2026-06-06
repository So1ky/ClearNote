import { apiRequest } from "./httpClient";
import type { NoteSummary, TrashedNoteSummary } from "@/frontend/types";

export const trashApi = {
  list: () => apiRequest<TrashedNoteSummary[]>("/api/trash"),

  restore: (id: string) =>
    apiRequest<NoteSummary>(`/api/trash/${id}`, { method: "POST" }),

  permanentDelete: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/trash/${id}`, { method: "DELETE" }),
};
