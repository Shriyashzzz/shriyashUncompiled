import { Form, Link, useNavigate } from "react-router";
import { useRef, useState } from "react";
import { Panel } from "../components/Panel";

interface UserRequestBody {
  email: string;
  password: string;
  username: string;
  cpassword: string;
}

interface RequestError {
  type: string;
  value: string;
  msg: string;
  path: string;
  location: string;
}

export function SignUp() {
  const [invalidMessage, setInvalidMessage] = useState("");
  const [errors, setErrors] = useState<RequestError[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const cPassRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (
      !emailRef.current ||
      !passRef.current ||
      !usernameRef.current ||
      !cPassRef.current
    ) {
      setInvalidMessage("All fields must be filled in.");
      return;
    }
    if (submitting) return;

    const userReqBody: UserRequestBody = {
      email: emailRef.current.value,
      password: passRef.current.value,
      username: usernameRef.current.value,
      cpassword: cPassRef.current.value,
    };
    setSubmitting(true);
    setInvalidMessage("");
    setErrors([]);
    try {
      const response = await fetch("/api/auth/signup", {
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
        setInvalidMessage(
          data?.message ?? `Couldn't create your account (${response.status}).`,
        );
        setErrors(data?.errors ?? []);
      } else {
        navigate("/login", { viewTransition: true });
      }
    } catch {
      setInvalidMessage("Couldn't reach the server. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const fields: {
    id: string;
    label: string;
    type: string;
    ref: React.RefObject<HTMLInputElement | null>;
    auto?: string;
  }[] = [
    {
      id: "username",
      label: "Username",
      type: "text",
      ref: usernameRef,
      auto: "username",
    },
    {
      id: "email",
      label: "E-mail address",
      type: "email",
      ref: emailRef,
      auto: "email",
    },
    {
      id: "password",
      label: "Password",
      type: "password",
      ref: passRef,
      auto: "new-password",
    },
    {
      id: "cpassword",
      label: "Confirm password",
      type: "password",
      ref: cPassRef,
      auto: "new-password",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[420px] py-4">
      <Panel title="Sign Up" aside="free forever, no trial CD">
        <div className="p-4 sm:p-5">
          <h1 className="font-display mb-4 text-[28px] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%]">
            Get your free Uncompiled! account
          </h1>
          <Form onSubmit={onSubmit} className="grid gap-3">
            {fields.map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className="field-label">
                  {f.label}
                </label>
                <input
                  ref={f.ref}
                  id={f.id}
                  name={f.id}
                  type={f.type}
                  required
                  autoComplete={f.auto}
                  className="field-input"
                />
              </div>
            ))}
            <button
              type="submit"
              className="btn justify-center"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Sign up"}
            </button>
          </Form>

          {(invalidMessage || errors.length > 0) && (
            <div role="alert" className="text-down mt-3 text-[13px]">
              {invalidMessage && <p>{invalidMessage}</p>}
              {errors.length > 0 && (
                <ul className="mt-1 list-disc pl-5">
                  {errors.map((err, idx) => (
                    <li key={idx}>{err.msg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <p className="border-rule mt-4 border-t pt-3 text-center text-[13px]">
            Already a member?{" "}
            <Link to="/login" viewTransition>
              Log in
            </Link>
          </p>
        </div>
      </Panel>
    </div>
  );
}
