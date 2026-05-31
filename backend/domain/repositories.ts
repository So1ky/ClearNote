import type { Folder, FolderWithNotes, CreateNoteInput, Note, UpdateNoteInput, User, Image, TrashedNote } from "./types";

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
  findTrashed(userId: string): Promise<TrashedNote[]>;
  create(input: CreateNoteInput, userId: string): Promise<Note>;
  update(id: string, input: UpdateNoteInput, userId: string): Promise<Note>;
  softDelete(id: string, userId: string): Promise<void>;
  restore(id: string, userId: string): Promise<Note>;
  permanentDelete(id: string, userId: string): Promise<void>;
}

export interface IImageRepository {
  findById(id: string, userId: string): Promise<Image | null>;
  create(input: { userId: string; mimeType: string }): Promise<Image>;
}
