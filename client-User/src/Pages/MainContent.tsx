import type { ReactNode } from "react";
import { Outlet } from "react-router";

// main page area. shows the current route, or children if passed (error page)
export function MainContent({ children }: { children?: ReactNode }) {
  return (
    <main id="main" className="p-2.5">
      {children ?? <Outlet />}
    </main>
  );
}
