import { useSyncExternalStore } from "react";

const localFormats = {
  formatDate: new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format,
  formatDateTime: new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format,
  formatNumber: new Intl.NumberFormat().format,
};

// The server and the first hydration render must produce identical text.
const initialFormats = {
  formatDate: (date: Date) => date.toISOString().slice(0, 10),
  formatDateTime: (date: Date) => date.toISOString(),
  formatNumber: (value: number) => String(value),
};

const subscribe = () => () => {};

export function useFormatters() {
  return useSyncExternalStore(subscribe, () => localFormats, () => initialFormats);
}
