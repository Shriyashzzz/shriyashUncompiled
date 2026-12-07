import type { CSSProperties, ReactNode } from "react";

// title bar colors. pastel bars get dark text, the rest white
const TONES = {
  blue: undefined,
  navy: { bg: "var(--navy)", ink: "#fff" },
  gold: { bg: "var(--gold)", ink: "var(--navy)" },
  lavender: { bg: "var(--lav)", ink: "var(--navy)" },
  coral: { bg: "var(--coral)", ink: "var(--navy)" },
  sky: { bg: "var(--sky)", ink: "var(--navy)" },
};

interface PanelProps {
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
  as?: "section" | "article" | "aside";
  tone?: keyof typeof TONES;
  tabIndex?: number;
}

// box with a title bar, used for every section on the site
export function Panel({
  title,
  aside,
  id,
  className = "",
  children,
  as = "section",
  tone = "blue",
  tabIndex,
}: PanelProps) {
  const Tag = as;
  const t = TONES[tone];
  const style = t
    ? ({ "--panel-tone": t.bg, "--panel-tone-ink": t.ink } as CSSProperties)
    : undefined;
  return (
    <Tag
      id={id}
      tabIndex={tabIndex}
      className={`panel ${className}`}
      style={style}
    >
      <h2 className="panel-bar">
        <span>{title}</span>
        {aside && <small>{aside}</small>}
      </h2>
      {children}
    </Tag>
  );
}
