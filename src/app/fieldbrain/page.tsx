import { Suspense } from "react";
import { HomeView } from "@/components/fieldbrain/home/home-view";

export default function FieldBrainHome() {
  return (
    <Suspense fallback={null}>
      <HomeView />
    </Suspense>
  );
}
