import type { IChatProvider } from "@/backend/domain/chatProvider";
import type { ChatMessage } from "@/backend/domain/types";

/** SRP: AI 어시스턴트 유스케이스 — LLM 구현체(Ollama)와 분리 (DIP) */
export class AiService {
  constructor(private readonly chatProvider: IChatProvider) {}

  ask(message: string, history: ChatMessage[] = []) {
    return this.chatProvider.chat(message, history);
  }
}
