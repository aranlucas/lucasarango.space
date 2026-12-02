"use client";

import { useSyncExternalStore } from "react";

import {
  parseReceipt,
  RECEIPT_STORAGE_KEY,
  ringUp,
  serializeReceipt,
  type ReceiptLine,
} from "@/lib/reading-receipt";

// `storage` only fires in other tabs, so writes in this one announce themselves.
const CHANGED = "reading-receipt-change";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED, notify);

  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED, notify);
  };
}

// Storage throws where it is blocked; the receipt then stays empty.
function stored() {
  try {
    return localStorage.getItem(RECEIPT_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function store(lines: ReceiptLine[]) {
  try {
    if (lines.length === 0) {
      localStorage.removeItem(RECEIPT_STORAGE_KEY);
    } else {
      localStorage.setItem(RECEIPT_STORAGE_KEY, serializeReceipt(lines));
    }
  } catch {
    return;
  }

  window.dispatchEvent(new Event(CHANGED));
}

const notRead = () => null;

/** The visitor's receipt, or null until the browser's copy has been read. */
export function useReadingReceipt(): ReceiptLine[] | null {
  const receipt = useSyncExternalStore(subscribe, stored, notRead);

  return receipt === null ? null : parseReceipt(receipt);
}

export function addToReceipt(slug: string) {
  store(ringUp(parseReceipt(stored()), slug, new Date().toISOString()));
}

export function clearReceipt() {
  store([]);
}
