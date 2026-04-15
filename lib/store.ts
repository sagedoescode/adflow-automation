/**
 * Minimal in-memory store for campaigns — swap for Neon Postgres when hosting.
 * On Vercel Fluid Compute, instances are reused so this works for dev/demo,
 * but for production wire `DATABASE_URL` and use a real table.
 */
import type { Campaign } from "./types";

const g = globalThis as unknown as { __adflowCampaigns?: Map<string, Campaign> };
if (!g.__adflowCampaigns) g.__adflowCampaigns = new Map();
const store = g.__adflowCampaigns;

export function listCampaigns(): Campaign[] {
  return Array.from(store.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getCampaign(id: string) {
  return store.get(id) ?? null;
}

export function saveCampaign(c: Campaign) {
  store.set(c.id, c);
}

export function updateCampaign(id: string, patch: Partial<Campaign>) {
  const existing = store.get(id);
  if (!existing) return null;
  const updated = { ...existing, ...patch };
  store.set(id, updated);
  return updated;
}
