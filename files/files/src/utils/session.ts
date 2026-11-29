import { AuthService } from "../classes/auth.service";
import type { ApiError } from "../interfaces/api-error";

function isUnauthorized(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as ApiError).status === 401
  );
}

export async function isLoggedIn(): Promise<boolean> {
  try {
    await new AuthService().checkToken();
    return true;
  } catch (error) {
    if (isUnauthorized(error)) return false;
    throw error;
  }
}

export function setupLogout(): void {
  document.getElementById("logout")?.addEventListener("click", event => {
    event.preventDefault();
    new AuthService().logout();
    location.assign("login.html");
  });
}
