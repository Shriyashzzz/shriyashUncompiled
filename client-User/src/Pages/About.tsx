import { useEffect } from "react";
import { useLocation } from "react-router";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Panel } from "../components/Panel";
import SubNewsLetter from "../components/NewsLetter";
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

// where the highlighted Status row goes in the profile table
const STATUS_ROW_POSITION = 4;

// everything on this page is edited in the CMS (About page in the admin app)
export function About() {
  const { hash } = useLocation();
  const { about, error } = useAbout();

  // react router doesn't scroll to #hire on its own
  useEffect(() => {
    if (!hash || !about) return;
    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, about]);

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

  const profile: { label: string; value: React.ReactNode }[] = [
    ...about.profile,
  ];
  if (about.status) {
    profile.splice(STATUS_ROW_POSITION, 0, {
      label: "Status",
      value: (
        <mark className="bg-yellow text-navy px-1 font-bold">
          {about.status}
        </mark>
      ),
    });
  }

  return (
    <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
      <div className="flex min-w-0 flex-col gap-2.5">
        <Panel title="Member Profile: shriyash" aside="last seen: compiling">
          <div className="grid gap-4 p-3.5 sm:grid-cols-[150px_1fr]">
            <img
              src={AuthorIcon}
              alt="Shriyash Ghimire"
              className="border-panel-line size-[150px] border object-cover"
            />
            <table className="w-full border-collapse text-xs">
              <tbody>
                {profile.map((row, i) => (
                  <tr key={row.label + i}>
                    <th className="text-ink-soft w-[120px] py-1.5 pr-2 text-left align-top font-mono text-xs font-bold">
                      {row.label}
                    </th>
                    <td className="border-dot border-b border-dotted py-1.5">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Welcome to my homepage!">
          <div className="article-prose px-4 pt-5 pb-6 sm:px-8.5">
            <CmsMarkdown>{about.welcome}</CmsMarkdown>
          </div>
        </Panel>

        {about.requirements.length > 0 && (
          <Panel title="System Requirements" aside="to run this blog">
            <div className="p-2.5">
              <table className="w-full border-collapse text-xs">
                <tbody>
                  {about.requirements.map((r, i) => (
                    <tr key={r.label + i}>
                      <th className="border-rule w-[140px] border bg-[var(--inline-code)] px-2 py-1.5 text-left align-top font-mono font-bold">
                        {r.label}
                      </th>
                      <td className="border-rule border px-2 py-1.5">
                        {r.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="field-hint mt-2">
                The source is on{" "}
                <SiteLink href="https://github.com/Shriyashzzz/blog-shriyash">
                  GitHub
                </SiteLink>
                . Have a suggestion about how it's built? I'm{" "}
                <SiteLink href="/feedback">all ears</SiteLink>.
              </p>
            </div>
          </Panel>
        )}
      </div>

      <aside aria-label="Contact" className="flex flex-col gap-2.5">
        <Panel
          id="hire"
          title="Contact the Webmaster"
          className="scroll-mt-2.5"
        >
          <div className="p-2.5">
            <div className="mb-2 [&_p+p]:mt-2">
              <CmsMarkdown>{about.hireText}</CmsMarkdown>
            </div>
            {about.hireStamp && (
              <p className="my-3">
                <span className="stamp stamp-big">{about.hireStamp}</span>
              </p>
            )}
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

        {about.otherSites.length > 0 && (
          <Panel title="My other sites">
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

        <SubNewsLetter compact />
      </aside>
    </div>
  );
}
