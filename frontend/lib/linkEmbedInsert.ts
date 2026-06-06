import type { Editor } from "@tiptap/react";
import { linkPreviewApi } from "@/frontend/api/linkPreviewApi";
import type { LinkEmbedAttrs } from "@/frontend/extensions/LinkEmbed";

const URL_ONLY = /^https?:\/\/[^\s]+$/i;

function normalizePasteUrl(text: string): string {
  let trimmed = text.trim();
  while (/[.,;:!?)\]}>]$/.test(trimmed)) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed;
}

export function isPasteableUrl(text: string): boolean {
  const trimmed = normalizePasteUrl(text);
  if (!URL_ONLY.test(trimmed)) return false;
  try {
    const url = new URL(trimmed);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function loadingAttrs(url: string): LinkEmbedAttrs {
  return {
    url,
    title: "불러오는 중…",
    description: null,
    image: null,
    siteName: null,
    favicon: null,
  };
}

function previewAttrs(
  preview: Awaited<ReturnType<typeof linkPreviewApi.fetch>>
): LinkEmbedAttrs {
  return {
    url: preview.url,
    title: preview.title,
    description: preview.description || null,
    image: preview.image,
    siteName: preview.siteName,
    favicon: preview.favicon,
  };
}

function fallbackAttrs(url: string): LinkEmbedAttrs {
  let hostname = url;
  try {
    hostname = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    /* keep raw */
  }
  return {
    url,
    title: hostname,
    description: null,
    image: null,
    siteName: hostname,
    favicon: `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`,
  };
}

function applyLinkEmbedAttrs(editor: Editor, url: string, attrs: LinkEmbedAttrs) {
  const { tr, doc } = editor.state;
  let updated = false;

  doc.descendants((node, pos) => {
    if (updated) return;
    if (node.type.name === "linkEmbed" && node.attrs.url === url) {
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...attrs });
      updated = true;
    }
  });

  if (updated) {
    editor.view.dispatch(tr);
  }
}

export async function insertLinkEmbed(editor: Editor, url: string) {
  const trimmed = normalizePasteUrl(url);

  editor
    .chain()
    .focus()
    .insertContent({ type: "linkEmbed", attrs: loadingAttrs(trimmed) })
    .run();

  try {
    const preview = await linkPreviewApi.fetch(trimmed);
    applyLinkEmbedAttrs(editor, trimmed, previewAttrs(preview));
  } catch {
    applyLinkEmbedAttrs(editor, trimmed, fallbackAttrs(trimmed));
  }
}

export function handleLinkPaste(editor: Editor, event: ClipboardEvent): boolean {
  const text = event.clipboardData?.getData("text/plain")?.trim();
  if (!text || !isPasteableUrl(text)) return false;

  event.preventDefault();
  void insertLinkEmbed(editor, text);
  return true;
}
