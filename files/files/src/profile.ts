import { UserService } from "./classes/user.service";
import type { User } from "./interfaces/user";
import { isLoggedIn, setupLogout } from "./utils/session";
import { readImageDataUrl, showError } from "./utils/ui";

const userService = new UserService();

const profilePhoto = document.getElementById("photo") as HTMLImageElement;
const photoInput = document.getElementById("photoInput") as HTMLInputElement;
const nameHeading = document.getElementById("name") as HTMLHeadingElement;
const emailHeading = document.getElementById("email") as HTMLHeadingElement;
const editProfileButton = document.getElementById(
  "editProfile"
) as HTMLButtonElement;
const editPasswordButton = document.getElementById(
  "editPassword"
) as HTMLButtonElement;
const profileEditContainer = document.getElementById(
  "profileForm"
) as HTMLDivElement;
const passwordEditContainer = document.getElementById(
  "passwordForm"
) as HTMLDivElement;
const profileEditForm = profileEditContainer.querySelector(
  "form"
) as HTMLFormElement;
const passwordEditForm = passwordEditContainer.querySelector(
  "form"
) as HTMLFormElement;
const nameInput = profileEditForm.querySelector<HTMLInputElement>(
  'input[name="name"]'
) as HTMLInputElement;
const emailInput = profileEditForm.querySelector<HTMLInputElement>(
  'input[name="email"]'
) as HTMLInputElement;
const passwordInput = document.getElementById("password") as HTMLInputElement;
const passwordRepeatInput = document.getElementById(
  "password2"
) as HTMLInputElement;
const cancelEditProfileButton = document.getElementById(
  "cancelEditProfile"
) as HTMLButtonElement;
const cancelEditPasswordButton = document.getElementById(
  "cancelEditPassword"
) as HTMLButtonElement;
const linkSelling = document.getElementById("linkSelling") as HTMLAnchorElement;
const linkSold = document.getElementById("linkSold") as HTMLAnchorElement;
const linkBought = document.getElementById("linkBought") as HTMLAnchorElement;
const linkFavorites = document.getElementById(
  "linkFavorites"
) as HTMLAnchorElement;

let currentUser: User | undefined;

main().catch(showError);

async function main(): Promise<void> {
  if (!(await isLoggedIn())) {
    location.assign("login.html");
    return;
  }
  setupLogout();
  setupEventsProfile();

  const id = new URLSearchParams(location.search).get("id");
  try {
    await loadUserProfile(id ? Number(id) : undefined);
  } catch (error) {
    showError(error);
  }
}

function setupEventsProfile(): void {
  editProfileButton.addEventListener("click", () => toggleEditProfile(true));
  cancelEditProfileButton.addEventListener("click", () =>
    toggleEditProfile(false)
  );
  editPasswordButton.addEventListener("click", () =>
    togglePasswordProfile(true)
  );
  cancelEditPasswordButton.addEventListener("click", () =>
    togglePasswordProfile(false)
  );
  profileEditForm.addEventListener("submit", handleEditSubmitProfile);
  passwordEditForm.addEventListener("submit", handlePasswordSubmitProfile);
  photoInput.addEventListener("change", updatePhotoProfile);
}

async function loadUserProfile(id?: number): Promise<void> {
  const user = await userService.getProfile(id);
  renderUserProfile(user);
}

function renderUserProfile(user: User): void {
  currentUser = user;
  nameHeading.textContent = user.name;
  const emailLabel = emailHeading.querySelector("small");
  if (emailLabel) emailLabel.textContent = user.email;
  else emailHeading.textContent = user.email;
  profilePhoto.src = user.photo;
  profilePhoto.alt = user.name;
  populateFormProfile(user);
  setProductLinksProfile(user);
  hideOwnerControlsProfile(user.me);
}

function populateFormProfile(user: User): void {
  nameInput.value = user.name;
  emailInput.value = user.email;
}

function setProductLinksProfile(user: User): void {
  linkSelling.href = `index.html?user=${user.id}&status=selling`;
  linkSold.href = `index.html?user=${user.id}&status=sold`;
  linkBought.href = `index.html?user=${user.id}&status=bought`;
  linkFavorites.href = "index.html?status=bookmarks";
}

function hideOwnerControlsProfile(isMe: boolean): void {
  editProfileButton.classList.toggle("d-none", !isMe);
  editPasswordButton.classList.toggle("d-none", !isMe);
  linkFavorites.classList.toggle("d-none", !isMe);
  photoInput.closest("label")?.classList.toggle("d-none", !isMe);
}

function toggleEditProfile(show: boolean): void {
  if (show && currentUser) populateFormProfile(currentUser);
  editProfileButton.classList.toggle("d-none", show);
  profileEditContainer.classList.toggle("d-none", !show);
}

function togglePasswordProfile(show: boolean): void {
  editPasswordButton.classList.toggle("d-none", show);
  passwordEditContainer.classList.toggle("d-none", !show);
  if (!show) passwordEditForm.reset();
}

async function handleEditSubmitProfile(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  const user = currentUser;
  if (!user) return;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  try {
    await userService.saveProfile(name, email);
    renderUserProfile({ ...user, name, email });
    toggleEditProfile(false);
    alert("Profile updated successfully");
  } catch (error) {
    showError(error);
  }
}

async function handlePasswordSubmitProfile(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  if (passwordInput.value !== passwordRepeatInput.value) {
    alert("Passwords must match");
    return;
  }

  try {
    await userService.savePassword(passwordInput.value);
    togglePasswordProfile(false);
    alert("Password updated successfully");
  } catch (error) {
    showError(error);
  }
}

async function updatePhotoProfile(): Promise<void> {
  const file = photoInput.files?.[0];
  if (!file) return;

  try {
    const dataUrl = await readImageDataUrl(file);
    profilePhoto.src = await userService.savePhoto(dataUrl);
    alert("Photo updated successfully");
  } catch (error) {
    showError(error);
  }
}
