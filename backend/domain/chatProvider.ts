import type { ChatMessage, ChatResult } from "./types";

export interface IChatProvider {
  chat(message: string, history?: ChatMessage[]): Promise<ChatResult>;
}
