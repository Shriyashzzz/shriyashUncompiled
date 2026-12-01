import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Form, Navigate, useLocation, useNavigate } from "react-router";
import { RootState } from "../store/store";
import { isAuth, isNotAuth } from "../store/authSlice";
import { Panel } from "../components/Panel";
import { BLOG_URL } from "../util/blog";

export function LoginPage() {
  const auth = useSelector((state: RootState) => state.auth.value);
  const dispatch = useDispatch();
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const [invalidMessage, setInvalidMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const loggingOut = Boolean(location.state?.logout);

  // the header's "Log out" button sends us here with { logout: true }
  const logoutStarted = useRef(false);
  useEffect(() => {
    // the ref stops React's dev double-run from logging out twice
    if (!loggingOut || logoutStarted.current) return;
    logoutStarted.current = true;
    const logout = async () => {
      try {
        const response = await fetch("/api/auth/logout", {
          credentials: "include",
          method: "DELETE",
        });
        if (!response.ok) {
          navigate("/error", {
            replace: true,
            state: {
              title: "Couldn't log you out",
              message: "The server said no. Try again.",
            },
          });
          return;
        }
        dispatch(isNotAuth());
        navigate("/login", { replace: true, state: null });
      } catch {
        navigate("/error", {
          replace: true,
          state: {
            title: "Couldn't log you out",
            message: "Couldn't reach the server.",
          },
        });
      }
    };
    logout();
  }, [loggingOut, dispatch, navigate]);

  if (loggingOut)
    return <p className="field-hint p-6 text-center">Logging out...</p>;
  if (auth.isAuthenticated) return <Navigate to="/" replace />;

  const formOnSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!emailRef.current || !passRef.current || submitting) return;
    setSubmitting(true);
    setInvalidMessage("");
    try {
      const response = await fetch("/api/auth/admin/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: emailRef.current.value,
          password: passRef.current.value,
        }),
      });
      if (!response.ok) {
        setInvalidMessage(
          "Wrong email or password, or this account isn't an admin.",
        );
        return;
      }
      const data = await response.json();
      dispatch(isAuth(data.user));
    } catch {
      setInvalidMessage("Couldn't reach the server. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[420px] py-6">
      <Panel title="Webmaster Login" aside="staff only">
        <div className="p-4 sm:p-5">
          <h1 className="font-display mb-1 text-[28px] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%]">
            Back to work, webmaster.
          </h1>
          <p className="field-hint mb-4">
            This is the admin side. Here to read?{" "}
            <a href={BLOG_URL} target="_blank" rel="noopener noreferrer">
              The blog is over here
            </a>
            .
          </p>
          <Form onSubmit={formOnSubmit} className="grid gap-3">
            <div>
              <label htmlFor="email" className="field-label">
                E-mail address
              </label>
              <input
                ref={emailRef}
                id="email"
                type="email"
                name="email"
                required
                autoComplete="email"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <input
                ref={passRef}
                id="password"
                type="password"
                name="password"
                required
                autoComplete="current-password"
                className="field-input"
              />
            </div>
            <button
              type="submit"
              className="btn justify-center"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </Form>
          {invalidMessage && (
            <p role="alert" className="text-down mt-3 text-center text-[13px]">
              {invalidMessage}
            </p>
          )}
        </div>
      </Panel>
    </div>
  );
}
