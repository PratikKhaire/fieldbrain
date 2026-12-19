"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";

export function SaveSearchDialog({ query, params }: { query: string; params: string }) {
  const { saveSearch } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [alert, setAlert] = useState(false);

  function onOpenChange(next: boolean) {
    if (next) {
      setName(query.trim() || "Filtered findings");
      setAlert(false);
    }
    setOpen(next);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const finalName = name.trim();
    if (!finalName) return;
    saveSearch({ name: finalName, query, params, alert });
    toast.success(`Search saved${alert ? ". You will be alerted on new matches" : ""}`);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Bookmark aria-hidden /> Save search
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Save search</DialogTitle>
            <DialogDescription>Saved searches appear in the sidebar under Ask FieldBrain.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="save-search-name">Name</Label>
            <Input id="save-search-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="save-search-alert" checked={alert} onCheckedChange={(v) => setAlert(v === true)} />
            <Label htmlFor="save-search-alert">Alert me on new matches</Label>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!name.trim()}>Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
