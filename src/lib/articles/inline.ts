/**
 * The small slice of Markdown allowed inside article text: **bold**, *italic*
 * and [links](/path). Anything else is shown as typed, so submitted content can
 * never inject markup.
 */
export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  | { type: "link"; text: string; href: string };

const TOKEN = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Site paths and https links only. */
export function isSafeHref(href: string): boolean {
  if (/^\/(?![/\\])/.test(href)) return true;
  try {
    return new URL(href).protocol === "https:";
  } catch {
    return false;
  }
}

export function parseInline(source: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of source.matchAll(TOKEN)) {
    const [whole, strong, em, linkText, href] = match;
    if (linkText !== undefined && !isSafeHref(href)) continue;
    if (match.index > last) {
      parts.push({ type: "text", text: source.slice(last, match.index) });
    }
    if (strong !== undefined) parts.push({ type: "strong", text: strong });
    else if (em !== undefined) parts.push({ type: "em", text: em });
    else parts.push({ type: "link", text: linkText, href });
    last = match.index + whole.length;
  }
  if (last < source.length) parts.push({ type: "text", text: source.slice(last) });
  return parts;
}

export function plainText(source: string): string {
  return parseInline(source)
    .map((part) => part.text)
    .join("");
}

export function badLinks(source: string): string[] {
  return [...source.matchAll(/\[[^\]]+\]\(([^)]*)\)/g)]
    .map((match) => match[1])
    .filter((href) => !isSafeHref(href));
}
