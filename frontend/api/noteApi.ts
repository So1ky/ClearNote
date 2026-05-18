import { apiRequest } from "./httpClient";
import type { NoteSummary } from "@/frontend/types";

export interface CreateNotePayload {
  folderId: string;
  title?: string;
  content?: string;
  tags?: string;
}

export interface UpdateNotePayload {
  title?: string;
  content?: string;
}

export const noteApi = {
  get: (id: string) => apiRequest<NoteSummary>(`/api/notes/${id}`),

  create: (payload: CreateNotePayload) =>
    apiRequest<NoteSummary>("/api/notes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateNotePayload) =>
    apiRequest<NoteSummary>(`/api/notes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  delete: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/notes/${id}`, { method: "DELETE" }),
};
