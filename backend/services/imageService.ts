import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";
import type { IImageRepository } from "@/backend/domain/repositories";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  UPLOADS_DIR,
  getImageFilePath,
  getImagePublicUrl,
} from "@/backend/lib/uploads";

/** SRP: 이미지 업로드·조회만 담당 */
export class ImageService {
  constructor(private readonly images: IImageRepository) {}

  async upload(userId: string, file: Buffer, mimeType: string) {
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      throw new Error("JPG, PNG, GIF, WEBP 형식만 업로드할 수 있습니다.");
    }

    if (file.length > MAX_IMAGE_SIZE) {
      throw new Error("이미지 크기는 5MB 이하여야 합니다.");
    }

    const record = await this.images.create({ userId, mimeType });
    const filePath = getImageFilePath(userId, record.id, mimeType);

    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, file);

    return { id: record.id, url: getImagePublicUrl(record.id) };
  }

  async getFile(userId: string, imageId: string) {
    const record = await this.images.findById(imageId, userId);
    if (!record) return null;

    const filePath = getImageFilePath(userId, record.id, record.mimeType);
    const data = await readFile(filePath);

    return { data, mimeType: record.mimeType };
  }
}
