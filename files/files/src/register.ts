import { AuthService } from "./classes/auth.service";
import { MyGeolocation } from "./classes/my-geolocation";
import type { Coordinates } from "./interfaces/coordinates";
import type { RegisterData } from "./interfaces/user";
import { isLoggedIn } from "./utils/session";
import { previewImage, showError } from "./utils/ui";

const authService = new AuthService();
const registerForm = document.getElementById(
  "form-register"
) as HTMLFormElement;
const nameInput = document.getElementById("name") as HTMLInputElement;
const emailInput = document.getElementById("email") as HTMLInputElement;
const emailRepeatInput = document.getElementById("email2") as HTMLInputElement;
const passwordInput = document.getElementById("password") as HTMLInputElement;
const latInput = document.getElementById("lat") as HTMLInputElement;
const lngInput = document.getElementById("lng") as HTMLInputElement;
const photoInput = document.getElementById("photo") as HTMLInputElement;
const imgPreview = document.getElementById("imgPreview") as HTMLImageElement;

let coords: Coordinates | undefined;

main().catch(showError);

async function main(): Promise<void> {
  try {
    if (await isLoggedIn()) {
      location.assign("index.html");
      return;
    }
  } catch (error) {
    showError(error);
  }
  emailInput.addEventListener("input", checkEmailsMatch);
  emailRepeatInput.addEventListener("input", checkEmailsMatch);
  photoInput.addEventListener("change", () =>
    previewImage(photoInput, imgPreview)
  );
  registerForm.addEventListener("submit", handleRegisterSubmit);
  await loadCoordinates();
}

function checkEmailsMatch(): void {
  const matches = emailInput.value === emailRepeatInput.value;
  emailRepeatInput.setCustomValidity(matches ? "" : "Emails must match");
}

async function loadCoordinates(): Promise<void> {
  try {
    coords = await MyGeolocation.getLocation();
    latInput.value = String(coords.latitude);
    lngInput.value = String(coords.longitude);
  } catch (error) {
    showError(error);
  }
}

async function handleRegisterSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  nameInput.setCustomValidity(
    nameInput.value.trim().length < 3
      ? "Name must contain at least 3 characters."
      : ""
  );
  if (!registerForm.reportValidity()) return;
  if (!coords) {
    showError(new Error("Your location is required to create an account."));
    return;
  }

  const userInfo: RegisterData = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    password: passwordInput.value,
    lat: coords.latitude,
    lng: coords.longitude,
    photo: imgPreview.src,
  };

  try {
    await authService.register(userInfo);
    location.assign("login.html");
  } catch (error) {
    showError(error);
  }
}
