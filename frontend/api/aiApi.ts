import { apiRequest } from "./httpClient";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const aiApi = {
  chat: (message: string, history: ChatMessage[] = []) =>
    apiRequest<{ reply: string }>("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message, history }),
    }),
};
