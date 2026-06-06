import { apiRequest } from "./httpClient";
import type { FolderWithNotes } from "@/frontend/types";

export const folderApi = {
  list: () => apiRequest<FolderWithNotes[]>("/api/folders"),

  create: (name: string) =>
    apiRequest<FolderWithNotes>("/api/folders", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),

  delete: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/folders/${id}`, { method: "DELETE" }),
};
