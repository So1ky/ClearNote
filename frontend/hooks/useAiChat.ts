"use client";

import { useCallback, useRef, useState } from "react";
import { aiApi, type ChatMessage } from "@/frontend/api/aiApi";
import { ApiError } from "@/frontend/api/httpClient";

const WELCOME: ChatMessage = {
  role: "assistant",
  content:
    "안녕하세요! ClearNote 도우미입니다. 표 넣는 방법, 템플릿 사용법 등 무엇이든 물어보세요. (오픈소스 Ollama 연동)",
};

/** SRP: AI 채팅 상태·전송만 담당 */
export function useAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const next = [...messagesRef.current, userMsg];
    setMessages(next);
    setLoading(true);

    try {
      const history = messagesRef.current
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-8);
      const { reply } = await aiApi.chat(trimmed, history);
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      const fallback =
        e instanceof ApiError && e.status === 503
          ? e.message
          : "네트워크 오류가 발생했습니다. Ollama가 실행 중인지 확인해 주세요.";
      setMessages([...next, { role: "assistant", content: fallback }]);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  return { messages, loading, send };
}
