"use client";

import { type ProductFamilyId } from "@/data/product-families";

export interface QueuedEnquiryItem {
  id: string;
  productId: ProductFamilyId;
  productLabel: string;
  diameter?: string;
  note?: string;
}

const STORAGE_KEY = "unipro-assist-enquiry-queue";
export const ENQUIRY_SYNC_EVENT = "unipro-enquiry-sync";

function readStorage(): QueuedEnquiryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage(items: QueuedEnquiryItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(ENQUIRY_SYNC_EVENT));
  } catch {
    // Ignore storage quota / private mode failures cleanly
  }
}

export function getQueuedEnquiryItems(): QueuedEnquiryItem[] {
  return readStorage();
}

export function addQueuedEnquiryItem(
  item: Omit<QueuedEnquiryItem, "id">
): QueuedEnquiryItem[] {
  const current = readStorage();
  const duplicateIndex = current.findIndex(
    (entry) =>
      entry.productId === item.productId &&
      (entry.diameter ?? "") === (item.diameter ?? "")
  );

  const nextEntry: QueuedEnquiryItem = {
    id: `${item.productId}-${item.diameter ?? "general"}`,
    ...item,
  };

  const next =
    duplicateIndex >= 0
      ? current.map((entry, idx) => (idx === duplicateIndex ? nextEntry : entry))
      : [...current, nextEntry];

  writeStorage(next);
  return next;
}

export function removeQueuedEnquiryItem(id: string): QueuedEnquiryItem[] {
  const next = readStorage().filter((entry) => entry.id !== id);
  writeStorage(next);
  return next;
}

export function clearQueuedEnquiryItems(): QueuedEnquiryItem[] {
  writeStorage([]);
  return [];
}
