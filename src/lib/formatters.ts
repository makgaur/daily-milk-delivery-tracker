export function isoDate(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function money(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

export function litresLabel(amount: number): string {
  return `${amount.toFixed(2).replace(/\.?0+$/, "")} L`;
}

export function formatDay(
  date: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", options);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
