import type { Folder, Note, User, Image, NoteMember, NoteInvite } from "@prisma/client";

export type { Folder, Note, User, Image, NoteMember, NoteInvite };

export type FolderWithNotes = Folder & { notes: Note[] };

export type TrashedNote = Note & { folder: { name: string } };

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

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type ShareRole = "editor" | "viewer";

export interface InviteMemberInput {
  noteId: string;
  email: string;
  role: ShareRole;
  inviterId: string;
}
