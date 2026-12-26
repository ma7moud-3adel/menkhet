"use client";

import { useSyncExternalStore } from "react";

export type StoredLine = { slug: string; quantity: number; note: string };

const KEY = "menkhet-cart";
export const MAX_QUANTITY = 20;
const EMPTY: StoredLine[] = [];
const listeners = new Set<() => void>();
let lines: StoredLine[] | null = null;

function isLine(value: unknown): value is StoredLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.slug === "string" &&
    typeof line.note === "string" &&
    Number.isInteger(line.quantity) &&
    (line.quantity as number) >= 1 &&
    (line.quantity as number) <= MAX_QUANTITY
  );
}

function load(): StoredLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isLine) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function read() {
  return (lines ??= load());
}

function write(next: StoredLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing can refuse storage. The cart still works until the page closes.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    lines = null;
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function addToCart(slug: string) {
  const current = read();
  const exists = current.some((l) => l.slug === slug);
  write(
    exists
      ? current.map((l) => (l.slug === slug ? { ...l, quantity: Math.min(l.quantity + 1, MAX_QUANTITY) } : l))
      : [...current, { slug, quantity: 1, note: "" }],
  );
}

export function updateLine(slug: string, change: Partial<Omit<StoredLine, "slug">>) {
  write(read().map((l) => (l.slug === slug ? { ...l, ...change } : l)));
}

export const removeFromCart = (slug: string) => write(read().filter((l) => l.slug !== slug));
export const clearCart = () => write([]);
