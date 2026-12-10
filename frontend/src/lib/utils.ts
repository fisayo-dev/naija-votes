import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const exact = new Intl.NumberFormat("en-NG");
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 999 → "999", 1_250 → "1.3K", 10_400 → "10K", 2_300_000 → "2.3M". */
export function formatCount(n: number) {
  return n < 1000 ? String(n) : compact.format(n);
}

/** Full number for tooltips and screen readers: 1250 → "1,250". */
export function formatExact(n: number) {
  return exact.format(n);
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
