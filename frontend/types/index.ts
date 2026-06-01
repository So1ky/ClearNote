export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface NoteSummary {
  id: string;
  title: string;
  content: string;
  tags: string;
  folderId: string;
  createdAt: string;
  updatedAt: string;
}

export type ShareRole = "editor" | "viewer";

export interface NoteAccessInfo {
  role: "owner" | "editor" | "viewer";
  canEdit: boolean;
  canManage: boolean;
}

export interface NoteMemberInfo {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
}

export interface NoteDetail extends NoteSummary {
  access: NoteAccessInfo;
  members?: NoteMemberInfo[];
  folder?: { userId: string; name: string };
}

export interface TrashedNoteSummary {
  id: string;
  title: string;
  content: string;
  folderId: string;
  deletedAt: string;
  updatedAt: string;
  folder: { name: string };
}

export interface FolderWithNotes {
  id: string;
  name: string;
  notes: NoteSummary[];
  createdAt: string;
  updatedAt: string;
}
