import { Fragment } from "react";
import { Panel } from "@/components/shared/panel";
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
  const focusResults = () => document.getElementById("results")?.focus();
  return (
    <Panel id="answer" title="Summary from matching reports" subtitle="Sample answer, built from the matching findings">
      {answer.lines.map((l, i) => (
        <p key={i} className="text-sm leading-relaxed"><Rich text={l} /></p>
      ))}
      <a href="#results" onClick={focusResults} className="mt-3 inline-block text-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        Based on {total} {total === 1 ? "finding" : "findings"}
      </a>
    </Panel>
  );
}
