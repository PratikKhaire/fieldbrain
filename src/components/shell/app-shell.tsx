import { Suspense, type ReactNode } from "react";
import { BottomTabs, Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

export function Footer() {
  return (
    <footer className="mt-10 px-4 py-6 text-center text-xs text-muted-foreground lg:px-8">
      Concept prototype by Pratik Khaire · sample data · not affiliated with Industrility
    </footer>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-background">
      <a href="#main" className="sr-only z-50 rounded-full bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Suspense fallback={<div className="hidden w-[88px] shrink-0 lg:block" />}><Sidebar /></Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 lg:pr-8 lg:pl-0">{children}</main>
        <Footer />
        <div className="h-20 lg:hidden" aria-hidden />
      </div>
      <Suspense><BottomTabs /></Suspense>
    </div>
  );
}
