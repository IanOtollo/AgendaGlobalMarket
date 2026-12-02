// Vetting record. Only a pro whose status is "verified" is ever shown on the public site. `checks` lists what the office actually
// confirmed (see VETTING_CHECKS in team.ts); the public profile shows exactly those, nothing more.
export type Verification = { status: "pending" | "verified" | "suspended"; on?: string; checks?: string[]; note?: string };
export type Provider = {
  id: string; name: string; category: string; qualifications: string[]; years: number;
  bio: string; area: string; lat: number; lng: number;
  pin?: { lat: number; lng: number }; // optional exact map pin chosen by the admin. Private: the public site only gets it rounded to about 1 km.
  active: boolean; // listed on the public site and open to new bookings
  // Private staff record. Never shown on the public site.
  phone: string; email?: string; idNumber?: string; joinedOn?: string;
  employment?: "active" | "resigned" | "terminated"; leftOn?: string; leftReason?: string;
  // Public profile fields (safe to publish). Absent means "not provided" and the site hides the line.
  sessionsValidFrom?: string; // every sign-in older than this is dead (set when the password is reset or changed, or the login is switched off)
  loginId?: string; // the pro's sign-in name (email or phone), set by the admin. Private: the password hash is kept apart and is never in this record.
  slug?: string; photo?: string; gallery?: string[]; fromPrice?: number;
  verification?: Verification; // absent = not vetted yet = never advertised
  availability?: "today" | "week" | "booked"; serviceRadiusKm?: number;
};

// What the public website is allowed to know about a professional. Built by a strict whitelist in
// src/server/public.ts. Never add phones, emails, ID numbers, addresses, customers or work orders here.
export type PublicPro = {
  ref: string; slug: string; name: string; category: string; area: string; areaSlug: string;
  lat: number; lng: number; // the base area's centre, or the admin's pin rounded to about 1 km. Never a precise location
  years: number; qualifications: string[]; rating: { avg: number; count: number; dist: number[] }; // dist = how many 1 to 5 star ratings
  photo?: string; gallery?: string[]; fromPrice?: number; availability?: "today" | "week" | "booked"; serviceRadiusKm?: number;
  bio?: string;
  verified: { on?: string; checks: string[] }; // every pro on the public site is verified; this says what was confirmed
  reviews: { stars: number; comment: string; month: string }[]; // comments only, no customer names
};
export type PublicSettings = { businessName: string; adminPhone: string; trades: Trade[]; areas: ServiceArea[] };
export type Customer = { id: string; name: string; phone: string; address: string };
// Where a request came from: a plain enquiry, a quotation request, an appointment booking, a corporate enquiry, or a pro applying to join.
export type RequestKind = "enquiry" | "quote" | "booking" | "corporate" | "application";
export type Request = {
  id: string; name: string; phone: string; email?: string; address: string; category: string;
  description: string; providerId?: string; status: "new" | "converted" | "dismissed"; createdAt: string;
  kind?: RequestKind;
  photos?: string[]; // /api/photo/... urls the customer attached (at most 3)
  preferredDate?: string; preferredTime?: string; // appointment wish, "YYYY-MM-DD" and "HH:MM"
  organisation?: string; propertyType?: string; sites?: string; // corporate enquiries
  years?: number; qualifications?: string; // pro applications
};
export type WOStatus = "new" | "scheduled" | "in_progress" | "completed" | "cancelled";
export type Priority = "low" | "normal" | "urgent";
export type JobType = "Repair" | "Installation" | "Inspection" | "Maintenance";
export type Task = { id: string; title: string; done: boolean };
export type Activity = { id: string; at: string; text: string };
export type LineItem = { id: string; kind?: "service" | "part"; description: string; qty: number; unitPrice: number; by?: "pro" }; // by "pro" = entered by the assigned pro from the pro portal
export type Payment = { id: string; amount: number; method: "Cash" | "M-Pesa" | "Bank" | "Card"; at: string };
export type WorkOrder = {
  items?: LineItem[]; payments?: Payment[];
  type?: JobType; area?: string; billable?: boolean; tasks?: Task[]; activity?: Activity[];
  proNotes?: string; proSubmittedAt?: string; reviewedAt?: string; // set from the pro portal / by the admin's review
  signedBy?: string; signedAt?: string; // customer sign-off on the service report
  id: string; no: string; customerId: string; requestId?: string; category: string; title: string;
  description: string; providerId: string | null; status: WOStatus; priority: Priority;
  date?: string; time?: string; duration?: number; price?: number; notes: string; createdAt: string;
};
export type Trade = { id: string; name: string; noun: string; blurb: string; icon: string }; // noun = "Plumbers", icon = a key from src/lib/trades.ts
export type ServiceArea = { name: string; slug: string; lat: number; lng: number }; // an area the admin added; the built-in list lives in data/areas.json
export type Settings = { businessName: string; adminPhone: string; trades?: Trade[]; extraAreas?: ServiceArea[] };
export type Rating = { id: string; workOrderId: string; providerId: string; stars: number; comment: string; createdAt: string };
export type DB = {
  providers: Provider[]; customers: Customer[]; requests: Request[]; workOrders: WorkOrder[]; ratings: Rating[]; settings: Settings;
};
