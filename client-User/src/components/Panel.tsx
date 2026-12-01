import type { ReactNode } from "react";

interface PanelProps {
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
  as?: "section" | "article" | "aside";
}

// box with a blue title bar, used for every section on the site
export function Panel({
  title,
  aside,
  id,
  className = "",
  children,
  as = "section",
}: PanelProps) {
  const Tag = as;
  return (
    <Tag id={id} className={`panel ${className}`}>
      <h2 className="panel-bar">
        <span>{title}</span>
        {aside && <small>{aside}</small>}
      </h2>
      {children}
    </Tag>
  );
}
