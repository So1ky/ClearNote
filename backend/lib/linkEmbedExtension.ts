import { Node, mergeAttributes } from "@tiptap/core";
import { linkEmbedAttributes } from "./linkEmbedAttributes";

/** 협업 서버·HTML 변환용 (React NodeView 없음) */
export const LinkEmbedExtension = Node.create({
  name: "linkEmbed",
  group: "block",
  atom: true,
  selectable: true,

  addAttributes() {
    return linkEmbedAttributes;
  },

  parseHTML() {
    return [{ tag: 'div[data-type="link-embed"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "link-embed",
        class: "link-embed-card",
      }),
    ];
  },
});
