import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Panel } from "../components/Panel";
import { MySpinner } from "../components/MySpinner";
import { SiteLink } from "../components/SiteLink";
import { useAbout } from "../hooks/useAbout";
import AuthorIcon from "../assets/icons/authorIcon.jpg";

// markdown typed in the CMS. links go through SiteLink so /paths use the router
function CmsMarkdown({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children }) => <SiteLink href={href}>{children}</SiteLink>,
      }}
    >
      {children}
    </Markdown>
  );
}

// label / value rows (profile, how the site is built)
function Facts({
  rows,
  labelWidth = "120px",
}: {
  rows: { label: string; value: ReactNode }[];
  labelWidth?: string;
}) {
  return (
    <dl
      className="grid"
      style={{ gridTemplateColumns: `${labelWidth} minmax(0,1fr)` }}
    >
      {rows.map((row, i) => (
        <div key={row.label + i} className="contents">
          <dt className="border-dot text-ink-faint border-b border-dotted py-[7px] pr-2 font-mono text-xs font-bold">
            {row.label}
          </dt>
          <dd className="border-dot border-b border-dotted py-1.5">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// everything on this page is edited in the CMS (About page in the admin app)
export function About() {
  const { hash, key } = useLocation();
  const { about, error } = useAbout();
  const [spotlight, setSpotlight] = useState(false);

  // react router doesn't scroll to #hire on its own. on desktop the panel is
  // already in view, so it also lights up briefly to show where the link went
  useEffect(() => {
    if (!hash || !about) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (hash !== "#hire") return;
    target.focus({ preventScroll: true });
    setSpotlight(true);
    const id = window.setTimeout(() => setSpotlight(false), 2400);
    return () => window.clearTimeout(id);
  }, [hash, key, about]);

  if (error) {
    return (
      <Panel title="About">
        <p className="p-4 text-sm">
          Couldn't load this page right now. Try refreshing in a minute.
        </p>
      </Panel>
    );
  }
  if (!about) return <MySpinner />;

  return (
    <div className="grid gap-9 px-1 py-3 sm:px-4.5 sm:py-5.5 md:grid-cols-[minmax(0,1fr)_250px]">
      <div className="flex min-w-0 flex-col gap-11">
        <section className="grid items-start gap-7 sm:grid-cols-[170px_1fr]">
          <img
            src={AuthorIcon}
            alt="Shriyash Ghimire"
            className="me-photo size-[170px]"
          />
          <div className="text-sm">
            <h1 className="hero-h1 !text-[clamp(34px,5vw,48px)] !leading-none">
              About me
            </h1>
            <div className="mt-4">
              <Facts rows={about.profile} />
            </div>
          </div>
        </section>

        <section className="article-prose">
          <CmsMarkdown>{about.welcome}</CmsMarkdown>
        </section>
      </div>

      <aside aria-label="Contact" className="flex flex-col gap-2.5">
        <Panel
          id="hire"
          tone="navy"
          tabIndex={-1}
          className={`scroll-mt-2.5 outline-none ${spotlight ? "spotlight" : ""}`}
          title={
            <>
              {about.status || "Open to work"}
              {about.hireStamp && (
                <span className="stamp stamp-on-bar ml-1.5 align-[1px]">
                  {about.hireStamp}
                </span>
              )}
            </>
          }
        >
          <div className="p-2.5">
            <div className="mb-2 [&_p+p]:mt-2">
              <CmsMarkdown>{about.hireText}</CmsMarkdown>
            </div>
            <div className="grid gap-1.5">
              {about.hireLinks.map((l, i) => (
                <SiteLink
                  key={l.url + i}
                  href={l.url}
                  className={i === 0 ? "btn" : "btn btn-ghost"}
                >
                  {l.label}
                </SiteLink>
              ))}
            </div>
          </div>
        </Panel>

        <Panel tone="coral" title="Say hi">
          <div className="p-2.5">
            <p className="mb-2">
              Questions about a post, or just want to talk manga? I answer
              everything myself.
            </p>
            <Link className="btn" to="/feedback" viewTransition>
              Leave feedback »
            </Link>
          </div>
        </Panel>

        {about.otherSites.length > 0 && (
          <Panel tone="sky" title="My other sites">
            <ol className="dotted-list">
              {about.otherSites.map((l, i) => (
                <li key={l.url + i}>
                  <SiteLink href={l.url} className="text-xs">
                    {l.label}
                  </SiteLink>
                  <em className="meta not-italic">{l.note}</em>
                </li>
              ))}
            </ol>
          </Panel>
        )}

        {about.requirements.length > 0 && (
          <Panel tone="gold" title="How this site is built">
            <div className="p-2.5 text-xs">
              <Facts rows={about.requirements} labelWidth="96px" />
              <p className="field-hint mt-2">
                The source is on{" "}
                <SiteLink href="https://github.com/Shriyashzzz/blog-shriyash">
                  GitHub
                </SiteLink>
                .
              </p>
            </div>
          </Panel>
        )}
      </aside>
    </div>
  );
}
