// Every Airtable table and field name the app uses. Names must match docs/DATA_MODEL.md exactly.

export const TABLES = {
  businesses: "Businesses",
  visits: "Visits",
  followUps: "Follow-ups",
} as const;

export const BUSINESS = {
  name: "Name",
  contactName: "Contact name",
  role: "Role",
  phone: "Phone",
  email: "Email",
  address: "Address",
  instagram: "Instagram",
  businessType: "Business type",
  productCategories: "Product categories",
  photoMethod: "Photo method",
  monthlySkus: "Monthly SKUs",
  painPoint: "Pain point",
  demoFocus: "Demo focus",
  priority: "Priority",
  interest: "Interest",
  decisionMaker: "Decision maker",
  status: "Status",
  archived: "Archived",
  visits: "Visits",
  followUps: "Follow-ups",
} as const;

export const VISIT = {
  visitId: "Visit ID",
  business: "Business",
  date: "Date",
  type: "Type",
  decisionMaker: "Decision maker",
  interest: "Interest",
  reasons: "Reasons",
  objections: "Objections",
  note: "Note",
} as const;

export const FOLLOW_UP = {
  action: "Action",
  business: "Business",
  due: "Due",
  done: "Done",
  doneAt: "Done at",
  angle: "Angle",
  fromVisit: "From visit",
} as const;

export const NEXT_STEPS = [
  "Generate demo samples",
  "Send intro email",
  "Call / meeting",
  "Revisit store",
  "Nurture",
  "Propose small batch project",
] as const;

// Select options. Must match the base exactly.
export const DECISION_MAKER_OPTIONS = ["Yes", "No", "Unknown"] as const;
export const INTEREST_OPTIONS = ["High", "Medium", "Low"] as const;
export const REASON_OPTIONS = [
  "Detail accuracy",
  "Batch collection shoots",
  "Custom brand model",
  "Replace studio shoots",
  "Style variation",
  "Color variation",
  "Faster turnaround",
  "Lower cost",
  "Launch assets",
] as const;
export const OBJECTION_OPTIONS = ["Price", "AI concern", "Accuracy", "Timing", "Needs approval"] as const;
export const PRIORITY_OPTIONS = ["P1", "P2", "P3", "P4"] as const;
export const STATUS = { newLead: "New lead", contacted: "Contacted" } as const;
export const VISIT_TYPE = { walkIn: "Walk-in" } as const;
export const BUSINESS_TYPE_OPTIONS = ["Wholesale", "Brand", "Boutique", "E-commerce", "Showroom"] as const;
export const PRODUCT_CATEGORY_OPTIONS = ["Womenswear", "Menswear", "Denim", "Activewear", "Prom dress", "Bridal"] as const;
export const PHOTO_METHOD_OPTIONS = ["In-house", "Studio shoot", "Agency", "Freelance", "Already using AI", "None"] as const;
export const MONTHLY_SKU_OPTIONS = ["Under 100", "100-500", "500-1K", "1K-10K", "10K+"] as const;
export const DEMO_FOCUS_OPTIONS = [
  "Garment accuracy",
  "Denim accuracy",
  "Consistency",
  "Faster turnaround",
  "FW launch assets",
  "SS launch assets",
] as const;
