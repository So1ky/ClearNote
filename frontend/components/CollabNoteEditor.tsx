"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCursor from "@tiptap/extension-collaboration-cursor";
import { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";
import { EditorToolbar } from "./EditorToolbar";
import { handleImagePaste, insertImageFromFile } from "@/frontend/lib/imageInsert";

const COLLAB_WS_URL = process.env.NEXT_PUBLIC_COLLAB_WS_URL ?? "ws://localhost:1234";

interface CollabNoteEditorProps {
  noteId: string;
  title: string;
  userName: string;
  readOnly?: boolean;
  onTitleChange: (title: string) => void;
  onTitleSave: (title: string) => void;
}

function colorFromName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue} 70% 45%)`;
}

export function CollabNoteEditor({
  noteId,
  title,
  userName,
  readOnly = false,
  onTitleChange,
  onTitleSave,
}: CollabNoteEditorProps) {
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [synced, setSynced] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const ydoc = useMemo(() => new Y.Doc(), [noteId]);
  const editorRef = useRef<ReturnType<typeof useEditor>>(null);

  useEffect(() => {
    let cancelled = false;
    let instance: HocuspocusProvider | null = null;

    void (async () => {
      setSynced(false);
      setConnectionError("");

      const res = await fetch("/api/auth/ws-token", { credentials: "include" });
      if (!res.ok) {
        if (!cancelled) setConnectionError("인증 토큰을 가져오지 못했습니다.");
        return;
      }

      const { token } = (await res.json()) as { token: string };

      instance = new HocuspocusProvider({
        url: COLLAB_WS_URL,
        name: noteId,
        document: ydoc,
        token,
        onSynced: () => {
          if (!cancelled) setSynced(true);
        },
        onAuthenticationFailed: ({ reason }) => {
          if (!cancelled) setConnectionError(reason || "협업 서버 인증에 실패했습니다.");
        },
        onDisconnect: () => {
          if (!cancelled) setSynced(false);
        },
      });

      instance.on("synced", () => {
        if (!cancelled) setSynced(true);
      });

      if (cancelled) {
        instance.destroy();
        return;
      }

      setProvider(instance);
    })();

    return () => {
      cancelled = true;
      instance?.destroy();
      setProvider(null);
      setSynced(false);
    };
  }, [noteId, ydoc]);

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({ heading: false, history: false }),
        Heading.configure({ levels: [1, 2] }),
        Image.configure({
          inline: false,
          allowBase64: false,
          HTMLAttributes: { class: "note-image" },
        }),
        Table.configure({ resizable: false }),
        TableRow,
        TableHeader,
        TableCell,
        Collaboration.configure({ document: ydoc }),
        ...(provider
          ? [
              CollaborationCursor.configure({
                provider,
                user: { name: userName, color: colorFromName(userName) },
              }),
            ]
          : []),
      ],
      editable: !readOnly && synced,
      immediatelyRender: false,
      editorProps: {
        attributes: { class: "prose-editor" },
        handlePaste: (_view, event) => {
          const ed = editorRef.current;
          if (!ed || readOnly) return false;
          return handleImagePaste(ed, event, noteId);
        },
        handleDrop: (_view, event) => {
          const ed = editorRef.current;
          if (!ed || readOnly) return false;
          const file = event.dataTransfer?.files?.[0];
          if (!file?.type.startsWith("image/")) return false;
          event.preventDefault();
          void insertImageFromFile(ed, file, noteId);
          return true;
        },
      },
    },
    [provider, noteId, readOnly, synced, userName, ydoc]
  );

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!readOnly && synced);
    }
  }, [editor, readOnly, synced]);

  const statusText = connectionError
    ? connectionError
    : readOnly
      ? "보기 전용 · 실시간 공동 편집 노트"
      : synced
        ? "실시간 공동 편집 · 변경 사항이 자동 동기화됩니다"
        : "협업 서버에 연결 중… (npm run collab:dev 실행 필요)";

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-white">
      <EditorToolbar
        editor={editor}
        onInsertImage={(file) => {
          if (editor && !readOnly) void insertImageFromFile(editor, file, noteId);
        }}
        disabled={readOnly || !synced}
      />
      <div className="border-b border-slate-100 px-5 py-4">
        <input
          type="text"
          value={title}
          readOnly={readOnly}
          placeholder="제목 없음"
          onChange={(e) => onTitleChange(e.target.value)}
          onBlur={(e) => onTitleSave(e.target.value)}
          className="w-full text-2xl font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none read-only:text-slate-700"
        />
        <p
          className={`mt-1 text-xs ${connectionError ? "text-red-500" : "text-slate-400"}`}
        >
          {statusText}
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
