import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";
import type { IImageRepository } from "@/backend/domain/repositories";
import { getNoteAccess } from "@/backend/lib/noteAccess";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  getImageFilePath,
  getImagePublicUrl,
} from "@/backend/lib/uploads";

/** SRP: 이미지 업로드·조회만 담당 */
export class ImageService {
  constructor(private readonly images: IImageRepository) {}

  async upload(userId: string, file: Buffer, mimeType: string, noteId?: string) {
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      throw new Error("JPG, PNG, GIF, WEBP 형식만 업로드할 수 있습니다.");
    }

    if (file.length > MAX_IMAGE_SIZE) {
      throw new Error("이미지 크기는 5MB 이하여야 합니다.");
    }

    if (noteId) {
      const access = await getNoteAccess(noteId, userId);
      if (!access?.canEdit) throw new Error("이미지를 업로드할 권한이 없습니다.");
    }

    const record = await this.images.create({ userId, mimeType, noteId });
    const filePath = getImageFilePath(userId, record.id, mimeType);

    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, file);

    return { id: record.id, url: getImagePublicUrl(record.id) };
  }

  async getFile(requesterId: string, imageId: string) {
    const record = await this.images.findById(imageId);
    if (!record) return null;

    if (record.userId === requesterId) {
      return this.readFile(record.userId, record.id, record.mimeType);
    }

    if (record.noteId) {
      const access = await getNoteAccess(record.noteId, requesterId);
      if (access) {
        return this.readFile(record.userId, record.id, record.mimeType);
      }
    }

    return null;
  }

  private async readFile(userId: string, imageId: string, mimeType: string) {
    const filePath = getImageFilePath(userId, imageId, mimeType);
    const data = await readFile(filePath);
    return { data, mimeType };
  }
}
