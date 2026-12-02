export type SafariContentBlock =
  | { type: "heading" | "paragraph"; content: string }
  | { type: "list"; items: string[] };

export function parseSafariContent(content: string): SafariContentBlock[] {
  const blocks: SafariContentBlock[] = [];
  let pendingType: "paragraph" | "list" = "paragraph";
  let lines: string[] = [];

  const flush = () => {
    if (!lines.length) return;
    blocks.push(pendingType === "list"
      ? { type: "list", items: lines }
      : { type: "paragraph", content: lines.join("\n") });
    lines = [];
  };

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }

    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) {
      flush();
      blocks.push({ type: "heading", content: heading[1] });
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.+)$/);
    const type = bullet ? "list" : "paragraph";
    if (pendingType !== type) {
      flush();
      pendingType = type;
    }
    lines.push(bullet ? bullet[1] : line);
  }

  flush();
  return blocks;
}
