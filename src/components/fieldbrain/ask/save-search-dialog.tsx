"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";

export function SaveSearchDialog({ query, params }: { query: string; params: string }) {
  const { saveSearch } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  function onOpenChange(next: boolean) {
    if (next) {
      setName(query.trim() || "Filtered findings");
    }
    setOpen(next);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const finalName = name.trim();
    if (!finalName) return;
    saveSearch({ name: finalName, query, params, alert: false });
    toast.success("Search saved");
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
          <DialogFooter>
            <Button type="submit" disabled={!name.trim()}>Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
