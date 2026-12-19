import { Suspense, type ReactNode } from "react";
import { BottomTabs, Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

export function Footer() {
  return (
    <footer className="mt-12 border-t px-4 py-6 text-center text-xs text-muted-foreground lg:px-6">
      Concept prototype by Pratik Khaire · sample data · not affiliated with Industrility
    </footer>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded bg-card px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Suspense fallback={<div className="hidden w-60 shrink-0 border-r lg:block" />}><Sidebar /></Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<div className="h-14 border-b" />}><TopBar /></Suspense>
        <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 lg:px-6">{children}</main>
        <Footer />
        <div className="h-16 lg:hidden" aria-hidden />
      </div>
      <Suspense><BottomTabs /></Suspense>
    </div>
  );
}
