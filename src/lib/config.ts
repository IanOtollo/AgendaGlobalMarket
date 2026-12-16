
export const BRAND = {
  name: "One Agenda Global Market",
  tagline: "One Agenda. One World. One Market.",
  // The three office mailboxes. `email` (service@) is the general one used in legal text and on invoices.
  email: "service@oneagendaglobalmarkets.com",
  // Each mailbox goes where it belongs: services = customers and bookings, administration = company, legal and pro applications,
  // finance = invoices, payments and refunds.
  emails: {
    services: "service@oneagendaglobalmarkets.com",
    administration: "administration@oneagendaglobalmarkets.com",
    finance: "finance@oneagendaglobalmarkets.com",
  },
  website: "oneagendaglobalmarkets.com",
  // The two office lines. Customers call or WhatsApp either one; a pro's own number is never shown.
  phones: [
    { label: "Safaricom", number: "+254186055099" },
    { label: "Airtel", number: "+254785967880" },
  ],
};

export const CATEGORIES = ["Plumbing", "Carpentry", "Masonry", "Electrical", "Painting"] as const;

export const JOB_TYPES = ["Repair", "Installation", "Inspection", "Maintenance"] as const;

export const SERVICE_INFO: Record<string, string> = {
  Plumbing: "Leak repairs, pipe installation, bathroom and kitchen fitting.",
  Carpentry: "Doors, windows, cabinets, ceilings, wardrobes and custom woodwork.",
  Masonry: "Walling, plastering, repairs, tiling, stone work and structural finishes.",
  Electrical: "Installations, repairs, rewiring, lighting, socket fitting and safety upgrades.",
  Painting: "Interior and exterior painting, wall finishing and protective coatings.",
};

export const STATUS_LABEL = {
  new: "New", scheduled: "Scheduled", in_progress: "In progress", completed: "Completed", cancelled: "Cancelled",
} as const;
