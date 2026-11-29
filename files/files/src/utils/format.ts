const dateFormat = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const distanceFormat = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: false,
});

const priceFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

export function formatDistance(km: number): string {
  return distanceFormat.format(km);
}

export function formatPrice(price: number): string {
  return `${priceFormat.format(price)} €`;
}
