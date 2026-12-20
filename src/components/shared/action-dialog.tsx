"use client";

import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ACTION_LABEL, actionToast, OWNERS } from "@/lib/actions";
import { AS_OF, getCluster, getCustomer } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { ActionItem } from "@/types";

type Kind = ActionItem["kind"];
const DEFAULT_OWNER: Record<Kind, string> = {
  sales_task: OWNERS[0], engineering_flag: "Neha Kulkarni (Engineering)", template_check: "Thomas Weber (Service lead)", notify_customer: OWNERS[0],
};
const plusDays = (iso: string, d: number) => new Date(Date.parse(iso) + d * 86_400_000).toISOString().slice(0, 10);

/**
 * Button + dialog to create an action (owner prefilled with the account owner, due date, note).
 * Save adds it to the persisted "Open actions" list and shows a toast.
 */
export function ActionDialog({ kind, clusterId, customerId, children, title, variant = "outline", size = "sm", className, ownerOverride }: {
  kind: Kind; clusterId: string; customerId?: string; children: ReactNode; title?: string;
  variant?: "default" | "outline" | "secondary" | "ghost"; size?: "sm" | "default" | "xs"; className?: string; ownerOverride?: string;
}) {
  const { addAction } = useStore();
  const id = useId();
  const customer = customerId ? getCustomer(customerId) : undefined;
  const cluster = getCluster(clusterId);
  const initialOwner = ownerOverride ?? customer?.accountOwner ?? DEFAULT_OWNER[kind];
  const [open, setOpen] = useState(false);
  const [owner, setOwner] = useState(initialOwner);
  const [due, setDue] = useState(plusDays(AS_OF, 14));
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const owners = OWNERS.includes(initialOwner) ? OWNERS : [initialOwner, ...OWNERS];

  const save = () => {
    if (!owner.trim()) return setError("Choose an owner.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || due < AS_OF) return setError("Pick a due date from today onwards.");
    if (note.length > 500) return setError("Keep the note under 500 characters.");
    const item = addAction({ kind, clusterId, customerId, owner, dueDate: due, note: note.trim() || undefined });
    toast.success(actionToast(item));
    setOpen(false);
    setNote("");
    setError(null);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) { setOwner(initialOwner); setError(null); } }}>
      <DialogTrigger render={<Button variant={variant} size={size} className={className} />}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title ?? ACTION_LABEL[kind]}</DialogTitle>
          <DialogDescription>
            {cluster?.name}{customer ? ` · ${customer.name}` : ""}
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-owner`}>Owner</Label>
            <select id={`${id}-owner`} value={owner} onChange={(e) => setOwner(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {owners.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-due`}>Due date</Label>
            <Input id={`${id}-due`} type="date" min={AS_OF} value={due} onChange={(e) => setDue(e.target.value)} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-note`}>Note <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea id={`${id}-note`} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="What should the owner do?" />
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
