import "server-only";
import { listRecords, getRecord, recordIdIn } from "./airtable/client";
import { toBusiness, toBusinessSummary, toFollowUp, toVisit } from "./airtable/mappers";
import { BUSINESS, FOLLOW_UP, TABLES, VISIT } from "./airtable/schema";
import type { Business, BusinessListItem, BusinessSummary, FollowUp, Visit } from "./types";

// Reads for each screen. Everything runs at request time so the team sees each other's changes.

const SUMMARY_FIELDS = [
  BUSINESS.name,
  BUSINESS.contactName,
  BUSINESS.role,
  BUSINESS.priority,
  BUSINESS.status,
  BUSINESS.archived,
];

/**
 * Open follow-ups, plus ones marked done in the last two days so the browser can count "done today"
 * in the rep's own time zone. Grouping by date also happens in the browser.
 */
export async function getTodayData(): Promise<{ followUps: FollowUp[]; businesses: BusinessSummary[] }> {
  const [followUpRecords, businessRecords] = await Promise.all([
    listRecords(TABLES.followUps, {
      fields: [FOLLOW_UP.action, FOLLOW_UP.business, FOLLOW_UP.due, FOLLOW_UP.done, FOLLOW_UP.doneAt],
      filterByFormula: `OR(NOT({${FOLLOW_UP.done}}), IS_AFTER({${FOLLOW_UP.doneAt}}, DATEADD(NOW(), -2, 'days')))`,
    }),
    listRecords(TABLES.businesses, { fields: SUMMARY_FIELDS }),
  ]);
  const businesses = businessRecords.map(toBusinessSummary).filter((b) => !b.archived);
  const ids = new Set(businesses.map((b) => b.id));
  const followUps = followUpRecords
    .map(toFollowUp)
    .filter((f) => ids.has(f.businessId) && (f.done ? !!f.doneAt : !!f.due));
  const used = new Set(followUps.map((f) => f.businessId));
  return { followUps, businesses: businesses.filter((b) => used.has(b.id)) };
}

/** Non-archived businesses, sorted by priority, then most recent visit. */
export async function getBusinessList(): Promise<BusinessListItem[]> {
  const [businessRecords, visitRecords] = await Promise.all([
    listRecords(TABLES.businesses, { fields: SUMMARY_FIELDS, filterByFormula: `NOT({${BUSINESS.archived}})` }),
    listRecords(TABLES.visits, { fields: [VISIT.business, VISIT.date] }),
  ]);
  const lastVisit = new Map<string, string>();
  for (const v of visitRecords.map(toVisit)) {
    const prev = lastVisit.get(v.businessId);
    if (!prev || v.date > prev) lastVisit.set(v.businessId, v.date);
  }
  const rank = (p: string | null) => (p ? Number(p.slice(1)) : 9);
  return businessRecords
    .map((r) => ({ ...toBusinessSummary(r), lastVisit: lastVisit.get(r.id) ?? null }))
    .sort(
      (a, b) =>
        rank(a.priority) - rank(b.priority) ||
        (b.lastVisit ?? "").localeCompare(a.lastVisit ?? "") ||
        a.name.localeCompare(b.name),
    );
}

/** One business for the edit form. Null if missing or archived. */
export async function getBusiness(id: string): Promise<Business | null> {
  const record = await getRecord(TABLES.businesses, id);
  if (!record) return null;
  const business = toBusiness(record);
  return business.archived ? null : business;
}

export type BusinessDetail = { business: Business; visits: Visit[]; followUps: FollowUp[] };

/** One business with its visits (newest first) and follow-ups (earliest due first). Null if missing or archived. */
export async function getBusinessDetail(id: string): Promise<BusinessDetail | null> {
  const record = await getRecord(TABLES.businesses, id);
  if (!record) return null;
  const business = toBusiness(record);
  if (business.archived) return null;
  const [visitRecords, followUpRecords] = await Promise.all([
    business.visitIds.length ? listRecords(TABLES.visits, { filterByFormula: recordIdIn(business.visitIds) }) : [],
    business.followUpIds.length
      ? listRecords(TABLES.followUps, {
          fields: [FOLLOW_UP.action, FOLLOW_UP.business, FOLLOW_UP.due, FOLLOW_UP.done, FOLLOW_UP.doneAt, FOLLOW_UP.angle],
          filterByFormula: recordIdIn(business.followUpIds),
        })
      : [],
  ]);
  const visits = visitRecords.map(toVisit).sort((a, b) => b.date.localeCompare(a.date));
  const followUps = followUpRecords
    .map(toFollowUp)
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  return { business, visits, followUps };
}
