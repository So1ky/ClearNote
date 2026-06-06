"use client";

import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { EditorToolbar } from "./EditorToolbar";
import { createEditorExtensions } from "@/frontend/lib/editorExtensions";
import { handleEditorPaste } from "@/frontend/lib/editorPaste";
import { insertImageFromFile } from "@/frontend/lib/imageInsert";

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
    extensions: createEditorExtensions(),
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
        return handleEditorPaste(ed, event);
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
          자동 저장 · URL 붙여넣기로 링크 카드 · 이미지는 붙여넣기·드래그
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
