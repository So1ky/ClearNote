import type { INoteRepository } from "@/backend/domain/repositories";
import type { CreateNoteInput, UpdateNoteInput } from "@/backend/domain/types";

const DEFAULT_TITLE = "제목 없음";

/** SRP: 노트 도메인 로직만 담당 */
export class NoteService {
  constructor(private readonly notes: INoteRepository) {}

  getById(id: string, userId: string) {
    return this.notes.findById(id, userId);
  }

  listTrash(userId: string) {
    return this.notes.findTrashed(userId);
  }

  listShared(userId: string) {
    return this.notes.findShared(userId);
  }

  create(input: CreateNoteInput, userId: string) {
    return this.notes.create(
      {
        ...input,
        title: this.normalizeTitle(input.title),
      },
      userId
    );
  }

  update(id: string, input: UpdateNoteInput, userId: string) {
    const title =
      input.title !== undefined ? this.normalizeTitle(input.title) : undefined;
    return this.notes.update(id, { ...input, title }, userId);
  }

  async moveToTrash(id: string, userId: string) {
    await this.notes.softDelete(id, userId);
  }

  restore(id: string, userId: string) {
    return this.notes.restore(id, userId);
  }

  async permanentDelete(id: string, userId: string) {
    await this.notes.permanentDelete(id, userId);
  }

  private normalizeTitle(title?: string) {
    const trimmed = title?.trim();
    return trimmed || DEFAULT_TITLE;
  }
}
