import { MapService } from "./classes/map-service";
import { ProductsService } from "./classes/products.service";
import { RatingsService } from "./classes/ratings.service";
import type { Product, TransactionRating } from "./interfaces/product";
import type { RatingInsert } from "./interfaces/rating";
import { formatDate, formatDistance, formatPrice } from "./utils/format";
import { isLoggedIn, setupLogout } from "./utils/session";
import { showError, wrapWithLink } from "./utils/ui";
import { createRatingCard } from "./utils/dom";

const STATUS_BADGES: Record<
  Product["status"],
  { label: string; className: string }
> = {
  1: { label: "On sale", className: "bg-success" },
  2: { label: "Reserved", className: "bg-warning" },
  3: { label: "Sold", className: "bg-danger" },
};

const productsService = new ProductsService();
const ratingsService = new RatingsService();

const mainPhoto = document.getElementById("mainPhoto") as HTMLImageElement;
const categoryBadge = document.getElementById("category") as HTMLSpanElement;
const statusBadge = document.getElementById("status") as HTMLSpanElement;
const titleElement = document.getElementById("title") as HTMLHeadingElement;
const priceElement = document.getElementById("price") as HTMLHeadingElement;
const descriptionElement = document.getElementById(
  "description"
) as HTMLParagraphElement;
const bookmarkButton = document.getElementById(
  "bookmarkBtn"
) as HTMLButtonElement;
const buyButton = document.getElementById("buyProduct") as HTMLButtonElement;
const deleteButton = document.getElementById(
  "deleteProduct"
) as HTMLButtonElement;
const datePublishedElement = document.getElementById(
  "datePublished"
) as HTMLSpanElement;
const numVisitsElement = document.getElementById(
  "numVisits"
) as HTMLSpanElement;
const distanceElement = document.getElementById("distance") as HTMLSpanElement;
const ownerPhoto = document.getElementById("ownerPhoto") as HTMLImageElement;
const ownerName = document.getElementById("ownerName") as HTMLDivElement;
const ownerEmail = document.getElementById("ownerEmail") as HTMLElement;
const transactionCard = document.getElementById(
  "transactionCard"
) as HTMLDivElement;
const ratingsRow = document.getElementById("ratingsRow") as HTMLDivElement;
const pendingRatingCard = document.getElementById(
  "pendingRatingCard"
) as HTMLDivElement;
const reviewButton = document.getElementById(
  "btnRateTransaction"
) as HTMLButtonElement;
const ratingFormContainer = document.getElementById(
  "ratingFormContainer"
) as HTMLDivElement;
const ratingForm = document.getElementById("ratingForm") as HTMLFormElement;
const ratingComment = document.getElementById(
  "ratingComment"
) as HTMLTextAreaElement;
const cancelRatingButton = document.getElementById(
  "btnCancelRating"
) as HTMLButtonElement;
const transactionDateElement = document.getElementById(
  "dateTransaction"
) as HTMLSpanElement;
const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;

let productId = 0;
let currentProduct: Product | undefined;
let mapService: MapService | undefined;

main().catch(showError);

async function main(): Promise<void> {
  if (!(await isLoggedIn())) {
    location.assign("login.html");
    return;
  }
  setupLogout();

  productId = Number(new URLSearchParams(location.search).get("id"));
  if (!productId) {
    location.assign("index.html");
    return;
  }

  bookmarkButton.addEventListener("click", handleBookmarkClick);
  buyButton.addEventListener("click", handleBuyClick);
  deleteButton.addEventListener("click", handleDeleteClick);
  reviewButton.addEventListener("click", () => toggleRatingForm(true));
  cancelRatingButton.addEventListener("click", () => toggleRatingForm(false));
  ratingForm.addEventListener("submit", handleRatingSubmit);

  await refreshProduct();
}

async function loadProduct(): Promise<void> {
  const product = await productsService.get(productId);
  currentProduct = product;
  showProduct(product);
  showCoolUserRatings(product);
}

async function refreshProduct(): Promise<void> {
  try {
    await loadProduct();
  } catch (error) {
    showError(error);
  }
}

function showProduct(product: Product): void {
  const { owner } = product;
  const badge = STATUS_BADGES[product.status];

  mainPhoto.src = product.mainPhoto;
  mainPhoto.alt = product.title;
  categoryBadge.textContent = product.category.name;
  statusBadge.textContent = badge.label;
  statusBadge.className = `badge ${badge.className}`;
  titleElement.textContent = product.title;
  priceElement.textContent = formatPrice(product.price);
  descriptionElement.textContent = product.description;
  datePublishedElement.textContent = formatDate(product.datePublished);
  numVisitsElement.textContent = String(product.numVisits);
  distanceElement.textContent = formatDistance(product.distance);

  ownerPhoto.src = owner.photo;
  ownerPhoto.alt = owner.name;
  ownerName.textContent = owner.name;
  ownerEmail.textContent = owner.email;
  const profileUrl = `profile.html?id=${owner.id}`;
  wrapWithLink(ownerPhoto, profileUrl);
  wrapWithLink(ownerName, profileUrl);

  bookmarkButton.classList.toggle("active", product.bookmarked);
  bookmarkButton.title = product.bookmarked
    ? "Remove from favorites"
    : "Save in favorites";
  const bookmarkLabel = product.bookmarked ? "Saved" : "Save";
  const icon = document.createElement("i");
  icon.className = "bi bi-bookmark-fill";
  bookmarkButton.replaceChildren(
    icon,
    document.createTextNode(` ${bookmarkLabel}`)
  );

  deleteButton.classList.toggle("d-none", !product.mine);
  buyButton.classList.toggle(
    "d-none",
    !(product.status === 1 && !product.mine)
  );

  if (!mapService) {
    const sellerLocation = { latitude: owner.lat, longitude: owner.lng };
    mapService = new MapService(sellerLocation, "map");
    mapService.createMarker(sellerLocation);
  }
}

function showCoolUserRatings(product: Product): void {
  const isSold = product.status === 3;
  transactionCard.classList.toggle("d-none", !isSold);
  if (!isSold) return;

  const rating: TransactionRating = product.rating ?? {};
  const buyer = product.soldTo;
  const cards: HTMLElement[] = [];

  if (
    buyer &&
    rating.buyerRating !== undefined &&
    rating.buyerRating !== null
  ) {
    cards.push(
      createRatingCard(
        {
          name: `Buyer: ${buyer.name}`,
          email: buyer.email,
          photo: buyer.photo,
          score: rating.buyerRating,
          comment: rating.buyerComment ?? "",
        },
        ratingTemplate
      )
    );
  }
  if (rating.sellerRating !== undefined && rating.sellerRating !== null) {
    cards.push(
      createRatingCard(
        {
          name: `Seller: ${product.owner.name}`,
          email: product.owner.email,
          photo: product.owner.photo,
          score: rating.sellerRating,
          comment: rating.sellerComment ?? "",
        },
        ratingTemplate
      )
    );
  }

  ratingsRow.querySelectorAll(".rating-card").forEach(card => card.remove());
  ratingsRow.prepend(...cards);

  transactionDateElement.textContent = rating.dateTransaction
    ? formatDate(rating.dateTransaction)
    : "-";

  const hasSellerRating =
    rating.sellerRating !== undefined && rating.sellerRating !== null;
  const hasBuyerRating =
    rating.buyerRating !== undefined && rating.buyerRating !== null;
  const pending =
    (product.mine && !hasSellerRating) ||
    (product.soldTo?.me === true && !hasBuyerRating);
  pendingRatingCard.classList.toggle("d-none", !pending);
  ratingFormContainer.classList.add("d-none");
}

function toggleRatingForm(show: boolean): void {
  ratingFormContainer.classList.toggle("d-none", !show);
  pendingRatingCard.classList.toggle("d-none", show);
}

async function handleBookmarkClick(): Promise<void> {
  if (!currentProduct) return;
  try {
    if (currentProduct.bookmarked) {
      await productsService.removeBookmark(productId);
    } else {
      await productsService.addBookmark(productId);
    }
    await loadProduct();
  } catch (error) {
    showError(error);
  }
}

async function handleBuyClick(): Promise<void> {
  if (!confirm("Do you want to buy this product?")) return;
  try {
    await productsService.buy(productId);
    await loadProduct();
  } catch (error) {
    showError(error);
  }
}

async function handleDeleteClick(): Promise<void> {
  if (!confirm("Are you sure you want to delete this product?")) return;
  try {
    await productsService.delete(productId);
    location.assign("index.html");
  } catch (error) {
    showError(error);
  }
}

async function handleRatingSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  if (!ratingForm.reportValidity()) return;

  const formData = new FormData(ratingForm);
  const rating: RatingInsert = {
    rating: Number(formData.get("ratingScore")),
    comment: ratingComment.value.trim(),
    product: productId,
  };

  try {
    await ratingsService.post(rating);
    await loadProduct();
  } catch (error) {
    showError(error);
  }
}
