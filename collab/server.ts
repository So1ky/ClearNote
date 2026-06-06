import { config as loadEnv } from "dotenv";
import { generateHTML, generateJSON } from "@tiptap/html";
import { Server } from "@hocuspocus/server";
import { TiptapTransformer } from "@hocuspocus/transformer";
import * as Y from "yjs";
import { collabEditorExtensions } from "../backend/lib/collabExtensions";
import { getNoteAccess } from "../backend/lib/noteAccess";
import { verifySessionToken } from "../backend/lib/session";
import { prisma } from "../db/client";

loadEnv({ path: ".env" });

const PORT = Number(process.env.COLLAB_PORT ?? 1234);

const server = new Server({
  port: PORT,
  debounce: 2000,
  maxDebounce: 10000,

  async onAuthenticate({ token, documentName }) {
    if (!token || typeof token !== "string") {
      throw new Error("Unauthorized");
    }

    const session = await verifySessionToken(token);
    if (!session) throw new Error("Unauthorized");

    const access = await getNoteAccess(documentName, session.userId);
    if (!access) throw new Error("Forbidden");

    return {
      user: {
        id: session.userId,
        name: session.name,
      },
    };
  },

  async onLoadDocument({ document, documentName }) {
    try {
      const note = await prisma.note.findFirst({
        where: { id: documentName, deletedAt: null },
        select: { content: true, yjsState: true },
      });

      if (!note) return;

      if (note.yjsState) {
        try {
          Y.applyUpdate(document, new Uint8Array(note.yjsState));
          return;
        } catch (error) {
          console.error("[onLoadDocument] invalid yjsState, re-seeding from HTML", error);
        }
      }

      if (!note.content || note.content === "<p></p>") return;

      const json = generateJSON(note.content, collabEditorExtensions);
      const seedDoc = TiptapTransformer.toYdoc(json, "default", collabEditorExtensions);
      Y.applyUpdate(document, Y.encodeStateAsUpdate(seedDoc));
    } catch (error) {
      console.error("[onLoadDocument]", error);
    }
  },

  async onStoreDocument({ document, documentName }) {
    const json = TiptapTransformer.fromYdoc(document, "default", collabEditorExtensions);
    const html = generateHTML(json, collabEditorExtensions);
    const yjsState = Buffer.from(Y.encodeStateAsUpdate(document));

    await prisma.note.update({
      where: { id: documentName },
      data: { content: html, yjsState },
    });
  },
});

server.listen();
console.log(`Collab server running on ws://localhost:${PORT}`);
