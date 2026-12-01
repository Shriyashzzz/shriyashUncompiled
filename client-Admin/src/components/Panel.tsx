import type { ReactNode } from "react";

interface PanelProps {
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}

// box with a blue title bar (same as the blog)
export function Panel({
  title,
  aside,
  id,
  className = "",
  children,
}: PanelProps) {
  return (
    <section id={id} className={`panel ${className}`}>
      <h2 className="panel-bar">
        <span>{title}</span>
        {aside && <small>{aside}</small>}
      </h2>
      {children}
    </section>
  );
}
