import { apiRequest } from "./httpClient";

export interface LinkPreview {
  url: string;
  title: string;
  description: string;
  image: string | null;
  siteName: string;
  favicon: string;
}

export const linkPreviewApi = {
  fetch(url: string) {
    const params = new URLSearchParams({ url });
    return apiRequest<LinkPreview>(`/api/link-preview?${params}`);
  },
};
