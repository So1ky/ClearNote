import path from "path";

export const UPLOADS_DIR = path.join(process.cwd(), "uploads");

const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

export const ALLOWED_IMAGE_TYPES = Object.keys(MIME_EXT);
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

export function getExtension(mimeType: string) {
  return MIME_EXT[mimeType];
}

export function getImageFilePath(userId: string, imageId: string, mimeType: string) {
  const ext = getExtension(mimeType);
  if (!ext) throw new Error("Unsupported image type");
  return path.join(UPLOADS_DIR, userId, `${imageId}${ext}`);
}

export function getImagePublicUrl(imageId: string) {
  return `/api/images/${imageId}`;
}
