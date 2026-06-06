"use client";

import { useRef } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Heading1,
  Heading2,
  ImagePlus,
  Table,
  Pilcrow,
} from "lucide-react";

interface EditorToolbarProps {
  editor: Editor | null;
  onInsertImage: (file: File) => void;
  disabled?: boolean;
}

function ToolButton({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`rounded-md p-2 text-muted-foreground transition hover:bg-surface-hover hover:text-foreground ${
        active ? "bg-selected text-foreground" : ""
      }`}
    >
      {children}
    </button>
  );
}

export function EditorToolbar({ editor, onInsertImage, disabled }: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const isDisabled = disabled;

  const insertTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: 2, cols: 2, withHeaderRow: true })
      .run();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onInsertImage(file);
    event.target.value = "";
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-0.5 border-b border-border bg-background px-3 py-2 ${
        isDisabled ? "pointer-events-none opacity-40" : ""
      }`}
    >
      <ToolButton
        title="제목 1"
        active={editor.isActive("heading", { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 className="h-4 w-4" />
      </ToolButton>
      <ToolButton
        title="제목 2"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className="h-4 w-4" />
      </ToolButton>
      <ToolButton
        title="본문"
        active={editor.isActive("paragraph")}
        onClick={() => editor.chain().focus().setParagraph().run()}
      >
        <Pilcrow className="h-4 w-4" />
      </ToolButton>
      <span className="mx-1 h-5 w-px bg-border" />
      <ToolButton
        title="굵게"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="h-4 w-4" />
      </ToolButton>
      <span className="mx-1 h-5 w-px bg-border" />
      <ToolButton title="표 삽입 (2×2)" onClick={insertTable}>
        <Table className="h-4 w-4" />
      </ToolButton>
      <ToolButton title="이미지 삽입" onClick={() => fileInputRef.current?.click()}>
        <ImagePlus className="h-4 w-4" />
      </ToolButton>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
