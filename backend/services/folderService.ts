import type { IFolderRepository } from "@/backend/domain/repositories";

const DEFAULT_FOLDER_NAME = "기본";

/** SRP: 폴더 도메인 로직만 담당 */
export class FolderService {
  constructor(private readonly folders: IFolderRepository) {}

  async list(userId: string) {
    await this.ensureDefaultFolder(userId);
    return this.folders.findAllWithNotes(userId);
  }

  create(name: string, userId: string) {
    return this.folders.create(name.trim() || "새 폴더", userId);
  }

  update(id: string, name: string, userId: string) {
    return this.folders.update(id, name.trim(), userId);
  }

  async delete(id: string, userId: string) {
    await this.folders.delete(id, userId);
  }

  private async ensureDefaultFolder(userId: string) {
    const count = await this.folders.count(userId);
    if (count === 0) {
      await this.folders.create(DEFAULT_FOLDER_NAME, userId);
    }
  }
}
