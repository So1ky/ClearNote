import type { Folder, Note } from "@prisma/client";

export type { Folder, Note };

export type FolderWithNotes = Folder & { notes: Note[] };

export interface CreateNoteInput {
  folderId: string;
  title?: string;
  content?: string;
  tags?: string;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
  tags?: string;
  folderId?: string;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export type ChatResult = { reply: string } | { error: string };
