import type { ReactNode } from "react";
import { Link } from "react-router";

// links typed in the CMS: paths on the blog ("/feedback") use the router,
// everything else opens in a new tab
export function SiteLink({
  href = "",
  className,
  children,
}: {
  href?: string;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("/")) {
    return (
      <Link to={href} viewTransition className={className}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
