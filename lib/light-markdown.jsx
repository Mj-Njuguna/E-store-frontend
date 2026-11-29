import { Fragment } from "react";
import PropTypes from "prop-types";

/**
 * The small markdown Help pages are written in (admin: Contact and policies):
 * "## " / "### " headings, "- " or "* " lists, "1. " steps, blank-line
 * paragraphs, **bold** and [text](https://…) links (https, mailto, tel only).
 * Built as React elements, never raw HTML, so the text can't inject markup.
 * The admin has the same parser (components/light-markdown.tsx): keep them in step.
 */
export const parseBlocks = (source) => {
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: "p", text: para.join(" ") });
    para = [];
  };
  for (const raw of (source ?? "").replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const h = /^(#{2,3})\s+(.*)$/.exec(line);
    const ul = /^[-*]\s+(.*)$/.exec(line);
    const ol = /^\d+[.)]\s+(.*)$/.exec(line);
    if (h) {
      flush();
      blocks.push({ kind: h[1].length === 2 ? "h2" : "h3", text: h[2] });
      continue;
    }
    if (ul || ol) {
      flush();
      const kind = ul ? "ul" : "ol";
      const last = blocks[blocks.length - 1];
      const item = (ul ?? ol)[1];
      if (last && last.kind === kind) last.items.push(item);
      else blocks.push({ kind, items: [item] });
      continue;
    }
    para.push(line);
  }
  flush();
  return blocks;
};

const SAFE_HREF = /^(https:\/\/|mailto:|tel:)/i;

const inline = (text) => {
  const out = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index}>{m[1]}</strong>);
    else if (SAFE_HREF.test(m[3])) {
      out.push(
        <a key={m.index} href={m[3]} className="font-semibold underline underline-offset-4 hover:text-graphite">
          {m[2]}
        </a>
      );
    } else out.push(m[2]);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
};

/** First paragraph reads as the page's lede: larger. */
const LightMarkdown = ({ text }) => {
  const blocks = parseBlocks(text);
  return blocks.map((b, i) => (
    <Fragment key={i}>
      {b.kind === "h2" && <h2 className="width-wide mt-10 text-[1.625rem] font-black leading-tight">{inline(b.text)}</h2>}
      {b.kind === "h3" && <h3 className="mt-6 text-lg font-bold">{inline(b.text)}</h3>}
      {b.kind === "p" && <p className={i === 0 ? "text-[1.375rem] leading-snug" : "mt-3"}>{inline(b.text)}</p>}
      {b.kind === "ul" && <ul className="mt-3 list-disc space-y-1 pl-6">{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>}
      {b.kind === "ol" && <ol className="mt-3 list-decimal space-y-1 pl-6">{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>}
    </Fragment>
  ));
};

LightMarkdown.propTypes = { text: PropTypes.string.isRequired };

export default LightMarkdown;
