import "server-only";
import type { Business, BusinessSummary, DecisionMaker, FollowUp, Interest, Priority, Visit } from "@/lib/types";
import type { AirtableRecord } from "./client";
import { BUSINESS, FOLLOW_UP, VISIT } from "./schema";

// Airtable leaves empty fields out of the response, so every read tolerates a missing value.

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v : null);
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const oneOf = <T extends string>(v: unknown, options: readonly T[]): T | null =>
  options.includes(v as T) ? (v as T) : null;
const firstLink = (v: unknown): string | null => strs(v)[0] ?? null;

const PRIORITY: readonly Priority[] = ["P1", "P2", "P3", "P4"];
const INTEREST: readonly Interest[] = ["High", "Medium", "Low"];
const DECISION: readonly DecisionMaker[] = ["Yes", "No", "Unknown"];

export function toBusinessSummary(r: AirtableRecord): BusinessSummary {
  const f = r.fields;
  return {
    id: r.id,
    name: str(f[BUSINESS.name]) ?? "Untitled business",
    contactName: str(f[BUSINESS.contactName]),
    role: str(f[BUSINESS.role]),
    priority: oneOf(f[BUSINESS.priority], PRIORITY),
    status: str(f[BUSINESS.status]),
    archived: f[BUSINESS.archived] === true,
  };
}

export function toBusiness(r: AirtableRecord): Business {
  const f = r.fields;
  return {
    ...toBusinessSummary(r),
    phone: str(f[BUSINESS.phone]),
    email: str(f[BUSINESS.email]),
    address: str(f[BUSINESS.address]),
    instagram: str(f[BUSINESS.instagram]),
    businessType: str(f[BUSINESS.businessType]),
    productCategories: strs(f[BUSINESS.productCategories]),
    photoMethod: strs(f[BUSINESS.photoMethod]),
    monthlySkus: str(f[BUSINESS.monthlySkus]),
    painPoint: str(f[BUSINESS.painPoint]),
    demoFocus: strs(f[BUSINESS.demoFocus]),
    interest: oneOf(f[BUSINESS.interest], INTEREST),
    decisionMaker: oneOf(f[BUSINESS.decisionMaker], DECISION),
    visitIds: strs(f[BUSINESS.visits]),
    followUpIds: strs(f[BUSINESS.followUps]),
  };
}

export function toVisit(r: AirtableRecord): Visit {
  const f = r.fields;
  return {
    id: r.id,
    businessId: firstLink(f[VISIT.business]) ?? "",
    date: str(f[VISIT.date]) ?? r.createdTime,
    type: str(f[VISIT.type]) ?? "Walk-in",
    decisionMaker: oneOf(f[VISIT.decisionMaker], DECISION),
    interest: oneOf(f[VISIT.interest], INTEREST),
    reasons: strs(f[VISIT.reasons]),
    objections: strs(f[VISIT.objections]),
    note: str(f[VISIT.note]),
  };
}

export function toFollowUp(r: AirtableRecord): FollowUp {
  const f = r.fields;
  return {
    id: r.id,
    action: str(f[FOLLOW_UP.action]) ?? "Follow up",
    businessId: firstLink(f[FOLLOW_UP.business]) ?? "",
    due: str(f[FOLLOW_UP.due]),
    done: f[FOLLOW_UP.done] === true,
    doneAt: str(f[FOLLOW_UP.doneAt]),
    angle: str(f[FOLLOW_UP.angle]),
  };
}
