import type { Folder, FolderWithNotes, CreateNoteInput, Note, UpdateNoteInput, User, Image, TrashedNote, NoteMember, NoteInvite } from "./types";

/** DIP: 서비스는 구현(Prisma)이 아닌 추상화에 의존 */
export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(input: { email: string; name: string; password: string }): Promise<User>;
}

export interface IFolderRepository {
  count(userId: string): Promise<number>;
  findAllWithNotes(userId: string): Promise<FolderWithNotes[]>;
  create(name: string, userId: string): Promise<Folder>;
  update(id: string, name: string, userId: string): Promise<Folder>;
  delete(id: string, userId: string): Promise<void>;
}

export interface INoteRepository {
  findById(id: string, userId: string): Promise<Note | null>;
  findShared(userId: string): Promise<Note[]>;
  findTrashed(userId: string): Promise<TrashedNote[]>;
  create(input: CreateNoteInput, userId: string): Promise<Note>;
  update(id: string, input: UpdateNoteInput, userId: string): Promise<Note>;
  saveCollabState(id: string, yjsState: Uint8Array, content: string): Promise<void>;
  getCollabDocument(id: string): Promise<{ id: string; content: string; yjsState: Uint8Array | null } | null>;
  softDelete(id: string, userId: string): Promise<void>;
  restore(id: string, userId: string): Promise<Note>;
  permanentDelete(id: string, userId: string): Promise<void>;
}

export interface IShareRepository {
  listMembers(noteId: string): Promise<NoteMember[]>;
  findMember(noteId: string, userId: string): Promise<NoteMember | null>;
  addMember(noteId: string, userId: string, role: string): Promise<NoteMember>;
  removeMember(noteId: string, userId: string): Promise<NoteMember>;
  findInviteByToken(token: string): Promise<(NoteInvite & { note: { id: string; title: string; deletedAt: Date | null } }) | null>;
  findPendingInvite(noteId: string, email: string): Promise<NoteInvite | null>;
  createInvite(input: {
    noteId: string;
    email: string;
    token: string;
    role: string;
    invitedBy: string;
    expiresAt: Date;
  }): Promise<NoteInvite>;
  markInviteAccepted(id: string): Promise<NoteInvite>;
  listPendingInvites(noteId: string): Promise<NoteInvite[]>;
}

export interface IImageRepository {
  findById(id: string): Promise<Image | null>;
  create(input: { userId: string; mimeType: string; noteId?: string }): Promise<Image>;
}
