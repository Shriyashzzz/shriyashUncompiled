import {
  isRouteErrorResponse,
  Link,
  useLocation,
  useNavigate,
  useRouteError,
} from "react-router";
import { Layout } from "../components/Layout";

interface ErrorInfo {
  status: number;
  title: string;
  message: string;
}

function describe(
  error: unknown,
  state: { title?: string; message?: string; status?: number } | null,
): ErrorInfo {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404)
      return {
        status: 404,
        title: "This page doesn't exist.",
        message:
          "Maybe it never compiled. Check the address, or head back home.",
      };
    if (error.status === 401)
      return {
        status: 401,
        title: "Members only.",
        message: "You don't have permission to view this page. Try logging in.",
      };
    if (error.status === 503)
      return {
        status: 503,
        title: "The database is napping.",
        message: "Our database seems to be down. Try again in a minute.",
      };
    return {
      status: error.status,
      title: "Something went wrong.",
      message: error.statusText || "The server tripped over something.",
    };
  }
  if (error instanceof Error) {
    return {
      status: 500,
      title: "Something went wrong.",
      message: error.message,
    };
  }
  return {
    status: state?.status ?? 500,
    title: state?.title ?? "Something went wrong.",
    message: state?.message ?? "The server tripped over something.",
  };
}

// error message, used by the /errorpage route
export function ErrorContent({ error }: { error?: unknown }) {
  const location = useLocation();
  const navigate = useNavigate();
  const info = describe(error, location.state);

  return (
    <div className="flex flex-col gap-0">
      <div className="construct" aria-hidden="true" />
      <section className="panel">
        <h2 className="panel-bar">
          <span>Error {info.status}</span>
          <small>*see footnote about downtime</small>
        </h2>
        <div className="grid items-start gap-5.5 p-5 sm:grid-cols-[1fr_240px] sm:p-6.5">
          <div>
            <p className="font-display text-mast dark:text-link text-[88px] leading-[0.85] font-extrabold tracking-[-0.04em] [font-stretch:70%] sm:text-[120px]">
              {info.status}
            </p>
            <h1 className="font-display mt-3 mb-2 text-[30px] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%]">
              {info.title}
            </h1>
            <p className="text-ink-soft mb-2.5 max-w-[52ch] text-sm">
              {info.message}
            </p>
            <p className="text-ink-soft mb-2.5 max-w-[52ch] text-sm">
              The webmaster has been notified and is looking for his shoes.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button className="btn" onClick={() => navigate(-1)}>
                Go back
              </button>
              <Link className="btn btn-ghost" to="/" viewTransition>
                Back to Home
              </Link>
            </div>
            <p className="mt-4">
              <span className="stamp stamp-big">OUT OF ORDER</span>
            </p>
          </div>

          <div role="note" className="border-panel-line bg-panel border">
            <p className="bg-navy flex justify-between px-1.5 py-1 text-xs font-bold text-white">
              <span>Uncompiled! Assistant</span>
            </p>
            <div className="p-2.5 text-xs">
              <p className="mb-2">
                It looks like you're trying to read a blog.
              </p>
              <p className="mb-2">Would you like help?</p>
              <ul className="list-disc pl-4">
                <li>
                  <Link to="/" viewTransition>
                    Go to the Archive
                  </Link>
                </li>
                <li>
                  <Link to="/about" viewTransition>
                    Meet the webmaster
                  </Link>
                </li>
                <li>
                  <Link to="/feedback" viewTransition>
                    Report this problem
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// errorElement replaces App, so it adds the layout itself
export default function ErrorPage() {
  const error = useRouteError();
  console.error(error);
  return (
    <Layout>
      <ErrorContent error={error} />
    </Layout>
  );
}
