"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  createBusiness,
  deleteBusiness,
  loadBusinessForEdit,
  setBusinessArchived,
  updateBusiness,
} from "@/app/actions/businesses";
import { createFollowUp, rescheduleFollowUp, setFollowUpDone } from "@/app/actions/follow-ups";
import { loadBusinessesForLog, logVisit } from "@/app/actions/log-visit";
import type { DataApi } from "@/lib/data-api";
import type { Dataset } from "@/lib/sandbox/queries";
import { createSandboxStore, type SandboxSeed, type SandboxStore } from "@/lib/sandbox/store";

/**
 * The team app's data source: Server Actions that write to Airtable. They are imported here, in
 * the root layout, because Next resolves an action against the client code of the page that sends
 * it, and an Undo toast can outlive its page (Archive sends the rep back to the list).
 */
const AIRTABLE_API: DataApi = {
  setFollowUpDone,
  rescheduleFollowUp,
  setBusinessArchived,
  deleteBusiness,
  updateBusiness,
  logVisit,
  createBusiness,
  createFollowUp,
  loadBusinessForEdit,
  loadBusinessesForLog,
};

const ApiContext = createContext<DataApi>(AIRTABLE_API);
const SandboxContext = createContext<SandboxStore | null>(null);

/** Picks the data source once for the whole app. `seed` is only sent in sandbox mode. */
export function DataProvider({ seed, children }: { seed: SandboxSeed | null; children: ReactNode }) {
  const [sandbox] = useState(() => (seed ? createSandboxStore(seed) : null));
  return (
    <SandboxContext.Provider value={sandbox}>
      <ApiContext.Provider value={sandbox?.api ?? AIRTABLE_API}>{children}</ApiContext.Provider>
    </SandboxContext.Provider>
  );
}

/** How screens change data, whichever source is behind it. */
export function useDataApi(): DataApi {
  return useContext(ApiContext);
}

export function useSandbox(): SandboxStore | null {
  return useContext(SandboxContext);
}

const noStore = () => () => {};
const nothing = () => null;

/** The visitor's sandbox data. Null on the server and in the first render, which show the skeleton. */
export function useSandboxData(): Dataset | null {
  const sandbox = useSandbox();
  return useSyncExternalStore(sandbox?.subscribe ?? noStore, sandbox?.getSnapshot ?? nothing, nothing);
}
