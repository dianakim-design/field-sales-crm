import type { Business, BusinessListItem } from "./types";

/**
 * The one interface screens use to change data. Two sources implement it:
 * - Airtable (Server Actions in app/actions), for the team app.
 * - The sandbox (lib/sandbox), for the public demo, saved in the visitor's browser.
 * Screens get it from useDataApi() and never know which one they talk to.
 */

export type ActionResult = { ok: true } | { ok: false; message: string };

export type BusinessInput = {
  name: string;
  contactName: string;
  role: string;
  phone: string;
  email: string;
  address: string;
  instagram: string;
  productCategories: string[];
  businessType: string | null;
  photoMethod: string[];
  monthlySkus: string | null;
  painPoint: string;
  demoFocus: string[];
};

/** Business from the Businesses tab: only the name is required. The rest is filled later from Edit. */
export type NewBusinessInput = {
  name: string;
  contactName: string;
  role: string;
  productCategories: string[];
  businessType: string | null;
};

export type NewFollowUpInput = {
  businessId: string;
  action: string;
  /** ISO timestamp. Local midnight when no time was picked. */
  due: string;
};

export type LogVisitInput = {
  business: { kind: "existing"; id: string } | { kind: "new"; name: string };
  decisionMaker: string | null;
  interest: string | null;
  reasons: string[];
  objections: string[];
  nextStep: string;
  /** ISO timestamp. Local midnight when no time was picked. */
  due: string;
  priority: string | null;
};

export type CreateBusinessResult = { ok: true; id: string } | { ok: false; message: string };
export type LogVisitResult = { ok: true; businessId: string; businessName: string } | { ok: false; message: string };
export type LoadBusinessResult = { ok: true; business: Business } | { ok: false; missing: boolean };
export type LoadBusinessesResult = { ok: true; businesses: BusinessListItem[] } | { ok: false };

export type DataApi = {
  /** Marks a follow-up done (stamps Done at) or open again (clears it). */
  setFollowUpDone(id: string, done: boolean): Promise<ActionResult>;
  /** Moves a follow-up's due date. `due` is an ISO timestamp; local midnight means no time. */
  rescheduleFollowUp(id: string, due: string): Promise<ActionResult>;
  /** Archive hides a business from every list. Undo passes false. */
  setBusinessArchived(id: string, archived: boolean): Promise<ActionResult>;
  /** Deletes a business with its visits and follow-ups. */
  deleteBusiness(id: string): Promise<ActionResult>;
  updateBusiness(id: string, input: BusinessInput): Promise<ActionResult>;
  logVisit(input: LogVisitInput): Promise<LogVisitResult>;
  /** New business from the Businesses tab, status New lead. Refuses a name another business has. */
  createBusiness(input: NewBusinessInput): Promise<CreateBusinessResult>;
  /** A follow-up on its own, without a visit (the first next step of a new business). */
  createFollowUp(input: NewFollowUpInput): Promise<ActionResult>;
  /** Fresh values for the edit sheet, read every time it opens. */
  loadBusinessForEdit(id: string): Promise<LoadBusinessResult>;
  /** Businesses for the duplicate search in Log visit, read every time it opens. */
  loadBusinessesForLog(): Promise<LoadBusinessesResult>;
};
