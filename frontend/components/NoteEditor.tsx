"use client";

import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { EditorToolbar } from "./EditorToolbar";
import { handleImagePaste, insertImageFromFile } from "@/frontend/lib/imageInsert";

interface NoteEditorProps {
  noteId: string;
  title: string;
  content: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  /** 저장 스케줄링은 상위 hook(useNoteEditor)에서 담당 */
  onSave: (data: { title: string; content: string }) => void;
}

/** SRP: 편집 UI만 — 저장·API는 상위로 위임 */
export function NoteEditor({
  noteId,
  title,
  content,
  onTitleChange,
  onContentChange,
  onSave,
}: NoteEditorProps) {
  const titleRef = useRef(title);
  const contentRef = useRef(content);
  const editorRef = useRef<ReturnType<typeof useEditor>>(null);

  titleRef.current = title;
  contentRef.current = content;

  const notifySave = () => {
    onSave({ title: titleRef.current, content: contentRef.current });
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: false }),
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
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      contentRef.current = html;
      onContentChange(html);
      notifySave();
    },
    editorProps: {
      attributes: {
        class: "prose-editor",
      },
      handlePaste: (_view, event) => {
        const ed = editorRef.current;
        if (!ed) return false;
        return handleImagePaste(ed, event);
      },
      handleDrop: (_view, event) => {
        const ed = editorRef.current;
        if (!ed) return false;

        const file = event.dataTransfer?.files?.[0];
        if (!file?.type.startsWith("image/")) return false;

        event.preventDefault();
        void insertImageFromFile(ed, file);
        return true;
      },
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (current !== content) {
      editor.commands.setContent(content, false);
    }
  }, [noteId, editor]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleInsertImage = (file: File) => {
    if (!editor) return;
    void insertImageFromFile(editor, file);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <EditorToolbar editor={editor} onInsertImage={handleInsertImage} />
      <div className="border-b border-border px-5 py-4">
        <input
          type="text"
          value={title}
          placeholder="제목 없음"
          onChange={(e) => {
            onTitleChange(e.target.value);
            titleRef.current = e.target.value;
            notifySave();
          }}
          className="w-full bg-transparent text-2xl font-bold text-foreground placeholder:text-muted focus:outline-none"
        />
        <p className="mt-1 text-xs text-muted">
          자동 저장 · 툴바 또는 붙여넣기(Ctrl+V)로 이미지 삽입
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
