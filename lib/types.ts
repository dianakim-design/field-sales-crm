export type Priority = "P1" | "P2" | "P3" | "P4";
export type Interest = "High" | "Medium" | "Low";
export type DecisionMaker = "Yes" | "No" | "Unknown";

/** The fields lists and rows need. */
export type BusinessSummary = {
  /** Airtable record id */
  id: string;
  name: string;
  contactName: string | null;
  role: string | null;
  priority: Priority | null;
  status: string | null;
  archived: boolean;
};

export type Business = BusinessSummary & {
  phone: string | null;
  email: string | null;
  address: string | null;
  instagram: string | null;
  businessType: string | null;
  productCategories: string[];
  photoMethod: string[];
  monthlySkus: string | null;
  painPoint: string | null;
  demoFocus: string[];
  interest: Interest | null;
  decisionMaker: DecisionMaker | null;
  visitIds: string[];
  followUpIds: string[];
};

export type Visit = {
  id: string;
  businessId: string;
  /** ISO timestamp (UTC) */
  date: string;
  type: string;
  decisionMaker: DecisionMaker | null;
  interest: Interest | null;
  reasons: string[];
  objections: string[];
  note: string | null;
};

export type FollowUp = {
  id: string;
  action: string;
  businessId: string;
  /** ISO timestamp (UTC). Local midnight means no time was set. */
  due: string | null;
  done: boolean;
  /** ISO timestamp when it was marked done */
  doneAt: string | null;
  angle: string | null;
};

export type BusinessListItem = BusinessSummary & {
  /** ISO timestamp of the latest visit */
  lastVisit: string | null;
};

/** One business with its visits (newest first) and follow-ups (earliest due first). */
export type BusinessDetail = { business: Business; visits: Visit[]; followUps: FollowUp[] };
