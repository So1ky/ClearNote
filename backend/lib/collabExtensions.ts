import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { LinkEmbedExtension } from "./linkEmbedExtension";

/** TipTap extensions shared by editor and Yjs transformer */
export const collabEditorExtensions = [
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
  LinkEmbedExtension,
];
