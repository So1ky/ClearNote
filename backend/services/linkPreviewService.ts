export interface LinkPreview {
  url: string;
  title: string;
  description: string;
  image: string | null;
  siteName: string;
  favicon: string;
}

const FETCH_TIMEOUT_MS = 10000;
const MAX_HTML_BYTES = 512_000;

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local")) return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  if (host === "[::1]" || host === "0.0.0.0") return true;
  return false;
}

function normalizeUrl(raw: string): URL {
  const trimmed = raw.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withProtocol);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("http 또는 https URL만 지원합니다.");
  }
  if (isPrivateHost(parsed.hostname)) {
    throw new Error("해당 URL은 미리보기를 가져올 수 없습니다.");
  }
  return parsed;
}

function decodeMetaContent(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function readMeta(html: string, key: string, attr: "property" | "name"): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+${attr}=["']${escaped}["'][^>]+content=["']([^"']*)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']*)["'][^>]+${attr}=["']${escaped}["']`,
      "i"
    ),
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeMetaContent(match[1]);
  }
  return null;
}

function readTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1] ? decodeMetaContent(match[1]) : null;
}

function resolveImageUrl(image: string | null, base: URL): string | null {
  if (!image) return null;
  try {
    return new URL(image, base).href;
  } catch {
    return null;
  }
}

function faviconFor(url: URL): string {
  return `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=32`;
}

function hostnameLabel(url: URL): string {
  return url.hostname.replace(/^www\./, "");
}

function buildPreview(
  url: URL,
  data: {
    title: string;
    description: string;
    image: string | null;
    siteName: string;
  }
): LinkPreview {
  return {
    url: url.href,
    title: data.title.slice(0, 200),
    description: data.description.slice(0, 300),
    image: data.image,
    siteName: data.siteName.slice(0, 80),
    favicon: faviconFor(url),
  };
}

export class LinkPreviewService {
  async fetchPreview(rawUrl: string): Promise<LinkPreview> {
    const url = normalizeUrl(rawUrl);
    let htmlError: Error | null = null;

    try {
      const fromHtml = await this.fetchFromHtml(url);
      if (this.isRichEnough(fromHtml, url)) {
        return fromHtml;
      }
    } catch (error) {
      htmlError =
        error instanceof Error ? error : new Error("링크 미리보기에 실패했습니다.");
    }

    try {
      return await this.fetchFromOembed(url);
    } catch (oembedError) {
      if (htmlError) throw htmlError;
      throw oembedError instanceof Error
        ? oembedError
        : new Error("링크 미리보기에 실패했습니다.");
    }
  }

  private isRichEnough(preview: LinkPreview, url: URL): boolean {
    const label = hostnameLabel(url);
    const titleLooksLikeHost =
      preview.title === label ||
      preview.title === url.hostname ||
      preview.title.toLowerCase() === label.toLowerCase();

    return Boolean(preview.image) || (preview.description.length > 12 && !titleLooksLikeHost);
  }

  private async fetchFromHtml(url: URL): Promise<LinkPreview> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const res = await fetch(url.href, {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
        },
        redirect: "follow",
      });

      if (!res.ok) {
        throw new Error("페이지를 불러오지 못했습니다.");
      }

      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
        throw new Error("HTML 페이지만 미리보기를 지원합니다.");
      }

      const buffer = await res.arrayBuffer();
      const slice =
        buffer.byteLength > MAX_HTML_BYTES ? buffer.slice(0, MAX_HTML_BYTES) : buffer;
      const html = new TextDecoder("utf-8", { fatal: false }).decode(slice);

      const title =
        readMeta(html, "og:title", "property") ??
        readMeta(html, "twitter:title", "name") ??
        readTitle(html) ??
        hostnameLabel(url);

      const description =
        readMeta(html, "og:description", "property") ??
        readMeta(html, "twitter:description", "name") ??
        readMeta(html, "description", "name") ??
        "";

      const image = resolveImageUrl(
        readMeta(html, "og:image", "property") ?? readMeta(html, "twitter:image", "name"),
        url
      );

      const siteName = readMeta(html, "og:site_name", "property") ?? hostnameLabel(url);

      return buildPreview(url, { title, description, image, siteName });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("링크 미리보기 요청 시간이 초과되었습니다.");
      }
      throw error instanceof Error ? error : new Error("링크 미리보기에 실패했습니다.");
    } finally {
      clearTimeout(timeout);
    }
  }

  /** NYT 등 봇 차단 사이트용 oEmbed 폴백 (noembed.com) */
  private async fetchFromOembed(url: URL): Promise<LinkPreview> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const endpoint = `https://noembed.com/embed?url=${encodeURIComponent(url.href)}`;
      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });

      if (!res.ok) {
        throw new Error("oEmbed 미리보기를 가져오지 못했습니다.");
      }

      const data = (await res.json()) as {
        error?: string;
        title?: string;
        summary?: string;
        description?: string;
        thumbnail_url?: string;
        provider_name?: string;
      };

      if (data.error) {
        throw new Error(data.error);
      }

      const title = data.title?.trim() || hostnameLabel(url);
      const description = (data.summary ?? data.description ?? "").trim();
      const image = data.thumbnail_url
        ? resolveImageUrl(data.thumbnail_url, url)
        : null;
      const siteName = data.provider_name?.trim() || hostnameLabel(url);

      if (!description && !image && title === hostnameLabel(url)) {
        throw new Error("이 링크의 미리보기 정보를 찾지 못했습니다.");
      }

      return buildPreview(url, { title, description, image, siteName });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("링크 미리보기 요청 시간이 초과되었습니다.");
      }
      throw error instanceof Error ? error : new Error("링크 미리보기에 실패했습니다.");
    } finally {
      clearTimeout(timeout);
    }
  }
}
