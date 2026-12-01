import { useEffect, type ReactNode } from "react";
import { useSelector } from "react-redux";
import { ScrollRestoration } from "react-router";
import { RootState } from "../store/store";
import { Header } from "./Header";
import { Announce } from "./Announce";
import { Footer } from "./Footer";
import { MainContent } from "../Pages/MainContent";

// page layout: header, current page, footer
export function Layout({ children }: { children?: ReactNode }) {
  const theme = useSelector((state: RootState) => state.theme.value);

  // set here so the error page gets the theme too
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-dvh sm:p-[18px]">
      <a
        href="#main"
        className="focus:bg-yellow focus:text-navy sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-2.5 focus:py-1.5"
      >
        Skip to content
      </a>
      <ScrollRestoration />
      <div className="site max-sm:border-0 max-sm:shadow-none">
        <Announce />
        <Header />
        <MainContent>{children}</MainContent>
        <Footer />
      </div>
    </div>
  );
}
