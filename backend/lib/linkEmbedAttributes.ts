/** TipTap linkEmbed 노드 속성 — HTML data-* 로 저장·복원 */
export const linkEmbedAttributes = {
  url: {
    default: null,
    parseHTML: (el: HTMLElement) => el.getAttribute("data-url"),
    renderHTML: (attrs: { url?: string | null }) =>
      attrs.url ? { "data-url": attrs.url } : {},
  },
  title: {
    default: null,
    parseHTML: (el: HTMLElement) => el.getAttribute("data-title"),
    renderHTML: (attrs: { title?: string | null }) =>
      attrs.title ? { "data-title": attrs.title } : {},
  },
  description: {
    default: null,
    parseHTML: (el: HTMLElement) => {
      const raw = el.getAttribute("data-description");
      if (!raw) return null;
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    },
    renderHTML: (attrs: { description?: string | null }) =>
      attrs.description
        ? { "data-description": encodeURIComponent(attrs.description) }
        : {},
  },
  image: {
    default: null,
    parseHTML: (el: HTMLElement) => el.getAttribute("data-image"),
    renderHTML: (attrs: { image?: string | null }) =>
      attrs.image ? { "data-image": attrs.image } : {},
  },
  siteName: {
    default: null,
    parseHTML: (el: HTMLElement) => el.getAttribute("data-site-name"),
    renderHTML: (attrs: { siteName?: string | null }) =>
      attrs.siteName ? { "data-site-name": attrs.siteName } : {},
  },
  favicon: {
    default: null,
    parseHTML: (el: HTMLElement) => el.getAttribute("data-favicon"),
    renderHTML: (attrs: { favicon?: string | null }) =>
      attrs.favicon ? { "data-favicon": attrs.favicon } : {},
  },
};
