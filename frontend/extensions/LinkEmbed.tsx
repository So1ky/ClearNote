"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { ExternalLink } from "lucide-react";
import { linkEmbedAttributes } from "@/backend/lib/linkEmbedAttributes";
import { useEffect, useState } from "react";

export interface LinkEmbedAttrs {
  url: string | null;
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string | null;
  favicon: string | null;
}

function LinkEmbedCard({ node, selected }: NodeViewProps) {
  const attrs = node.attrs as LinkEmbedAttrs;
  const url = attrs.url ?? "";
  const [imageFailed, setImageFailed] = useState(false);
  const loading = !attrs.title || attrs.title === "불러오는 중…";

  useEffect(() => {
    setImageFailed(false);
  }, [attrs.image, attrs.title]);
  const showImage = Boolean(attrs.image) && !loading && !imageFailed;
  const hostname = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  })();

  const openLink = () => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <NodeViewWrapper className="link-embed-wrapper my-3">
      <div
        role="link"
        tabIndex={0}
        onClick={openLink}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLink();
          }
        }}
        className={`link-embed-card group ${selected ? "link-embed-card--selected" : ""} ${
          loading ? "link-embed-card--loading" : ""
        }`}
      >
        <div className="link-embed-card__body">
          {loading ? (
            <>
              <div className="link-embed-card__skeleton h-4 w-3/4 max-w-md" />
              <div className="link-embed-card__skeleton mt-2 h-3 w-full" />
              <div className="link-embed-card__skeleton mt-1 h-3 w-2/3" />
            </>
          ) : (
            <>
              <p className="link-embed-card__title">{attrs.title}</p>
              {attrs.description ? (
                <p className="link-embed-card__description">{attrs.description}</p>
              ) : null}
            </>
          )}
          <div className="link-embed-card__meta">
            {attrs.favicon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={attrs.favicon} alt="" className="link-embed-card__favicon" />
            ) : null}
            <span className="link-embed-card__site">{attrs.siteName || hostname}</span>
            <ExternalLink className="link-embed-card__icon h-3 w-3 opacity-0 transition group-hover:opacity-60" />
          </div>
        </div>
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={attrs.image!}
            alt=""
            className="link-embed-card__image"
            onError={() => setImageFailed(true)}
          />
        ) : null}
      </div>
    </NodeViewWrapper>
  );
}

export const LinkEmbed = Node.create({
  name: "linkEmbed",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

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

  addNodeView() {
    return ReactNodeViewRenderer(LinkEmbedCard);
  },
});
