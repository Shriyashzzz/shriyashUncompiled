import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { RootState } from "../store/store";
import { switchTheme } from "../store/themeSlice";
import { DropDown } from "./DropDown";
import { SearchPost } from "./SearchComponents/SearchPost";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `px-2 sm:px-2.5 whitespace-nowrap no-underline hover:text-white hover:underline ${isActive ? "font-bold text-white" : "text-[#b9c8e6]"}`;

const ghostBtn =
  "inline-flex items-center gap-1.5 whitespace-nowrap border border-[#3a4870] bg-transparent px-2.5 py-0.5 font-mono text-xs text-[#b9c8e6] no-underline hover:border-[#6b7ba3] hover:text-white";

export function Header() {
  const theme = useSelector((state: RootState) => state.theme.value || "light");
  const auth = useSelector(
    (state: RootState) => state.auth.value.isAuthenticated,
  );
  const dispatch = useDispatch();

  return (
    <header>
      <div className="masthead bg-mast flex flex-col gap-3 px-4 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-7">
        <NavLink
          to="/"
          viewTransition
          className="block text-white no-underline hover:text-white"
        >
          <strong className="font-display block text-[30px] leading-none font-extrabold tracking-[-0.03em] [font-stretch:85%]">
            Shriyash Uncompiled<span className="text-yellow">!</span>
          </strong>
          <small className="mt-1.5 block text-xs text-balance text-[#b9c8e6]">
            A dev blog about backend, emulation hacks &amp; side projects
          </small>
        </NavLink>
        <SearchPost />
      </div>

      <nav
        aria-label="Main"
        className="channel-nav bg-nav flex flex-wrap items-center justify-between gap-2.5 px-4 py-1.5 text-[13px] sm:px-7"
      >
        <ul className="flex flex-wrap items-center gap-y-1 [&>li+li>a]:border-l [&>li+li>a]:border-white/20 [&>li:first-child>a]:pl-0">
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
          <li>
            <NavLink to="/feedback" viewTransition className={navLink}>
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
          {/* on phones these show just their icons so the nav stays one line */}
          <a href="/api/rss.xml" className={ghostBtn} title="Subscribe via RSS">
            <span aria-hidden="true" className="text-[#ff9a2e]">
              ◉
            </span>
            <span className="max-sm:sr-only">RSS</span>
          </a>
          <button
            onClick={() => dispatch(switchTheme())}
            className={`${ghostBtn} max-sm:py-1`}
            title={theme === "light" ? "After hours" : "Day mode"}
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
            <span className="max-sm:sr-only">
              {theme === "light" ? "After hours" : "Day mode"}
            </span>
          </button>
          {auth && <DropDown />}
        </div>
      </nav>
    </header>
  );
}
