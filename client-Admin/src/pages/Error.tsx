import {
  isRouteErrorResponse,
  Link,
  useLocation,
  useNavigate,
  useRouteError,
} from "react-router";
import { Shell } from "../App";

function describe(
  error: unknown,
  state: { title?: string; message?: string } | null,
) {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404)
      return {
        code: 404,
        title: "No such page in the control panel.",
        message: "Check the address, or head back to your posts.",
      };
    if (error.status === 401)
      return {
        code: 401,
        title: "Not authorized.",
        message: "Log in with the admin account to continue.",
      };
    if (error.status === 503)
      return {
        code: 503,
        title: "The database is napping.",
        message: "It seems to be down. Try again in a minute.",
      };
    return {
      code: error.status,
      title: "Something went wrong.",
      message: error.statusText || "The server tripped over something.",
    };
  }
  if (error instanceof Error)
    return {
      code: 500,
      title: "Something went wrong.",
      message: error.message,
    };
  return {
    code: 500,
    title: state?.title ?? "Something went wrong.",
    message: state?.message ?? "The server tripped over something.",
  };
}

// error message, used by the /error route
export function ErrorContent({ error }: { error?: unknown }) {
  const location = useLocation();
  const navigate = useNavigate();
  const info = describe(error, location.state);

  return (
    <div className="mx-auto w-full max-w-[640px] py-4">
      <div className="construct" aria-hidden="true" />
      <section className="panel">
        <h2 className="panel-bar">
          <span>Error {info.code}</span>
        </h2>
        <div className="p-5">
          <h1 className="font-display mb-2 text-[28px] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%]">
            {info.title}
          </h1>
          <p className="text-ink-soft mb-4 max-w-[52ch] text-sm">
            {info.message}
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => navigate(-1)}>
              Go back
            </button>
            <Link className="btn btn-ghost" to="/" viewTransition>
              Back to posts
            </Link>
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
    <Shell>
      <ErrorContent error={error} />
    </Shell>
  );
}
