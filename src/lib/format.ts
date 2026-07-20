export function money(value: number, currency: string, compact = false): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
      notation: compact ? "compact" : "standard",
    }).format(value);
  } catch {
    // Unknown currency code from the model — fall back to plain number
    return `${new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 0,
      notation: compact ? "compact" : "standard",
    }).format(value)} ${currency}`;
  }
}
