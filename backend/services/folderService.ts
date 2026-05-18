import type { IFolderRepository } from "@/backend/domain/repositories";

const DEFAULT_FOLDER_NAME = "기본";

/** SRP: 폴더 도메인 로직만 담당 */
export class FolderService {
  constructor(private readonly folders: IFolderRepository) {}

  async list() {
    await this.ensureDefaultFolder();
    return this.folders.findAllWithNotes();
  }

  create(name: string) {
    return this.folders.create(name.trim() || "새 폴더");
  }

  update(id: string, name: string) {
    return this.folders.update(id, name.trim());
  }

  async delete(id: string) {
    await this.folders.delete(id);
  }

  private async ensureDefaultFolder() {
    const count = await this.folders.count();
    if (count === 0) {
      await this.folders.create(DEFAULT_FOLDER_NAME);
    }
  }
}
