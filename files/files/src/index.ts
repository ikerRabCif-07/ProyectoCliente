import { ProductsService } from "./classes/products.service";
import type { Product } from "./interfaces/product";
import type { ProductsFilter } from "./interfaces/products-filter";
import { formatDate, formatDistance, formatPrice } from "./utils/format";
import { isLoggedIn, setupLogout } from "./utils/session";
import { showError } from "./utils/ui";

const STATUS_LABELS: Record<string, string> = {
  selling: "products on sale",
  sold: "sold products",
  bought: "purchased products",
  bookmarks: "favorites",
};

const productsService = new ProductsService();
const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const searchInput = document.getElementById("search") as HTMLInputElement;
const orderSelect = document.getElementById("order") as HTMLSelectElement;
const filterInfo = document.getElementById("filterInfo") as HTMLDivElement;
const productsContainer = document.getElementById(
  "productsContainer"
) as HTMLDivElement;
const loadMoreButton = document.getElementById("loadMore") as HTMLButtonElement;
const productTemplate = document.getElementById(
  "productTemplate"
) as HTMLTemplateElement;

let currentFilter: ProductsFilter = { page: 1, search: "", sort: "distance" };

main().catch(showError);

async function main(): Promise<void> {
  if (!(await isLoggedIn())) {
    location.assign("login.html");
    return;
  }
  setupLogout();
  readUrlFilters();
  searchForm.addEventListener("submit", handleSearchSubmit);
  loadMoreButton.addEventListener("click", handleLoadMore);
  productsContainer.addEventListener("click", handleCardClick);
  await refreshProducts();
}

function readUrlFilters(): void {
  const params = new URLSearchParams(location.search);
  const status = params.get("status");
  const user = params.get("user");
  if (status) {
    currentFilter.status = status;
    if (user !== null) currentFilter.user = user;
  }
}

async function loadProducts(): Promise<void> {
  const resp = await productsService.getAll(currentFilter);
  if (currentFilter.page === 1) productsContainer.replaceChildren();
  const cards = resp.products.map(createProductCard);
  productsContainer.append(...cards);
  loadMoreButton.classList.toggle(
    "d-none",
    currentFilter.page >= resp.total_pages
  );
  filterInfo.textContent = describeFilter();
}

async function refreshProducts(): Promise<void> {
  try {
    await loadProducts();
  } catch (error) {
    showError(error);
  }
}

async function handleSearchSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  currentFilter = {
    ...currentFilter,
    page: 1,
    search: searchInput.value.trim(),
    sort: orderSelect.value,
  };
  await refreshProducts();
}

async function handleLoadMore(): Promise<void> {
  const previousPage = currentFilter.page;
  currentFilter = { ...currentFilter, page: currentFilter.page + 1 };
  try {
    await loadProducts();
  } catch (error) {
    currentFilter = { ...currentFilter, page: previousPage };
    showError(error);
  }
}

async function handleCardClick(event: MouseEvent): Promise<void> {
  const target = event.target as HTMLElement;
  const deleteButton = target.closest<HTMLButtonElement>(".delete");
  const card = deleteButton?.closest<HTMLDivElement>(".col");
  if (!deleteButton || !card?.dataset.id) return;
  if (!confirm("Do you want to delete this product?")) return;

  try {
    await productsService.delete(Number(card.dataset.id));
    card.remove();
  } catch (error) {
    showError(error);
  }
}

function describeFilter(): string {
  const { search, sort, status } = currentFilter;
  const parts: string[] = [];
  if (status) parts.push(`Showing ${STATUS_LABELS[status] ?? status}`);
  if (search) parts.push(`Filtered by "${search}"`);
  if (!status && !search) parts.push("Showing all products");
  return `${parts.join(". ")}. Sorted by ${sort}.`;
}

function createProductCard(product: Product): HTMLElement {
  const { owner } = product;
  const detailUrl = `product-detail.html?id=${product.id}`;
  const profileUrl = `profile.html?id=${owner.id}`;
  const fragment = productTemplate.content.cloneNode(true) as DocumentFragment;
  const card = fragment.querySelector<HTMLElement>(".col") as HTMLElement;
  card.dataset.id = String(product.id);

  fragment
    .querySelectorAll<HTMLAnchorElement>(".product-img-link, .card-title")
    .forEach(link => (link.href = detailUrl));
  fragment
    .querySelectorAll<HTMLAnchorElement>(".avatar-link, .name")
    .forEach(link => (link.href = profileUrl));

  const image = fragment.querySelector<HTMLImageElement>(
    ".product-img-link img"
  );
  if (image) {
    image.src = product.mainPhoto;
    image.alt = product.title;
  }
  setCardText(fragment, ".badge", product.category.name);
  setCardText(fragment, ".fs-5", formatPrice(product.price));
  setCardText(fragment, ".card-title", product.title);
  setCardText(fragment, ".card-text", product.description);
  const ownerImage =
    fragment.querySelector<HTMLImageElement>(".avatar-link img");
  if (ownerImage) {
    ownerImage.src = owner.photo;
    ownerImage.alt = owner.name;
  }
  setCardText(fragment, ".name", owner.name);
  const sellerName = fragment.querySelector<HTMLAnchorElement>(".name");
  const publishedDate =
    sellerName?.parentElement?.nextElementSibling?.querySelector("small");
  if (publishedDate)
    publishedDate.textContent = formatDate(product.datePublished);
  setCardText(fragment, ".views", String(product.numVisits));
  setCardText(fragment, ".distance", `${formatDistance(product.distance)} km`);
  const deleteButton = fragment.querySelector<HTMLButtonElement>(".delete");
  deleteButton?.classList.toggle("d-none", !product.mine);
  return card;
}

function setCardText(
  parent: ParentNode,
  selector: string,
  value: string
): void {
  const element = parent.querySelector<HTMLElement>(selector);
  if (element) element.textContent = value;
}
