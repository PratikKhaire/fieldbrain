import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-12">
      <h1 className="sr-only">Page not found</h1>
      <EmptyState title="We couldn't find that page" body="The link may be wrong, or the item isn't in the sample data."
        action={<Button render={<Link href="/fieldbrain" />}>Back to FieldBrain</Button>} />
    </div>
  );
}
