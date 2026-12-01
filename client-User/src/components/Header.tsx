import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { RootState } from "../store/store";
import { switchTheme } from "../store/themeSlice";
import { DropDown } from "./DropDown";
import { SearchPost } from "./SearchComponents/SearchPost";
import { RssIcon } from "./RssIcon";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `px-2 whitespace-nowrap text-white no-underline hover:underline ${isActive ? "font-bold" : ""}`;

export function Header() {
  const theme = useSelector((state: RootState) => state.theme.value || "light");
  const auth = useSelector(
    (state: RootState) => state.auth.value.isAuthenticated,
  );
  const dispatch = useDispatch();

  return (
    <header>
      <div className="masthead bg-mast flex flex-col gap-2.5 px-4.5 py-3 text-white sm:min-h-20 sm:flex-row sm:items-center sm:justify-between sm:gap-4.5">
        <NavLink
          to="/"
          viewTransition
          className="block text-white no-underline"
        >
          <strong className="font-display block text-[30px] leading-none font-extrabold tracking-[-0.03em] [font-stretch:85%]">
            Shriyash Uncompiled<span className="text-yellow">!</span>
          </strong>
          <small className="mt-1.5 block text-xs text-white">
            A dev blog about backend, emulation hacks &amp; side projects · now
            with 0% downtime*
          </small>
        </NavLink>
        <SearchPost />
      </div>

      <nav
        aria-label="Main"
        className="channel-nav bg-bar flex flex-wrap items-center justify-between gap-2.5 border-t border-white/25 px-4.5 py-1.5 text-xs text-white"
      >
        <ul className="flex flex-wrap items-center gap-y-1 [&>li+li>a]:border-l [&>li+li>a]:border-white/65 [&>li:first-child>a]:pl-0">
          <li>
            <NavLink to="/" end viewTransition className={navLink}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" viewTransition className={navLink}>
              About
            </NavLink>
          </li>
          <li className="mx-1.5">
            <NavLink
              to="/about#hire"
              viewTransition
              className="bg-yellow text-navy !border-l-0 px-1.5 font-bold whitespace-nowrap no-underline hover:underline"
            >
              Hire me
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/feedback"
              viewTransition
              className={`${navLink({ isActive: false })} !border-l-0`}
            >
              Feedback
            </NavLink>
          </li>
          {!auth && (
            <li>
              <NavLink to="/login" viewTransition className={navLink}>
                Log in
              </NavLink>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-2">
          <a href="/api/rss.xml" className="rss-btn" title="Subscribe via RSS">
            <RssIcon />
            RSS
          </a>
          <button
            onClick={() => dispatch(switchTheme())}
            className="inline-flex items-center gap-1.5 border border-white/50 bg-transparent px-2 py-0.5 font-mono text-xs text-white hover:bg-white/10"
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
            {theme === "light" ? "After hours" : "Day mode"}
          </button>
          {auth && <DropDown />}
        </div>
      </nav>
    </header>
  );
}
