import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router";
import {
  ExternalLinkIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
} from "@radix-ui/react-icons";
import { RootState } from "../store/store";
import { switchTheme } from "../store/themeSlice";
import { BLOG_URL } from "../util/blog";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `px-2 whitespace-nowrap text-white no-underline hover:underline ${isActive ? "font-bold" : ""}`;

export function Header() {
  const auth = useSelector((state: RootState) => state.auth.value);
  const theme = useSelector((state: RootState) => state.theme.value);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // go to the login page first so an open editor can warn about unsaved changes.
  // the login page does the actual logout when it gets { logout: true }
  const logOutAdmin = () => {
    navigate("/login", { state: { logout: true }, viewTransition: true });
  };

  return (
    <header>
      <div className="masthead bg-mast flex flex-wrap items-center justify-between gap-3 px-4.5 py-3 text-white">
        <NavLink
          to="/"
          viewTransition
          className="block text-white no-underline"
        >
          <strong className="font-display block text-[26px] leading-none font-extrabold tracking-[-0.03em] [font-stretch:85%]">
            Shriyash Uncompiled<span className="text-yellow">!</span>
          </strong>
          <small className="mt-1 block text-xs text-white">
            Webmaster Control Panel · authorized personnel and rubber ducks only
          </small>
        </NavLink>
        {auth.isAuthenticated && (
          <div className="flex flex-wrap items-center gap-2">
            <NavLink
              to="/new/post"
              viewTransition
              className="btn-yellow inline-flex items-center gap-1.5 no-underline"
            >
              <PlusIcon aria-hidden="true" /> NEW POST
            </NavLink>
            <NavLink
              to="/new/newsletter"
              viewTransition
              className="inline-flex items-center gap-1.5 border border-white/60 px-2.5 py-[6px] font-mono text-xs font-bold text-white no-underline hover:bg-white/10"
            >
              <PlusIcon aria-hidden="true" /> New newsletter
            </NavLink>
          </div>
        )}
      </div>

      <nav
        aria-label="Main"
        className="channel-nav bg-bar flex flex-wrap items-center justify-between gap-2.5 border-t border-white/25 px-4.5 py-1.5 text-xs text-white"
      >
        <ul className="flex flex-wrap items-center gap-y-1 [&>li+li>a]:border-l [&>li+li>a]:border-white/65 [&>li:first-child>a]:pl-0">
          {auth.isAuthenticated ? (
            <>
              <li>
                <NavLink to="/" end viewTransition className={navLink}>
                  Posts
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/home/newsletters"
                  viewTransition
                  className={navLink}
                >
                  Newsletters
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" viewTransition className={navLink}>
                  About page
                </NavLink>
              </li>
              <li>
                <a
                  href={BLOG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${navLink({ isActive: false })} inline-flex items-center gap-1`}
                >
                  View the blog <ExternalLinkIcon aria-hidden="true" />
                </a>
              </li>
            </>
          ) : (
            <li>
              <span className="px-0">
                Members of the public, please use the front door.
              </span>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch(switchTheme())}
            className="inline-flex items-center gap-1.5 border border-white/50 bg-transparent px-2 py-0.5 font-mono text-xs text-white hover:bg-white/10"
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
            {theme === "light" ? "After hours" : "Day mode"}
          </button>
          {auth.isAuthenticated && (
            <button
              onClick={logOutAdmin}
              className="border border-white/50 bg-transparent px-2 py-0.5 font-mono text-xs text-white hover:bg-white/10"
            >
              Log out {auth.user?.username ? `(${auth.user.username})` : ""}
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
