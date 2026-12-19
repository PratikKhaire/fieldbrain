import { format, parseISO } from "date-fns";
import type { Severity } from "@/types";

const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const formatEur = (n: number) => eur.format(n);
export const formatNumber = (n: number) => new Intl.NumberFormat("en-IE").format(n);
export const formatDate = (iso: string) => format(parseISO(iso), "d MMM yyyy");
export const formatShortDate = (iso: string) => format(parseISO(iso), "d MMM");
export const formatMonth = (month: string) => format(parseISO(`${month}-01`), "MMM");
export const formatMonthLong = (month: string) => format(parseISO(`${month}-01`), "MMMM");
export const formatPct = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}%`;
export const formatSigned = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${Math.abs(n)}`;
export const SEVERITY_LABEL: Record<Severity, string> = { low: "Low", medium: "Medium", high: "High", critical: "Critical" };
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const serviceTypeLabel = (t: string) => capitalize(t.replace("_", " "));
