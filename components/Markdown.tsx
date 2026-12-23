import type { ReactNode } from "react";

/**
 * Renders the small slice of Markdown the assistant actually produces:
 * **bold**, *italic*, `code`, [links](url), bullet and numbered lists, and
 * paragraph breaks. Everything is built from React elements — never
 * dangerouslySetInnerHTML — so a model reply cannot inject markup.
 */

const INLINE =
  /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|(?<![*\w])\*[^*\n]+\*(?![*\w])|(?<![_\w])_[^_\n]+_(?![_\w])|https?:\/\/[^\s<>()[\]]*[\w/#-])/;

function isSafeHref(href: string) {
  return /^(https?:\/\/|mailto:)/i.test(href);
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(INLINE.source, "g");
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const token = m[0];
    const key = `${keyBase}-${m.index}`;

    if (token.startsWith("**") || token.startsWith("__")) {
      out.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      out.push(
        <code key={key} className="rounded bg-black/10 px-1 py-0.5 text-[0.85em] dark:bg-white/10">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("http")) {
      out.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all underline underline-offset-2 hover:text-accent"
        >
          {token.replace(/^https?:\/\//, "")}
        </a>
      );
    } else if (token.startsWith("[")) {
      const split = token.indexOf("](");
      const label = token.slice(1, split);
      const href = token.slice(split + 2, -1);
      out.push(
        isSafeHref(href) ? (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-accent"
          >
            {label}
          </a>
        ) : (
          label
        )
      );
    } else {
      out.push(<em key={key}>{token.slice(1, -1)}</em>);
    }

    last = m.index + token.length;
  }

  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { type: "p"; lines: string[] }
  | { type: "ul" | "ol"; items: string[] };

function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let open = false; // whether the previous line can still be continued

  for (const raw of text.split("\n")) {
    const line = raw.trim();

    if (!line) {
      open = false;
      continue;
    }

    const bullet = line.match(/^[-*\u2022]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const last: Block | undefined = blocks[blocks.length - 1];

    if (bullet ?? numbered) {
      const type: "ul" | "ol" = bullet ? "ul" : "ol";
      const item = (bullet ?? numbered)![1];
      if (open && last && last.type !== "p" && last.type === type) last.items.push(item);
      else blocks.push({ type, items: [item] });
    } else if (open && last && last.type === "p") {
      last.lines.push(line);
    } else {
      blocks.push({ type: "p", lines: [line] });
    }

    open = true;
  }

  return blocks;
}

export default function Markdown({ text }: { text: string }) {
  const blocks = toBlocks(text.trim());

  return (
    <div className="space-y-2">
      {blocks.map((block, i) => {
        if (block.type === "p") {
          return (
            <p key={i}>
              {block.lines.map((line, j) => (
                <span key={j}>
                  {j > 0 && <br />}
                  {inline(line, `${i}-${j}`)}
                </span>
              ))}
            </p>
          );
        }

        const List = block.type === "ul" ? "ul" : "ol";
        return (
          <List
            key={i}
            className={`space-y-1 pl-5 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}
          >
            {block.items.map((item, j) => (
              <li key={j}>{inline(item, `${i}-${j}`)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
