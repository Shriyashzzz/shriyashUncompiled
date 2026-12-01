import { DropdownMenu } from "radix-ui";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { isNotAuth } from "../store/authSlice";
import { RootState } from "../store/store";
import { initialExtract } from "../utils/initialExtractor";
import AuthorIcon from "../assets/icons/authorIcon.jpg";

const itemClass =
  "flex cursor-pointer items-center px-2.5 py-1.5 text-xs outline-none select-none data-highlighted:bg-mast data-highlighted:text-white";

export const DropDown = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state: RootState) => state.auth.value);
  const user = auth.user;

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        credentials: "include",
        method: "DELETE",
      });
      if (response.ok) {
        dispatch(isNotAuth());
        return;
      }
      const data = await response.json().catch(() => null);
      navigate("/errorpage", {
        state: {
          title: "Couldn't log you out.",
          message: data?.message ?? "Logout failed",
        },
      });
    } catch {
      navigate("/errorpage", {
        state: {
          title: "Couldn't log you out.",
          message: "Something went wrong",
        },
      });
    }
  };

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label="Account menu"
          className="inline-flex items-center gap-1.5 border border-white/50 bg-transparent py-0.5 pr-2 pl-0.5 font-mono text-xs text-white hover:bg-white/10"
        >
          {user?.role === "Admin" ? (
            <img src={AuthorIcon} alt="" className="size-5 object-cover" />
          ) : (
            <span className="bg-yellow text-navy grid size-5 place-items-center text-[11px] font-extrabold">
              {user ? initialExtract(user.username).slice(0, 2) : "Hi"}
            </span>
          )}
          {user?.username ?? "Account"} ▾
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content
        align="end"
        sideOffset={5}
        className="border-panel-line bg-panel text-ink z-50 min-w-44 border shadow-[0_6px_16px_rgb(0_0_0/0.18)]"
      >
        <DropdownMenu.Label className="bg-bar px-2.5 py-1 font-mono text-xs font-bold text-white">
          Signed in
        </DropdownMenu.Label>
        <DropdownMenu.Item
          onSelect={() => navigate("/feedback", { viewTransition: true })}
          className={itemClass}
        >
          Send feedback
        </DropdownMenu.Item>
        <DropdownMenu.Separator className="bg-rule h-px" />
        <DropdownMenu.Item onSelect={handleLogout} className={itemClass}>
          Log out
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};
