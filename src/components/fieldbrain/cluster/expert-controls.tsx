"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export function ExpertControls({ name, others }: { name: string; others: { id: string; name: string }[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(others[0]?.id ?? "");

  const save = () => {
    toast.success(`Merged with ${others.find((o) => o.id === target)?.name ?? ""}`);
    setOpen(false);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="rounded border px-1.5 py-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Concept</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" size="sm" />}>Merge with…</DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Merge with another cluster</DialogTitle>
            <DialogDescription>Combine {name} with a related cluster.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="grid gap-1.5">
              <Label htmlFor={id}>Merge into</Label>
              <select id={id} className="h-9 rounded-lg border border-input bg-background px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" value={target} onChange={(e) => setTarget(e.target.value)}>
                {others.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
