const GUEST_ID_KEY = "treast_guest_user_id";
const PROFILE_NAME_KEY = "treast_profile_name";

export function getGuestIdFromLocalStorage() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(GUEST_ID_KEY);
}

export function setGuestIdToLocalStorage(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(GUEST_ID_KEY, id);
}

export function readProfileName() {
  if (typeof window === "undefined") return "Guest";
  return localStorage.getItem(PROFILE_NAME_KEY) ?? "Guest";
}

export function writeProfileName(name: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROFILE_NAME_KEY, name);
}
