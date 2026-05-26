import { OllamaChatProvider } from "@/ai/ollamaProvider";
import { PrismaFolderRepository } from "@/backend/repositories/prismaFolderRepository";
import { PrismaNoteRepository } from "@/backend/repositories/prismaNoteRepository";
import { PrismaUserRepository } from "@/backend/repositories/prismaUserRepository";
import { AiService } from "@/backend/services/aiService";
import { AuthService } from "@/backend/services/authService";
import { FolderService } from "@/backend/services/folderService";
import { NoteService } from "@/backend/services/noteService";

/**
 * Composition Root: 의존성을 한곳에서 조립 (결합도 ↓)
 */
const folderRepository = new PrismaFolderRepository();
const noteRepository = new PrismaNoteRepository();
const userRepository = new PrismaUserRepository();
const chatProvider = new OllamaChatProvider();

export const folderService = new FolderService(folderRepository);
export const noteService = new NoteService(noteRepository);
export const authService = new AuthService(userRepository, folderRepository);
export const aiService = new AiService(chatProvider);
