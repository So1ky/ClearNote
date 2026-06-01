import { ApiError } from "@/frontend/api/httpClient";

export const imageApi = {
  async upload(file: File, noteId?: string) {
    const formData = new FormData();
    formData.append("file", file);
    if (noteId) formData.append("noteId", noteId);

    const res = await fetch("/api/images", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = (await res.json()) as { id?: string; url?: string; error?: string };

    if (!res.ok) {
      throw new ApiError(data.error ?? res.statusText, res.status);
    }

    return { id: data.id!, url: data.url! };
  },
};
