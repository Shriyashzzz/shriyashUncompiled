import { Form } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Panel } from "./Panel";

type Props = {
  className?: string;
  compact?: boolean;
};

function SubNewsLetter({ className = "", compact = false }: Props) {
  const [responseInfo, setResponseInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const showMessage = (msg: string) => {
    window.clearTimeout(timerRef.current);
    setResponseInfo(msg);
    timerRef.current = window.setTimeout(() => setResponseInfo(""), 4000);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (submitting || !form.checkValidity()) return;

    const email = new FormData(form).get("email");
    setSubmitting(true);
    try {
      const response = await fetch("/api/newsletter/signup", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        showMessage("You've got mail! Thanks for subscribing <3");
        form.reset();
      } else if (response.status === 409) {
        showMessage("You're already subscribed <3");
        form.reset();
      } else {
        showMessage("Couldn't subscribe you right now. Try again later.");
      }
    } catch {
      showMessage("Couldn't subscribe you right now. Try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Panel
      tone="lavender"
      className={className}
      title={
        <>
          Get Mail!{" "}
          <span className="mailgif ml-1 align-[-2px]" aria-hidden="true">
            @
          </span>
        </>
      }
    >
      <Form.Root className="p-2.5" onSubmit={handleSubmit}>
        {!compact && (
          <p className="mb-2">
            Get an email when a new post drops. No spam, no chain letters, no
            "FWD: FWD: funny.exe".
          </p>
        )}
        <Form.Field className="mb-2" name="email">
          <Form.Label className="field-label">E-mail address</Form.Label>
          <Form.Control asChild>
            <input
              className="field-input"
              type="email"
              placeholder="you@hotmail.com"
              required
            />
          </Form.Control>
          <Form.Message className="field-hint mt-1 block" match="valueMissing">
            Please enter your email
          </Form.Message>
          <Form.Message className="field-hint mt-1 block" match="typeMismatch">
            That doesn't look like an email address
          </Form.Message>
        </Form.Field>

        <Form.Submit asChild>
          <button disabled={submitting} className="btn-yellow w-full">
            {submitting ? "SUBSCRIBING..." : "SUBSCRIBE!"}
          </button>
        </Form.Submit>

        <p role="status" className="field-hint mt-1.5 min-h-4 text-center">
          {responseInfo}
        </p>
      </Form.Root>
    </Panel>
  );
}

export default SubNewsLetter;
