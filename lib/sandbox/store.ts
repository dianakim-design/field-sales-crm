import { STATUS } from "@/lib/airtable/schema";
import type {
  ActionResult,
  BusinessInput,
  CreateBusinessResult,
  DataApi,
  LoadBusinessesResult,
  LoadBusinessResult,
  LogVisitInput,
  LogVisitResult,
  NewBusinessInput,
  NewFollowUpInput,
} from "@/lib/data-api";
import { dayKey, daysBetween, dateFromKey, parseLocal, type DayKey } from "@/lib/dates";
import type { Business, FollowUp, Visit } from "@/lib/types";
import { checkBusinessInput, checkFollowUp, checkLogVisit, checkNewBusiness, sameName } from "@/lib/validate";
import { businessById, businessList, type Dataset } from "./queries";

/**
 * The public demo's database: the fictional seed, copied into each visitor's browser
 * (localStorage) the first time they open the app. Every change stays on that device.
 * Implements the same DataApi as the Airtable Server Actions.
 */

/** lib/sandbox/seed.json, written from seed/*.csv by scripts/seed-to-json.mjs. Dates are seed-local. */
export type SandboxSeed = {
  seedToday: DayKey;
  businesses: Business[];
  visits: Visit[];
  followUps: FollowUp[];
};

type Saved = { v: 1; day: DayKey; data: Dataset };

const STORAGE_KEY = "fsc-sandbox-v1";

/** Moves a timestamp by whole days, keeping its local time of day (and local midnight = no time). */
function shift(iso: string, days: number): string {
  if (!days) return iso;
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/** Seed value ("YYYY-MM-DD" or "YYYY-MM-DD HH:mm", local) to a timestamp, moved by `days`. */
function fromSeedDate(value: string, days: number): string {
  const { date } = parseLocal(value);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function shiftAll(data: Dataset, days: number): Dataset {
  if (!days) return data;
  return {
    businesses: data.businesses,
    visits: data.visits.map((v) => ({ ...v, date: shift(v.date, days) })),
    followUps: data.followUps.map((f) => ({
      ...f,
      due: f.due && shift(f.due, days),
      doneAt: f.doneAt && shift(f.doneAt, days),
    })),
  };
}

/**
 * A fresh copy of the seed with every date moved so the seed's "today" lands on the visitor's
 * today. Each follow-up keeps its distance from today: some overdue, some today, some later.
 */
function fromSeed(seed: SandboxSeed, today: DayKey): Dataset {
  const days = daysBetween(dateFromKey(seed.seedToday), dateFromKey(today));
  return {
    businesses: seed.businesses.map((b) => ({ ...b })),
    visits: seed.visits.map((v) => ({ ...v, date: fromSeedDate(v.date, days) })),
    followUps: seed.followUps.map((f) => ({
      ...f,
      due: f.due && fromSeedDate(f.due, days),
      doneAt: f.doneAt && fromSeedDate(f.doneAt, days),
    })),
  };
}

function isSaved(value: unknown): value is Saved {
  const v = value as Saved | null;
  return (
    !!v &&
    v.v === 1 &&
    typeof v.day === "string" &&
    Array.isArray(v.data?.businesses) &&
    Array.isArray(v.data?.visits) &&
    Array.isArray(v.data?.followUps)
  );
}

const newId = (prefix: string) =>
  `${prefix}${(crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, "").slice(0, 12)}`;

/** A business with nothing filled in yet, as Airtable creates one. */
function blankBusiness(id: string, name: string): Business {
  return {
    id,
    name,
    contactName: null,
    role: null,
    priority: null,
    status: STATUS.newLead,
    archived: false,
    phone: null,
    email: null,
    address: null,
    instagram: null,
    businessType: null,
    productCategories: [],
    photoMethod: [],
    monthlySkus: null,
    painPoint: null,
    demoFocus: [],
    interest: null,
    decisionMaker: null,
    visitIds: [],
    followUpIds: [],
  };
}

const ok = (): ActionResult => ({ ok: true });
const fail = (message: string): ActionResult => ({ ok: false, message });

export type SandboxStore = {
  subscribe(listener: () => void): () => void;
  /** The visitor's data. Read in the browser only. */
  getSnapshot(): Dataset;
  /** Back to the seed. Returns what was there, for Undo. */
  reset(): Dataset;
  restore(data: Dataset): void;
  api: DataApi;
};

export function createSandboxStore(seed: SandboxSeed): SandboxStore {
  let data: Dataset | null = null;
  const listeners = new Set<() => void>();

  function save() {
    try {
      const saved: Saved = { v: 1, day: dayKey(new Date()), data: data! };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Storage full or blocked (private browsing): changes last until the tab closes.
    }
  }

  /** Loads the visitor's copy, moving its dates forward if they last visited on another day. */
  function load(): Dataset {
    const today = dayKey(new Date());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved: unknown = raw ? JSON.parse(raw) : null;
      if (isSaved(saved)) {
        data = shiftAll(saved.data, daysBetween(dateFromKey(saved.day), dateFromKey(today)));
        if (saved.day !== today) save();
        return data;
      }
    } catch {
      // Unreadable copy: start again from the seed.
    }
    data = fromSeed(seed, today);
    save();
    return data;
  }

  function current(): Dataset {
    return data ?? load();
  }

  function commit(next: Dataset) {
    data = next;
    save();
    for (const listener of listeners) listener();
  }

  function onStorage(event: StorageEvent) {
    // Another tab of the demo changed the data: show the same thing here.
    if (event.key !== STORAGE_KEY) return;
    data = null;
    current();
    for (const listener of listeners) listener();
  }

  function updateBusinessRecord(id: string, change: (b: Business) => Business) {
    const d = current();
    commit({ ...d, businesses: d.businesses.map((b) => (b.id === id ? change(b) : b)) });
  }

  const api: DataApi = {
    async setFollowUpDone(id, done) {
      const d = current();
      if (!d.followUps.some((f) => f.id === id)) return fail("This follow-up no longer exists.");
      const doneAt = done ? new Date().toISOString() : null;
      commit({ ...d, followUps: d.followUps.map((f) => (f.id === id ? { ...f, done, doneAt } : f)) });
      return ok();
    },

    async rescheduleFollowUp(id, due) {
      const d = current();
      const date = new Date(due);
      if (Number.isNaN(date.getTime())) return fail("Couldn't update. Try again.");
      if (!d.followUps.some((f) => f.id === id)) return fail("This follow-up no longer exists.");
      commit({ ...d, followUps: d.followUps.map((f) => (f.id === id ? { ...f, due: date.toISOString() } : f)) });
      return ok();
    },

    async setBusinessArchived(id, archived) {
      if (!current().businesses.some((b) => b.id === id)) return fail("This business no longer exists.");
      updateBusinessRecord(id, (b) => ({ ...b, archived }));
      return ok();
    },

    async deleteBusiness(id) {
      const d = current();
      if (!d.businesses.some((b) => b.id === id)) return fail("This business no longer exists.");
      commit({
        businesses: d.businesses.filter((b) => b.id !== id),
        visits: d.visits.filter((v) => v.businessId !== id),
        followUps: d.followUps.filter((f) => f.businessId !== id),
      });
      return ok();
    },

    async updateBusiness(id, input: BusinessInput) {
      const checked = checkBusinessInput(input);
      if ("error" in checked) return fail(checked.error);
      const d = current();
      if (!d.businesses.some((b) => b.id === id)) return fail("This business no longer exists.");
      if (d.businesses.some((b) => b.id !== id && sameName(b.name, checked.value.name))) {
        return fail("Another business already has this name.");
      }
      updateBusinessRecord(id, (b) => ({ ...b, ...checked.value }));
      return ok();
    },

    async logVisit(input: LogVisitInput): Promise<LogVisitResult> {
      const checked = checkLogVisit(input);
      if ("error" in checked) return { ok: false, message: checked.error };
      const v = checked.value;
      const d = current();

      // 1. Business: the picked one, a same-name one (never a duplicate), or a new one.
      const existing =
        v.business.kind === "existing"
          ? d.businesses.find((b) => b.id === (v.business as { id: string }).id)
          : d.businesses.find((b) => sameName(b.name, (v.business as { name: string }).name));
      if (v.business.kind === "existing" && !existing) return { ok: false, message: "That business no longer exists." };
      if (existing?.archived && v.business.kind === "existing") return { ok: false, message: "This business is archived." };
      const business: Business = existing ?? blankBusiness(newId("sbb"), (v.business as { name: string }).name);

      // 2. Visit and 3. follow-up.
      const visit: Visit = {
        id: newId("sbv"),
        businessId: business.id,
        date: new Date().toISOString(),
        type: "Walk-in",
        decisionMaker: v.decisionMaker,
        interest: v.interest,
        reasons: v.reasons,
        objections: v.objections,
        note: null,
      };
      const followUp: FollowUp = {
        id: newId("sbf"),
        action: v.nextStep,
        businessId: business.id,
        due: v.due,
        done: false,
        doneAt: null,
        angle: null,
      };

      // 4. Business: priority, latest visit answers, and status, as the Airtable save does.
      const updated: Business = {
        ...business,
        priority: v.priority ?? business.priority,
        interest: v.interest ?? business.interest,
        decisionMaker: v.decisionMaker ?? business.decisionMaker,
        status: business.status === null || business.status === STATUS.newLead ? STATUS.contacted : business.status,
      };

      commit({
        businesses: existing ? d.businesses.map((b) => (b.id === updated.id ? updated : b)) : [...d.businesses, updated],
        visits: [...d.visits, visit],
        followUps: [...d.followUps, followUp],
      });
      return { ok: true, businessId: updated.id, businessName: updated.name };
    },

    async createBusiness(input: NewBusinessInput): Promise<CreateBusinessResult> {
      const checked = checkNewBusiness(input);
      if ("error" in checked) return { ok: false, message: checked.error };
      const d = current();
      if (d.businesses.some((b) => sameName(b.name, checked.value.name))) {
        return { ok: false, message: "Another business already has this name." };
      }
      const business: Business = { ...blankBusiness(newId("sbb"), checked.value.name), ...checked.value };
      commit({ ...d, businesses: [...d.businesses, business] });
      return { ok: true, id: business.id };
    },

    async createFollowUp(input: NewFollowUpInput) {
      const checked = checkFollowUp(input);
      if ("error" in checked) return fail(checked.error);
      const f = checked.value;
      const d = current();
      const business = d.businesses.find((b) => b.id === f.businessId);
      if (!business || business.archived) return fail("That business no longer exists.");
      const followUp: FollowUp = {
        id: newId("sbf"),
        action: f.action,
        businessId: f.businessId,
        due: f.due,
        done: false,
        doneAt: null,
        angle: null,
      };
      commit({ ...d, followUps: [...d.followUps, followUp] });
      return ok();
    },

    async loadBusinessForEdit(id): Promise<LoadBusinessResult> {
      const business = businessById(current(), id);
      return business ? { ok: true, business } : { ok: false, missing: true };
    },

    async loadBusinessesForLog(): Promise<LoadBusinessesResult> {
      return { ok: true, businesses: businessList(current()) };
    },
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot: current,
    reset() {
      const previous = current();
      commit(fromSeed(seed, dayKey(new Date())));
      return previous;
    },
    restore(previous) {
      commit(previous);
    },
    api,
  };
}
