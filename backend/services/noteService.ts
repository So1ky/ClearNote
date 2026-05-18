import type { INoteRepository } from "@/backend/domain/repositories";
import type { CreateNoteInput, UpdateNoteInput } from "@/backend/domain/types";

const DEFAULT_TITLE = "제목 없음";

/** SRP: 노트 도메인 로직만 담당 */
export class NoteService {
  constructor(private readonly notes: INoteRepository) {}

  getById(id: string) {
    return this.notes.findById(id);
  }

  create(input: CreateNoteInput) {
    return this.notes.create({
      ...input,
      title: this.normalizeTitle(input.title),
    });
  }

  update(id: string, input: UpdateNoteInput) {
    const title =
      input.title !== undefined ? this.normalizeTitle(input.title) : undefined;
    return this.notes.update(id, { ...input, title });
  }

  async delete(id: string) {
    await this.notes.delete(id);
  }

  private normalizeTitle(title?: string) {
    const trimmed = title?.trim();
    return trimmed || DEFAULT_TITLE;
  }
}
