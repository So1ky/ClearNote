import type { Editor } from "@tiptap/react";
import { imageApi } from "@/frontend/api/imageApi";

export async function insertImageFromFile(editor: Editor, file: File, noteId?: string) {
  const { url } = await imageApi.upload(file, noteId);
  editor.chain().focus().setImage({ src: url }).run();
}

export function handleImagePaste(editor: Editor, event: ClipboardEvent, noteId?: string) {
  const items = event.clipboardData?.items;
  if (!items) return false;

  for (const item of items) {
    if (!item.type.startsWith("image/")) continue;

    const file = item.getAsFile();
    if (!file) continue;

    event.preventDefault();
    void insertImageFromFile(editor, file, noteId);
    return true;
  }

  return false;
}
