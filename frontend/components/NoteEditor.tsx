"use client";

import { useEffect, useRef, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { EditorToolbar } from "./EditorToolbar";

interface NoteEditorProps {
  noteId: string;
  title: string;
  content: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onSave: (data: { title: string; content: string }) => void;
}

export function NoteEditor({
  noteId,
  title,
  content,
  onTitleChange,
  onContentChange,
  onSave,
}: NoteEditorProps) {
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleRef = useRef(title);
  const contentRef = useRef(content);

  titleRef.current = title;
  contentRef.current = content;

  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      onSave({ title: titleRef.current, content: contentRef.current });
    }, 800);
  }, [onSave]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: false }),
      Heading.configure({ levels: [1, 2] }),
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
      scheduleSave();
    },
    editorProps: {
      attributes: {
        class: "prose-editor",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (current !== content) {
      editor.commands.setContent(content, false);
    }
  }, [noteId, editor]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-white">
      <EditorToolbar editor={editor} />
      <div className="border-b border-slate-100 px-5 py-4">
        <input
          type="text"
          value={title}
          placeholder="제목 없음"
          onChange={(e) => {
            onTitleChange(e.target.value);
            titleRef.current = e.target.value;
            scheduleSave();
          }}
          className="w-full text-2xl font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-400">자동 저장 · 슬래시(/) 명령 없이 툴바만 사용</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

