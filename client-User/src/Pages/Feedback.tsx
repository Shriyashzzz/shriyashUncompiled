import { Form } from "radix-ui";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { Panel } from "../components/Panel";

// ?from=calculus-book lets the calculus mini-site link here and tag the feedback.
const SOURCE_LABELS: Record<string, string> = {
  blog: "the blog",
  "calculus-book": "Calculus 2 From Zero",
};

export function Feedback() {
  const [searchParams] = useSearchParams();
  const fromParam = searchParams.get("from") ?? "blog";
  const source = fromParam in SOURCE_LABELS ? fromParam : "blog";

  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (submitting || !form.checkValidity()) return;

    const data = Object.fromEntries(new FormData(form));
    setSubmitting(true);
    setStatus("");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source }),
      });
      if (response.ok) {
        setStatus("Thanks! Your feedback is on its way to my inbox <3");
        form.reset();
      } else if (response.status === 429) {
        setStatus("You've sent a lot already. Try again in a bit.");
      } else {
        setStatus("Couldn't send that right now. Please try again later.");
      }
    } catch {
      setStatus("Couldn't send that right now. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[640px]">
      <Panel title="Feedback Form" aside="the webmaster reads every one">
        <div className="p-4 sm:p-5">
          <h1 className="font-display text-[30px] leading-[1.05] font-extrabold tracking-[-0.02em] [font-stretch:85%]">
            Send me feedback
          </h1>
          <p className="text-ink-soft mt-2 mb-4 max-w-[56ch] text-sm">
            Typos, confusing bits, ideas, or just a hello about{" "}
            <strong className="text-ink">{SOURCE_LABELS[source]}</strong>. Leave
            your email if you'd like a reply; it's optional. It goes straight to
            my inbox, so only I'll see it.
          </p>

          <Form.Root onSubmit={handleSubmit} className="grid gap-3">
            <Form.Field name="name">
              <Form.Label className="field-label">Name (optional)</Form.Label>
              <Form.Control asChild>
                <input className="field-input" type="text" maxLength={100} />
              </Form.Control>
            </Form.Field>

            <Form.Field name="email">
              <Form.Label className="field-label">Email (optional)</Form.Label>
              <Form.Control asChild>
                <input
                  className="field-input"
                  type="email"
                  placeholder="you@hotmail.com"
                />
              </Form.Control>
              <Form.Message
                className="field-hint mt-1 block"
                match="typeMismatch"
              >
                That doesn't look like an email address
              </Form.Message>
            </Form.Field>

            <Form.Field name="message">
              <Form.Label className="field-label">Message</Form.Label>
              <Form.Control asChild>
                <textarea
                  className="field-input min-h-40 resize-y"
                  required
                  minLength={5}
                  maxLength={5000}
                />
              </Form.Control>
              <Form.Message
                className="field-hint mt-1 block"
                match="valueMissing"
              >
                Please write a message
              </Form.Message>
              <Form.Message className="field-hint mt-1 block" match="tooShort">
                A little longer, please
              </Form.Message>
            </Form.Field>

            {/* Honeypot: hidden from people, bots fill it in and get ignored. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <Form.Submit asChild>
              <button disabled={submitting} className="btn justify-center">
                {submitting ? "Sending..." : "Send feedback"}
              </button>
            </Form.Submit>

            <p role="status" className="min-h-5 text-center text-[13px]">
              {status}
            </p>
          </Form.Root>
        </div>
      </Panel>
    </div>
  );
}
