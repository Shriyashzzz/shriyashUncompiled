// guest identity (no account): name, email and an optional website,
// remembered in this browser so readers only type them once

export interface Guest {
  name: string;
  email: string;
  website: string;
}

const GUEST_KEY = "uncompiled_guest";
const LOVED_KEY = "uncompiled_guest_loves";
const ID_KEY = "uncompiled_guest_id";

// random id for this browser, so loves need no name or email
export function guestKey(): string {
  let id = localStorage.getItem(ID_KEY);
  if (!id || !/^[A-Za-z0-9-]{16,64}$/.test(id)) {
    id = crypto.randomUUID();
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

export function loadGuest(): Guest {
  try {
    const v = JSON.parse(localStorage.getItem(GUEST_KEY) ?? "null");
    return {
      name: typeof v?.name === "string" ? v.name : "",
      email: typeof v?.email === "string" ? v.email : "",
      website: typeof v?.website === "string" ? v.website : "",
    };
  } catch {
    return { name: "", email: "", website: "" };
  }
}

export function saveGuest(guest: Guest) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(guest));
}

export const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

// which posts this browser has loved as a guest
function lovedSet(): Set<number> {
  try {
    const v = JSON.parse(localStorage.getItem(LOVED_KEY) ?? "[]");
    return new Set(
      Array.isArray(v) ? v.filter((n) => typeof n === "number") : [],
    );
  } catch {
    return new Set();
  }
}

export const guestLoved = (postId: number) => lovedSet().has(postId);

export function setGuestLoved(postId: number, loved: boolean) {
  const set = lovedSet();
  if (loved) set.add(postId);
  else set.delete(postId);
  localStorage.setItem(LOVED_KEY, JSON.stringify([...set]));
}
