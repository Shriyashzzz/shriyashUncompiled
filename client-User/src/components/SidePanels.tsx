import { Link } from "react-router";
import { Panel } from "./Panel";
import { todaysHoroscope } from "../utils/postUtils";
import { useAbout } from "../hooks/useAbout";

// the text comes from the About page settings in the CMS
export function HirePanel({ on }: { on: "home" | "post" }) {
  const { about } = useAbout();
  const blurb = on === "home" ? about?.homeHireBlurb : about?.postHireBlurb;
  return (
    <Panel
      tone="navy"
      title={
        <>
          Hire Shriyash{" "}
          <span className="stamp stamp-on-bar ml-1.5 align-[1px]">AUTHOR</span>
        </>
      }
    >
      <div className="p-2.5">
        <p className="mb-2">
          {blurb ?? "Open to internships and junior roles."}
        </p>
        <Link className="btn" to="/about#hire" viewTransition>
          Contact Shriyash »
        </Link>
      </div>
    </Panel>
  );
}

export function HoroscopePanel() {
  const { text, port } = todaysHoroscope();
  return (
    <Panel tone="gold" title="Your Build Horoscope">
      <div className="p-2.5">
        <p className="font-read mb-2 text-sm leading-snug italic">{text}</p>
        <p className="field-hint">Lucky port: {port}</p>
      </div>
    </Panel>
  );
}
