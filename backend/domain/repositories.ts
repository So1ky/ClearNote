import type { Folder, FolderWithNotes, CreateNoteInput, Note, UpdateNoteInput } from "./types";

/** DIP: 서비스는 구현(Prisma)이 아닌 추상화에 의존 */
export interface IFolderRepository {
  count(): Promise<number>;
  findAllWithNotes(): Promise<FolderWithNotes[]>;
  create(name: string): Promise<Folder>;
  update(id: string, name: string): Promise<Folder>;
  delete(id: string): Promise<void>;
}

export interface INoteRepository {
  findById(id: string): Promise<Note | null>;
  create(input: CreateNoteInput): Promise<Note>;
  update(id: string, input: UpdateNoteInput): Promise<Note>;
  delete(id: string): Promise<void>;
}
