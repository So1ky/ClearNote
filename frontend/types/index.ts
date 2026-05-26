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

export interface FolderWithNotes {
  id: string;
  name: string;
  notes: NoteSummary[];
  createdAt: string;
  updatedAt: string;
}
