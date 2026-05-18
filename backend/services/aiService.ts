import { chatWithOllama } from "@/ai/ollama";

export async function askAssistant(
  message: string,
  history: { role: "user" | "assistant"; content: string }[] = []
) {
  return chatWithOllama(message, history);
}
