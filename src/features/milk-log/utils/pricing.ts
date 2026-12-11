export function calculateEntryAmount(quantity: number, ratePerLitre: number) {
  return Math.round((quantity * ratePerLitre + Number.EPSILON) * 100) / 100;
}
