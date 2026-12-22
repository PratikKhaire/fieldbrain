import { Fragment } from "react";
import { Sparkles } from "lucide-react";
import { IconCircle, Panel } from "@/components/shared/panel";
import type { Answer } from "@/lib/search";

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

export function AnswerCard({ answer, total }: { answer: Answer; total: number }) {
  if (!answer.lines.length) return null;
  return (
    <Panel id="answer" scope="today" title={<span className="flex items-center gap-2.5"><IconCircle className="size-8 border-0 bg-highlight text-highlight-foreground"><Sparkles /></IconCircle>Summary from matching reports</span>}>
      <p className="text-sm leading-relaxed">
        {answer.lines.map((l, i) => (
          <Fragment key={i}>{i > 0 ? " " : null}<Rich text={l} /></Fragment>
        ))}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Sample answer, built from the matching findings.</p>
      <a href="#results" onClick={() => document.getElementById("results")?.focus()} className="mt-3 inline-block text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        Based on {total} {total === 1 ? "finding" : "findings"}
      </a>
    </Panel>
  );
}
