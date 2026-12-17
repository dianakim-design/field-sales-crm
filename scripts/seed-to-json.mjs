// Turns seed/*.csv into lib/sandbox/seed.json for the sandbox demo (DEMO_MODE=sandbox).
// Runs before every build (npm "prebuild"), so the demo always matches the CSV files.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The day the seed was written around. Dates move so this day becomes the visitor's today. */
const SEED_TODAY = "2026-12-11";

/** Small CSV reader: commas, quoted fields, doubled quotes, line breaks inside quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== "")) rows.push(row);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const read = (name) => parseCsv(readFileSync(join(root, "seed", name), "utf8"));
const str = (v) => (v ? v : null);
const list = (v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);
const id = (prefix, n) => `${prefix}${String(n + 1).padStart(3, "0")}`;

const businessRows = read("businesses.csv");
const byName = new Map();
const businesses = businessRows.map((r, i) => {
  const b = {
    id: id("sbb", i),
    name: r["Name"],
    contactName: str(r["Contact name"]),
    role: str(r["Role"]),
    priority: str(r["Priority"]),
    status: str(r["Status"]),
    archived: r["Archived"] === "true",
    phone: str(r["Phone"]),
    email: str(r["Email"]),
    address: str(r["Address"]),
    instagram: str(r["Instagram"]),
    businessType: str(r["Business type"]),
    productCategories: list(r["Product categories"]),
    photoMethod: list(r["Photo method"]),
    monthlySkus: str(r["Monthly SKUs"]),
    painPoint: str(r["Pain point"]),
    demoFocus: list(r["Demo focus"]),
    interest: str(r["Interest"]),
    decisionMaker: str(r["Decision maker"]),
    visitIds: [],
    followUpIds: [],
  };
  byName.set(b.name, b);
  return b;
});

function owner(name, file) {
  const b = byName.get(name);
  if (!b) throw new Error(`${file}: no business named "${name}"`);
  return b;
}

// Dates stay as the seed writes them ("YYYY-MM-DD" or "YYYY-MM-DD HH:mm", local time).
// The browser turns them into timestamps in the visitor's time zone and moves them to today.
const visits = read("visits.csv").map((r, i) => {
  const b = owner(r["Business"], "visits.csv");
  const v = {
    id: id("sbv", i),
    businessId: b.id,
    date: r["Date"],
    type: r["Type"] || "Walk-in",
    decisionMaker: str(r["Decision maker"]),
    interest: str(r["Interest"]),
    reasons: list(r["Reasons"]),
    objections: list(r["Objections"]),
    note: str(r["Note"]),
  };
  b.visitIds.push(v.id);
  return v;
});

const followUps = read("followups.csv").map((r, i) => {
  const b = owner(r["Business"], "followups.csv");
  const done = r["Done"] === "true";
  const f = {
    id: id("sbf", i),
    action: r["Action"],
    businessId: b.id,
    due: str(r["Due"]),
    done,
    // The seed has no "Done at"; a done follow-up counts as done on its due day.
    doneAt: done ? str(r["Due"]) : null,
    angle: str(r["Angle"]),
  };
  b.followUpIds.push(f.id);
  return f;
});

const out = { seedToday: SEED_TODAY, businesses, visits, followUps };
writeFileSync(join(root, "lib/sandbox/seed.json"), JSON.stringify(out) + "\n");
console.log(`seed.json: ${businesses.length} businesses, ${visits.length} visits, ${followUps.length} follow-ups`);
