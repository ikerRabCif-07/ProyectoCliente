export interface RatingCardData {
  name: string;
  email: string;
  photo: string;
  score: number;
  comment: string;
  productTitle?: string;
}

export function createRatingCard(
  data: RatingCardData,
  template?: HTMLTemplateElement
): HTMLElement {
  const card = template
    ? (template.content.firstElementChild?.cloneNode(true) as HTMLElement)
    : buildRatingCard();

  const photo = card.querySelector<HTMLImageElement>(".rating-photo");
  if (photo) {
    photo.src = data.photo;
    photo.alt = data.name;
  }
  setText(card, ".rating-name", data.name);
  setText(card, ".rating-email", data.email);
  setText(card, ".rating-score", `${data.score}/5`);
  setText(card, ".rating-comment", `“${data.comment}”`);

  const stars = card.querySelector<HTMLElement>(".rating-stars");
  if (stars) {
    stars.replaceChildren();
    const fullStars = Math.max(0, Math.min(5, Math.round(data.score)));
    for (let index = 0; index < 5; index += 1) {
      const icon = document.createElement("i");
      icon.className = `bi bi-star${index < fullStars ? "-fill" : ""}`;
      stars.append(icon);
    }
  }

  if (data.productTitle) {
    const content = card.querySelector<HTMLElement>(".p-3");
    const product = document.createElement("small");
    product.className = "text-muted d-block mt-2";
    product.textContent = `Product: ${data.productTitle}`;
    content?.append(product);
  }
  return card;
}

function buildRatingCard(): HTMLElement {
  const card = document.createElement("div");
  card.className = "col-md-6 rating-card";

  const content = document.createElement("div");
  content.className = "p-3 border rounded h-100 bg-light-subtle";
  card.append(content);

  const header = document.createElement("div");
  header.className = "d-flex align-items-center mb-2";
  const photo = document.createElement("img");
  photo.className = "rounded-circle me-2 rating-photo";
  photo.width = 40;
  photo.height = 40;
  photo.alt = "";
  header.append(photo);

  const identity = document.createElement("div");
  const name = document.createElement("div");
  name.className = "fw-bold rating-name";
  const email = document.createElement("small");
  email.className = "text-muted rating-email";
  identity.append(name, email);
  header.append(identity);
  content.append(header);

  const scoreRow = document.createElement("div");
  scoreRow.className = "mb-2";
  const stars = document.createElement("span");
  stars.className = "text-warning rating-stars";
  const score = document.createElement("span");
  score.className = "badge bg-secondary ms-1 rating-score";
  scoreRow.append(stars, score);
  content.append(scoreRow);

  const comment = document.createElement("p");
  comment.className = "card-text fst-italic mb-0 rating-comment";
  content.append(comment);
  return card;
}

function setText(parent: ParentNode, selector: string, value: string): void {
  const element = parent.querySelector<HTMLElement>(selector);
  if (element) element.textContent = value;
}
