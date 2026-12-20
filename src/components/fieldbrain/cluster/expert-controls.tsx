"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "rename" | "split" | "merge";

function ControlDialog({ mode, name, phrasings, others }: { mode: Mode; name: string; phrasings: string[]; others: { id: string; name: string }[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [phrasing, setPhrasing] = useState(phrasings[0] ?? "");
  const [target, setTarget] = useState(others[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const copy = {
    rename: { trigger: "Rename", title: "Rename cluster", desc: "Give this cluster a clearer name.", toast: `Cluster renamed to “${value.trim()}”` },
    split: { trigger: "Split", title: "Split cluster", desc: "Move one phrasing into its own cluster.", toast: `“${phrasing}” split into a new cluster` },
    merge: { trigger: "Merge with…", title: "Merge with another cluster (concept)", desc: `Combine ${name} with a related cluster.`, toast: `Merged with ${others.find((o) => o.id === target)?.name ?? ""}` },
  }[mode];

  const save = () => {
    if (mode === "rename" && (!value.trim() || value.length > 60)) return setError("Enter a name of up to 60 characters.");
    if (mode === "split" && !phrasing) return setError("Choose a phrasing.");
    if (mode === "merge" && !target) return setError("Choose a cluster.");
    toast.success(copy.toast);
    setOpen(false);
    setError(null);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) setError(null); }}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>{copy.trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.desc}</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
          <div className="grid gap-1.5">
            {mode === "rename" ? (
              <>
                <Label htmlFor={`${id}-f`}>Cluster name</Label>
                <Input id={`${id}-f`} value={value} maxLength={60} onChange={(e) => setValue(e.target.value)} />
              </>
            ) : (
              <>
                <Label htmlFor={`${id}-f`}>{mode === "split" ? "Phrasing to split out" : "Merge into"}</Label>
                <select id={`${id}-f`} className="h-10 rounded-full bg-surface px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  value={mode === "split" ? phrasing : target} onChange={(e) => (mode === "split" ? setPhrasing(e.target.value) : setTarget(e.target.value))}>
                  {mode === "split" ? phrasings.map((p) => <option key={p} value={p}>{p}</option>) : others.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </>
            )}
          </div>
          {error ? <p role="alert" className="text-sm text-risk-high">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Expert controls: Rename · Split · Merge with… (UI only, each confirms with a toast). */
export function ExpertControls(props: { name: string; phrasings: string[]; others: { id: string; name: string }[] }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs text-muted-foreground">Expert controls</h3>
      <div className="flex flex-wrap gap-2">
        {(["rename", "split", "merge"] as const).map((m) => <ControlDialog key={m} mode={m} {...props} />)}
      </div>
    </div>
  );
}
