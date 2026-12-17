# Airtable data model

One base, three tables. Use these names exactly. Single and multiple selects must have exactly these options.

Note: Airtable's primary field (first column) can't be a link or a select. Visits uses an autonumber "Visit ID" as its primary field, and Follow-ups uses "Action" as single line text.

## Businesses
| Field | Type | Options / notes |
| --- | --- | --- |
| Name | Single line text | Primary field |
| Contact name | Single line text | |
| Role | Single line text | |
| Phone | Phone number | |
| Email | Email | |
| Address | Long text | |
| Instagram | URL | |
| Business type | Single select | Wholesale, Brand, Boutique, E-commerce, Showroom |
| Product categories | Multiple select | Womenswear, Menswear, Denim, Activewear, Prom dress, Bridal |
| Photo method | Multiple select | In-house, Studio shoot, Agency, Freelance, Already using AI, None. A business can use several at once. "None" should not be combined with others |
| Monthly SKUs | Single select | Under 100, 100-500, 500-1K, 1K-10K, 10K+ |
| Pain point | Long text | |
| Demo focus | Multiple select | Garment accuracy, Denim accuracy, Consistency, Faster turnaround, FW launch assets, SS launch assets |
| Priority | Single select | P1, P2, P3, P4 |
| Interest | Single select | High, Medium, Low (latest visit) |
| Decision maker | Single select | Yes, No, Unknown (latest visit) |
| Status | Single select | New lead, Contacted, Demo sent, In trial, Negotiating, Closed-won, Closed-lost |
| Archived | Checkbox | |
| Visits | Link to Visits | |
| Follow-ups | Link to Follow-ups | |

## Visits
| Field | Type | Options / notes |
| --- | --- | --- |
| Visit ID | Autonumber | Primary field |
| Business | Link to Businesses | one record |
| Date | Date with time | |
| Type | Single select | Walk-in, Call, Email, Instagram |
| Decision maker | Single select | Yes, No, Unknown |
| Interest | Single select | High, Medium, Low |
| Reasons | Multiple select | Detail accuracy, Batch collection shoots, Custom brand model, Replace studio shoots, Style variation, Color variation, Faster turnaround, Lower cost, Launch assets |
| Objections | Multiple select | Price, AI concern, Accuracy, Timing, Needs approval |
| Note | Long text | |

## Follow-ups
| Field | Type | Options / notes |
| --- | --- | --- |
| Action | Single line text | Primary field. Airtable can't make a select the primary field. Log visit picks one of: Generate demo samples, Send intro email, Call / meeting, Revisit store, Nurture, Propose small batch project (the last one is suggested when a visit has the AI concern objection; no schema change, since Action is text). The first follow-up of a business added from the Businesses tab is free text (one line, 120 characters at most). |
| Business | Link to Businesses | one record |
| Due | Date with time | time optional |
| Done | Checkbox | |
| Done at | Date with time | |
| Angle | Long text | the pitch for this follow-up |
| From visit | Link to Visits | optional |

## Setting up the base
1. Create a new base. Create the three tables and fields above.
2. Import `seed/businesses.csv` (50 fictional businesses) into Businesses, then `seed/visits.csv` into Visits, then `seed/followups.csv` into Follow-ups. Link fields match by the business Name.
3. Seed dates are fixed around Dec 11, 2026 (112 visits, 63 follow-ups, 46 still open). If you run the app later, shift the Follow-up "Due" dates so Today shows overdue, today, and this week.
4. Create a personal access token (scopes: data.records:read, data.records:write, schema.bases:read; access: this base only) and put it in `.env.local` with the base ID.

## Auto-created fields

Linking Visits and Follow-ups to Businesses makes Airtable add two reverse link fields to Businesses: "Visits" and "Follow-ups". Keep them. The app can read them, but it never writes to them directly.
