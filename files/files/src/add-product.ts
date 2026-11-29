import { CategoriesService } from "./classes/categories.service";
import { ProductsService } from "./classes/products.service";
import type { ProductInsert } from "./interfaces/product";
import { isLoggedIn, setupLogout } from "./utils/session";
import { previewImage, showError } from "./utils/ui";

const categoriesService = new CategoriesService();
const productsService = new ProductsService();
const productForm = document.getElementById("newProduct") as HTMLFormElement;
const categorySelect = document.getElementById("category") as HTMLSelectElement;
const imageInput = document.getElementById("image") as HTMLInputElement;
const imgPreview = document.getElementById("imgPreview") as HTMLImageElement;

main().catch(showError);

async function main(): Promise<void> {
  if (!(await isLoggedIn())) {
    location.assign("login.html");
    return;
  }
  setupLogout();
  imageInput.addEventListener("change", () =>
    previewImage(imageInput, imgPreview)
  );
  productForm.addEventListener("submit", handleProductSubmit);
  await loadCategories();
}

async function loadCategories(): Promise<void> {
  const categories = await categoriesService.getAll();
  const options = categories.map(category => {
    const option = document.createElement("option");
    option.value = String(category.id);
    option.textContent = category.name;
    return option;
  });
  categorySelect.append(...options);
}

async function handleProductSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  if (!productForm.reportValidity()) return;

  const formData = new FormData(productForm);
  const product: ProductInsert = {
    title: formData.get("title")?.toString().trim() ?? "",
    description: formData.get("description")?.toString().trim() ?? "",
    price: Number(formData.get("price")),
    category: Number(categorySelect.value),
    mainPhoto: imgPreview.src,
  };

  try {
    await productsService.post(product);
    location.assign("index.html");
  } catch (error) {
    showError(error);
  }
}
