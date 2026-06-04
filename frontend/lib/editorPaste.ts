import type { Editor } from "@tiptap/react";
import { handleImagePaste } from "@/frontend/lib/imageInsert";
import { handleLinkPaste } from "@/frontend/lib/linkEmbedInsert";

export function handleEditorPaste(
  editor: Editor,
  event: ClipboardEvent,
  noteId?: string
): boolean {
  if (handleImagePaste(editor, event, noteId)) return true;
  if (handleLinkPaste(editor, event)) return true;
  return false;
}
