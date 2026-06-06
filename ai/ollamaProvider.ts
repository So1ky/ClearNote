import type { IChatProvider } from "@/backend/domain/chatProvider";
import type { ChatMessage, ChatResult } from "@/backend/domain/types";
import { CLEARNOTE_SYSTEM_PROMPT } from "@/ai/prompts";

const DEFAULT_BASE = "http://localhost:11434";
const DEFAULT_MODEL = "llama3.2";

/** LSP: IChatProvider 구현 — Ollama로 교체 가능 */
export class OllamaChatProvider implements IChatProvider {
  constructor(
    private readonly baseUrl = process.env.OLLAMA_BASE_URL ?? DEFAULT_BASE,
    private readonly model = process.env.OLLAMA_MODEL ?? DEFAULT_MODEL
  ) {}

  async chat(message: string, history: ChatMessage[] = []): Promise<ChatResult> {
    const messages = [
      { role: "system" as const, content: CLEARNOTE_SYSTEM_PROMPT },
      ...history.map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: message },
    ];

    try {
      const res = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          messages,
          stream: false,
        }),
      });

      if (!res.ok) {
        return {
          error:
            "Ollama에 연결할 수 없습니다. 터미널에서 `ollama serve` 후 `ollama pull llama3.2`를 실행했는지 확인하세요.",
        };
      }

      const data = (await res.json()) as { message?: { content?: string } };
      const reply = data.message?.content?.trim();
      if (!reply) {
        return { error: "모델이 빈 응답을 반환했습니다." };
      }
      return { reply };
    } catch {
      return {
        error:
          "Ollama 서버에 연결하지 못했습니다. http://localhost:11434 가 실행 중인지 확인하세요.",
      };
    }
  }
}
