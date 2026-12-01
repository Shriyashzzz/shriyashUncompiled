import { Form, Link, useNavigate } from "react-router";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { isAuth, isNotAuth } from "../store/authSlice";
import { RootState } from "../store/store";
import { Panel } from "../components/Panel";

interface UserRequestBody {
  email: string;
  password: string;
}

export function LoginPage() {
  const [invalidMessage, setInvalidMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const auth = useSelector(
    (state: RootState) => state.auth.value.isAuthenticated,
  );

  const onSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!emailRef.current || !passRef.current || submitting) return;
    const userReqBody: UserRequestBody = {
      email: emailRef.current.value,
      password: passRef.current.value,
    };
    setSubmitting(true);
    setInvalidMessage("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(userReqBody),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (auth) dispatch(isNotAuth());
        setInvalidMessage(
          data?.message ?? `Couldn't log you in (${response.status}).`,
        );
        return;
      }
      dispatch(isAuth(data.user));
      await navigate("/");
    } catch {
      setInvalidMessage("Couldn't reach the server. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[420px] py-4">
      <Panel title="Member Login" aside="members get to love & comment">
        <div className="p-4 sm:p-5">
          <h1 className="font-display mb-4 text-[28px] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%]">
            Welcome back, netizen.
          </h1>
          <Form onSubmit={onSubmit} className="grid gap-3">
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
          <p className="border-rule mt-4 border-t pt-3 text-center text-[13px]">
            New here?{" "}
            <Link to="/signup" viewTransition>
              Get your free account
            </Link>{" "}
            <span className="field-hint">(no AOL CD required)</span>
          </p>
        </div>
      </Panel>
    </div>
  );
}
