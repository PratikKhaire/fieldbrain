import { Fragment } from "react";
import { Sparkles } from "lucide-react";
import { IconCircle, Panel } from "@/components/shared/panel";
import { getAsset, getCustomer } from "@/lib/data";
import { formatDate } from "@/lib/format";
import type { Answer, SearchResult } from "@/lib/search";

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

/** Data-built summary (no LLM) with the findings it is based on. */
export function AnswerCard({ answer, results }: { answer: Answer; results: SearchResult[] }) {
  if (!answer.lines.length) return null;
  const sources = answer.sourceIds
    .map((id) => results.find((r) => r.finding.id === id)?.finding)
    .filter((f) => !!f);
  return (
    <Panel id="answer" title={<span className="flex items-center gap-2.5"><IconCircle className="size-8 border-0 bg-highlight text-highlight-foreground"><Sparkles /></IconCircle>Summary from matching reports</span>}>
      <p className="text-sm leading-relaxed">
        {answer.lines.map((l, i) => (
          <Fragment key={i}>{i > 0 ? " " : null}<Rich text={l} /></Fragment>
        ))}
      </p>
      <div className="mt-3 text-xs text-muted-foreground">
        <span className="font-medium">Sources: </span>
        <ul className="inline">
          {sources.map((f, i) => (
            <li key={f.id} className="inline">
              {i > 0 ? "; " : null}
              <span className="font-mono">{getAsset(f.assetId)!.serial}</span>, {getCustomer(f.customerId)!.name}, {formatDate(f.date)}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
