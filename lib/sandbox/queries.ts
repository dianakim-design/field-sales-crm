import type { Business, BusinessDetail, BusinessListItem, BusinessSummary, FollowUp, Visit } from "@/lib/types";

// The sandbox's version of lib/data.ts: the same reads, from the visitor's own copy of the seed.
// Results have the same shape and order, so the screens render them the same way.

export type Dataset = { businesses: Business[]; visits: Visit[]; followUps: FollowUp[] };

const TWO_DAYS = 2 * 86_400_000;

const summary = ({ id, name, contactName, role, priority, status, archived }: Business): BusinessSummary => ({
  id,
  name,
  contactName,
  role,
  priority,
  status,
  archived,
});

/** Links are derived from the visits and follow-ups, so they can never point at nothing. */
function withLinks(data: Dataset, business: Business): Business {
  return {
    ...business,
    visitIds: data.visits.filter((v) => v.businessId === business.id).map((v) => v.id),
    followUpIds: data.followUps.filter((f) => f.businessId === business.id).map((f) => f.id),
  };
}

export function todayData(data: Dataset): { followUps: FollowUp[]; businesses: BusinessSummary[] } {
  const businesses = data.businesses.filter((b) => !b.archived);
  const ids = new Set(businesses.map((b) => b.id));
  const since = Date.now() - TWO_DAYS;
  const followUps = data.followUps.filter(
    (f) => ids.has(f.businessId) && (f.done ? !!f.doneAt && new Date(f.doneAt).getTime() > since : !!f.due),
  );
  const used = new Set(followUps.map((f) => f.businessId));
  return { followUps, businesses: businesses.filter((b) => used.has(b.id)).map(summary) };
}

export function businessList(data: Dataset): BusinessListItem[] {
  const lastVisit = new Map<string, string>();
  for (const v of data.visits) {
    const prev = lastVisit.get(v.businessId);
    if (!prev || v.date > prev) lastVisit.set(v.businessId, v.date);
  }
  const rank = (p: string | null) => (p ? Number(p.slice(1)) : 9);
  return data.businesses
    .filter((b) => !b.archived)
    .map((b) => ({ ...summary(b), lastVisit: lastVisit.get(b.id) ?? null }))
    .sort(
      (a, b) =>
        rank(a.priority) - rank(b.priority) ||
        (b.lastVisit ?? "").localeCompare(a.lastVisit ?? "") ||
        a.name.localeCompare(b.name),
    );
}

export function businessById(data: Dataset, id: string): Business | null {
  const business = data.businesses.find((b) => b.id === id);
  return business && !business.archived ? withLinks(data, business) : null;
}

export function businessDetail(data: Dataset, id: string): BusinessDetail | null {
  const business = businessById(data, id);
  if (!business) return null;
  const visits = data.visits.filter((v) => v.businessId === id).sort((a, b) => b.date.localeCompare(a.date));
  const followUps = data.followUps
    .filter((f) => f.businessId === id)
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  return { business, visits, followUps };
}
