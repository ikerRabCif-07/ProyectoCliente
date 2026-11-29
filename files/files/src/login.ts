import { AuthService } from "./classes/auth.service";
import { MyGeolocation } from "./classes/my-geolocation";
import type { Coordinates } from "./interfaces/coordinates";
import type { LoginData } from "./interfaces/user";
import { isLoggedIn } from "./utils/session";
import { describeError, showError } from "./utils/ui";

const authService = new AuthService();
const loginForm = document.getElementById("form-login") as HTMLFormElement;
const errorInfo = document.getElementById("errorInfo") as HTMLParagraphElement;

main().catch(showError);

async function main(): Promise<void> {
  try {
    if (await isLoggedIn()) {
      location.assign("index.html");
      return;
    }
  } catch (error) {
    errorInfo.textContent = describeError(error);
  }
  loginForm.addEventListener("submit", handleLoginSubmit);
}

async function getCoordinates(): Promise<Coordinates | undefined> {
  try {
    return await MyGeolocation.getLocation();
  } catch {
    return undefined;
  }
}

async function handleLoginSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  errorInfo.textContent = "";
  const formData = new FormData(loginForm);
  const coords = await getCoordinates();
  const loginData: LoginData = {
    email: formData.get("email")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    lat: coords?.latitude,
    lng: coords?.longitude,
  };

  try {
    await authService.login(loginData);
    location.assign("index.html");
  } catch (error) {
    errorInfo.textContent = describeError(error);
  }
}
