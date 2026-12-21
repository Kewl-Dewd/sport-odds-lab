// Minimal markdown renderer for lesson bodies (headings, lists, tables,
// bold/inline code, blockquotes). Intentionally tiny — no external deps.
import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";

function inline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|(?<![\w*])\*[^*\s](?:[^*]*[^*\s])?\*(?![\w*]))/g).filter(Boolean);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-foreground">
          {p.slice(2, -2)}
        </strong>
      );
    }
    if (p.length > 2 && p.startsWith("*") && p.endsWith("*")) {
      return <em key={`${keyPrefix}-${i}`}>{p.slice(1, -1)}</em>;
    }
    if (p.startsWith("`") && p.endsWith("`")) {
      return (
        <code key={`${keyPrefix}-${i}`} className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
          {p.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={`${keyPrefix}-${i}`}>{p}</Fragment>;
  });
}

/** Self-check answer under a numbered question, hidden until the student asks for it. */
function RevealAnswer({ text }: { text: string }) {
  const [shown, setShown] = useState(false);
  return shown
    ? <p className="mt-1 font-medium text-foreground">{inline(text, "answer")}</p>
    : <Button type="button" size="sm" variant="outline" className="mt-1" onClick={() => setShown(true)}>Show answer</Button>;
}

export function LessonMarkdown({ body }: { body: string }) {
  const lines = body.split("\n");
  const blocks: JSX.Element[] = [];
  let list: { text: string; answer?: string }[] = [];
  // Number a numbered list starts at, or null for a bulleted list.
  let listStart: number | null = null;
  let table: string[] = [];

  const flushList = () => {
    if (!list.length) return;
    const items = [...list];
    list = [];
    const rows = items.map((it, i) => (
      <li key={i}>
        {inline(it.text, `li-${blocks.length}-${i}`)}
        {it.answer && <div><RevealAnswer text={it.answer} /></div>}
      </li>
    ));
    blocks.push(
      listStart === null
        ? <ul key={`ul-${blocks.length}`} className="ml-5 list-disc space-y-1 text-sm text-muted-foreground">{rows}</ul>
        : <ol key={`ol-${blocks.length}`} start={listStart} className="ml-5 list-decimal space-y-1 text-sm text-muted-foreground">{rows}</ol>,
    );
  };

  const flushTable = () => {
    if (!table.length) return;
    const rows = table
      .filter((r) => !/^\|[\s|:-]+\|$/.test(r.trim()))
      .map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    table = [];
    if (!rows.length) return;
    const [head, ...body_] = rows;
    blocks.push(
      <div key={`tbl-${blocks.length}`} className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              {head.map((c, i) => (
                <th key={i} className="py-1.5 pr-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {inline(c, `th-${i}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body_.map((r, ri) => (
              <tr key={ri} className="border-b border-border/50 last:border-0">
                {r.map((c, ci) => (
                  <td key={ci} className="py-1.5 pr-4 font-mono text-xs text-muted-foreground">{inline(c, `td-${ri}-${ci}`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>,
    );
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (line.trim().startsWith("|")) {
      flushList();
      table.push(line);
      return;
    }
    flushTable();

    if (/^\s*[-*]\s+/.test(line)) {
      if (listStart !== null) flushList();
      listStart = null;
      list.push({ text: line.replace(/^\s*[-*]\s+/, "") });
      return;
    }
    const numbered = line.match(/^\s*(\d+)\.\s+(.*)$/);
    if (numbered) {
      if (list.length && listStart === null) flushList();
      if (!list.length) listStart = Number(numbered[1]);
      list.push({ text: numbered[2] });
      return;
    }
    // "   Answer: ..." under a numbered question stays hidden until "Show answer".
    if (list.length && listStart !== null && /^\s+Answer:\s/.test(line)) {
      list[list.length - 1].answer = line.trim();
      return;
    }
    flushList();

    if (!line.trim()) return;

    if (line.startsWith("### ")) {
      blocks.push(
        <h4 key={idx} className="pt-1 text-sm font-semibold text-foreground">{inline(line.slice(4), `h4-${idx}`)}</h4>,
      );
    } else if (line.startsWith("## ")) {
      blocks.push(
        <h3 key={idx} className="pt-1 text-base font-semibold text-foreground">{inline(line.slice(3), `h3-${idx}`)}</h3>,
      );
    } else if (line.startsWith("# ")) {
      blocks.push(
        <h3 key={idx} className="text-lg font-semibold text-foreground">{inline(line.slice(2), `h2-${idx}`)}</h3>,
      );
    } else if (line.startsWith("> ")) {
      blocks.push(
        <blockquote key={idx} className="border-l-2 border-primary/50 pl-3 text-sm italic text-muted-foreground">
          {inline(line.slice(2), `bq-${idx}`)}
        </blockquote>,
      );
    } else {
      blocks.push(
        <p key={idx} className="text-sm leading-relaxed text-muted-foreground">{inline(line, `p-${idx}`)}</p>,
      );
    }
  });

  flushList();
  flushTable();

  return <div className="space-y-2.5">{blocks}</div>;
}
