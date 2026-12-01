import { useEffect } from "react";
import type { ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router";
import { Header } from "./components/Header";
import { Loading } from "./components/Loading";
import { RootState } from "./store/store";
import { isAuth, isNotAuth } from "./store/authSlice";

// page layout (header, footer), also used by the error page
export function Shell({ children }: { children: ReactNode }) {
  const theme = useSelector((state: RootState) => state.theme.value);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-dvh sm:p-[18px]">
      <div className="site !w-[min(1180px,100%)] max-sm:border-0 max-sm:shadow-none">
        <Header />
        <main className="min-h-[60vh] p-2.5">{children}</main>
        <footer className="border-site-line bg-panel text-ink-soft border-t px-4.5 py-3 text-center text-xs">
          Shriyash Uncompiled! CMS · changes here go live on the blog. No
          pressure.
        </footer>
      </div>
    </div>
  );
}

// sends anyone who isn't logged in as admin to /login
export function RequireAuth() {
  const auth = useSelector((state: RootState) => state.auth.value);
  if (auth.isLoading) return <Loading label="Checking your credentials..." />;
  if (!auth.isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const getInitialAuthState = async () => {
      try {
        const response = await fetch("/api/auth/me/admin", {
          method: "GET",
          credentials: "include",
        });
        if (!response.ok) {
          dispatch(isNotAuth());
          return;
        }
        const data = await response.json();
        dispatch(isAuth(data.user));
      } catch {
        dispatch(isNotAuth());
      }
    };
    getInitialAuthState();
  }, [dispatch]);

  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}

export default App;
