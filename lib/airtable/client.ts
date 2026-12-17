import "server-only";
import { isSandbox } from "@/lib/access";

// Minimal Airtable REST client. Server only: the token never reaches the browser.

const API = "https://api.airtable.com/v0";

export type AirtableRecord = {
  id: string;
  createdTime: string;
  fields: Record<string, unknown>;
};

export class AirtableError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly type?: string,
  ) {
    super(message);
    this.name = "AirtableError";
  }
}

function config() {
  // The public sandbox runs without Airtable: a call here is a bug, never a request to send.
  if (isSandbox()) throw new AirtableError("The sandbox never calls Airtable.", 500);
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  if (!token || !baseId) {
    throw new AirtableError("AIRTABLE_TOKEN and AIRTABLE_BASE_ID must be set in .env.local", 500);
  }
  return { token, baseId };
}

type Method = "GET" | "POST" | "PATCH" | "DELETE";

async function request(
  path: string,
  params?: URLSearchParams,
  init: { method?: Method; body?: unknown } = {},
): Promise<unknown> {
  const { token, baseId } = config();
  const url = `${API}/${baseId}/${path}${params?.size ? `?${params}` : ""}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  // Airtable allows 5 requests per second per base. Back off on 429.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
    if (res.status === 429 && attempt < 3) {
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: { type?: string } | string } | null;
      const type = typeof body?.error === "string" ? body.error : body?.error?.type;
      throw new AirtableError(`Airtable ${res.status}${type ? ` ${type}` : ""} on ${path.split("/")[0]}`, res.status, type);
    }
    return res.json();
  }
}

type ListOptions = {
  fields?: readonly string[];
  filterByFormula?: string;
  sort?: { field: string; direction?: "asc" | "desc" }[];
};

/** All records of a table, following pagination. */
export async function listRecords(table: string, options: ListOptions = {}): Promise<AirtableRecord[]> {
  const records: AirtableRecord[] = [];
  let offset: string | undefined;
  do {
    const params = new URLSearchParams({ pageSize: "100" });
    options.fields?.forEach((f) => params.append("fields[]", f));
    if (options.filterByFormula) params.set("filterByFormula", options.filterByFormula);
    options.sort?.forEach((s, i) => {
      params.set(`sort[${i}][field]`, s.field);
      params.set(`sort[${i}][direction]`, s.direction ?? "asc");
    });
    if (offset) params.set("offset", offset);
    const page = (await request(encodeURIComponent(table), params)) as { records: AirtableRecord[]; offset?: string };
    records.push(...page.records);
    offset = page.offset;
  } while (offset);
  return records;
}

/** One record by id, or null if it does not exist. */
export async function getRecord(table: string, id: string): Promise<AirtableRecord | null> {
  if (!/^rec[A-Za-z0-9]{14}$/.test(id)) return null;
  try {
    return (await request(`${encodeURIComponent(table)}/${id}`)) as AirtableRecord;
  } catch (e) {
    // Airtable answers a missing record with 404, or 403 INVALID_PERMISSIONS_OR_MODEL_NOT_FOUND.
    if (e instanceof AirtableError && (e.status === 404 || e.type === "INVALID_PERMISSIONS_OR_MODEL_NOT_FOUND")) return null;
    throw e;
  }
}

/** Formula that matches any of the given record ids. */
export function recordIdIn(ids: readonly string[]) {
  const safe = ids.filter((id) => /^rec[A-Za-z0-9]{14}$/.test(id));
  if (safe.length === 0) return "FALSE()";
  return `OR(${safe.map((id) => `RECORD_ID()='${id}'`).join(",")})`;
}

const RECORD_ID = /^rec[A-Za-z0-9]{14}$/;

export function isRecordId(id: string) {
  return RECORD_ID.test(id);
}

/** Creates one record. Select values must match existing options exactly (no typecast). */
export async function createRecord(table: string, fields: Record<string, unknown>): Promise<AirtableRecord> {
  return (await request(encodeURIComponent(table), undefined, { method: "POST", body: { fields } })) as AirtableRecord;
}

/** Updates only the given fields of one record. */
export async function updateRecord(table: string, id: string, fields: Record<string, unknown>): Promise<AirtableRecord> {
  if (!isRecordId(id)) throw new AirtableError("Invalid record id", 400);
  return (await request(`${encodeURIComponent(table)}/${id}`, undefined, {
    method: "PATCH",
    body: { fields },
  })) as AirtableRecord;
}

/** Deletes one record. */
export async function deleteRecord(table: string, id: string): Promise<void> {
  if (!isRecordId(id)) throw new AirtableError("Invalid record id", 400);
  await request(`${encodeURIComponent(table)}/${id}`, undefined, { method: "DELETE" });
}

/** Deletes records, 10 per request (Airtable's limit). */
export async function deleteRecords(table: string, ids: readonly string[]): Promise<void> {
  const valid = ids.filter(isRecordId);
  for (let i = 0; i < valid.length; i += 10) {
    const params = new URLSearchParams();
    valid.slice(i, i + 10).forEach((id) => params.append("records[]", id));
    await request(encodeURIComponent(table), params, { method: "DELETE" });
  }
}

/** Airtable formula string literal. */
export function formulaString(value: string) {
  return `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}
