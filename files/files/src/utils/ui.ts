import { SERVER } from "../constants";
import type { ApiError } from "../interfaces/api-error";

const MAX_IMAGE_BYTES = 70000;

function isNetworkError(error: unknown): error is TypeError {
  return error instanceof TypeError && /fetch|network/i.test(error.message);
}

export function describeError(error: unknown): string {
  if (isNetworkError(error)) {
    return `Cannot connect to the server (${SERVER}). Possible causes: sanvipop-services is not running, or the browser blocked the request (CORS).`;
  }
  if (error instanceof SyntaxError) {
    return "The server answered with something that is not JSON. Check the sanvipop-services console for errors.";
  }
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const { message, error: text, status, statusCode } = error as ApiError;
    const messages = Array.isArray(message)
      ? message
      : [message ?? text ?? "Unknown error"];
    const code = status ?? statusCode;
    return `${messages.join(". ")}${code === undefined ? "" : ` (HTTP ${code})`}`;
  }
  return String(error);
}

export function showError(error: unknown): void {
  console.error(error);
  alert(describeError(error));
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result as string));
    reader.addEventListener("error", () =>
      reject(new Error("The file could not be read"))
    );
    reader.readAsDataURL(file);
  });
}

export async function readImageDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File must be an image");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(
      `The image weighs ${Math.round(file.size / 1000)} KB. Choose an image smaller than ${MAX_IMAGE_BYTES / 1000} KB.`
    );
  }
  return await readFileAsDataUrl(file);
}

export async function previewImage(
  input: HTMLInputElement,
  preview: HTMLImageElement
): Promise<void> {
  const file = input.files?.[0];
  preview.src = "";
  preview.classList.add("d-none");
  if (!file) return;

  try {
    preview.src = await readImageDataUrl(file);
    preview.classList.remove("d-none");
    input.setCustomValidity("");
  } catch (error) {
    input.setCustomValidity(describeError(error));
    input.reportValidity();
  }
}

export function wrapWithLink(element: HTMLElement, href: string): void {
  let link = element.closest("a");
  if (!link) {
    link = document.createElement("a");
    element.replaceWith(link);
    link.append(element);
  }
  link.href = href;
}
