"use client";

import { type ProductFamilyId } from "@/data/product-families";

export interface QueuedEnquiryItem {
  id: string;
  productId: ProductFamilyId;
  productLabel: string;
  diameter?: string;
  length?: string;
  material?: string;
  finish?: string;
  quantity?: string;
  note?: string;
}

const STORAGE_KEY = "unipro-assist-enquiry-queue";
export const ENQUIRY_SYNC_EVENT = "unipro-enquiry-sync";
export const OPEN_RFQ_DRAWER_EVENT = "unipro-open-rfq-drawer";

const EMPTY_SNAPSHOT: QueuedEnquiryItem[] = [];
let cachedSnapshot: QueuedEnquiryItem[] | null = null;

function readStorage(): QueuedEnquiryItem[] {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_SNAPSHOT;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function ensureSnapshot(): QueuedEnquiryItem[] {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  if (cachedSnapshot === null) {
    cachedSnapshot = readStorage();
  }
  return cachedSnapshot;
}

function writeStorage(items: QueuedEnquiryItem[]) {
  if (typeof window === "undefined") return;
  cachedSnapshot = items;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(ENQUIRY_SYNC_EVENT));
  } catch {
    window.dispatchEvent(new CustomEvent(ENQUIRY_SYNC_EVENT));
  }
}

export function subscribeEnquiryBus(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    cachedSnapshot = readStorage();
    callback();
  };
  window.addEventListener(ENQUIRY_SYNC_EVENT, handler);
  return () => window.removeEventListener(ENQUIRY_SYNC_EVENT, handler);
}

export function getQueuedEnquiryItems(): QueuedEnquiryItem[] {
  return ensureSnapshot();
}

export function getQueuedEnquiryServerSnapshot(): QueuedEnquiryItem[] {
  return EMPTY_SNAPSHOT;
}

export function addQueuedEnquiryItem(
  item: Omit<QueuedEnquiryItem, "id">
): QueuedEnquiryItem[] {
  const current = readStorage();
  const key = [
    item.productId,
    item.diameter ?? "std",
    item.length ?? "std",
    item.material ?? "std",
    item.finish ?? "std",
  ].join("::");

  const duplicateIndex = current.findIndex((entry) => entry.id === key);

  const nextEntry: QueuedEnquiryItem = {
    id: key,
    ...item,
  };

  const next =
    duplicateIndex >= 0
      ? current.map((entry, idx) =>
          idx === duplicateIndex
            ? {
                ...nextEntry,
                quantity: item.quantity || entry.quantity,
              }
            : entry
        )
      : [...current, nextEntry];

  writeStorage(next);
  return next;
}

export function updateQueuedEnquiryItem(
  id: string,
  patch: Partial<Omit<QueuedEnquiryItem, "id">>
): QueuedEnquiryItem[] {
  const current = readStorage();
  const next = current.map((entry) =>
    entry.id === id ? { ...entry, ...patch } : entry
  );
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

export function openRfqCartDrawer(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_RFQ_DRAWER_EVENT));
}
