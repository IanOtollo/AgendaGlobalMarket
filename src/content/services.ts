// What each service covers, in the client's own words (from their service flyers), with the photo used on the site.
// Looked up by the trade's name, so a trade the admin adds or renames simply has no extra detail and shows its short description.
export type ServiceDetail = {
  title: string; // the page heading, e.g. "Plumbing Services"
  image?: string; // under /public/images/services. Absent = no photograph supplied yet: the page shows a designed panel instead
  alsoFor?: string[]; // who the service is for, shown as short tags
  solutions: string[];
  badges?: string[]; // short promises printed on the flyer
};

const D: Record<string, ServiceDetail> = {
  Plumbing: {
    title: "Plumbing Services", image: "/images/services/plumbing.webp", badges: ["Fast, reliable & professional service"],
    solutions: ["Leak detection & repairs", "Blocked drains & sewer cleaning", "Installation of taps, toilets & showers", "Water heater & solar water system servicing", "Borehole & water pump installation", "Water storage (tanks) & piping systems"],
  },
  Electrical: {
    title: "Electrical Services", image: "/images/services/electrical.webp",
    solutions: ["Fault finding & repairs", "Electrical installations & upgrades", "Lighting (indoor & outdoor)", "Power backup (inverters & solar)", "Safety inspections & compliance"],
  },
  Carpentry: {
    title: "Carpentry Services", image: "/images/services/carpentry.webp",
    solutions: ["Custom furniture & fittings", "Cabinets, wardrobes & shelves", "Doors, frames & repairs", "Office and store fittings", "General woodwork & maintenance"],
  },
  Masonry: {
    title: "Masonry & Building Maintenance", image: "/images/services/masonry.webp",
    solutions: ["Wall construction & repairs", "Cabro & stonework installation", "Tiling (floors & walls)", "Plastering & skimming", "General building maintenance and renovations"],
  },
  Painting: {
    title: "Painting Services", image: "/images/services/painting.webp",
    solutions: ["Interior & exterior painting", "Wall preparation & repairs", "Professional, durable finishes", "Texture & decorative coatings", "Colour consultation"],
  },
  "Landscaping & Gardening": {
    title: "Landscaping & Gardening", image: "/images/services/landscaping-gardening.webp",
    solutions: ["Garden design & layout", "Lawn installation & maintenance", "Planting, pruning & hedge trimming", "Irrigation system installation", "Outdoor beautification for homes, estates & offices"],
  },
  "Solar Water & Energy": {
    title: "Solar Water & Energy Solutions", image: "/images/services/solar-water-energy.webp", badges: ["Sustainable", "Affordable", "Reliable"],
    solutions: ["Solar water heating systems", "Installation, servicing & maintenance", "Energy-saving solutions", "Systems for homes, estates & institutions"],
  },
  "Specialised Cleaning": {
    title: "Specialised Cleaning", image: "/images/services/laundry-upholstery.webp", badges: ["Fresh", "Hygienic", "Professional"],
    solutions: ["Carpet & curtain cleaning", "Upholstery cleaning (sofas, seats & office furniture)", "Deep sanitation for homes, offices & institutions", "Mattress cleaning & sanitising"],
  },
  Laundry: {
    title: "Professional Laundry", image: "/images/services/laundry.webp", badges: ["Fresh", "Hygienic", "Professional"],
    solutions: ["Household laundry", "Institutional & hospitality linen", "Collection and delivery arranged through the office", "Scheduled laundry for regular customers"],
  },
  Fumigation: {
    title: "Fumigation Services", image: "/images/services/fumigation.webp",
    solutions: ["General fumigation (homes & offices)", "Commercial premises, hotels & institutions", "Pre-occupation and post-construction fumigation", "Safe, approved & eco-friendly products"],
  },
  "Pest Control": {
    title: "Pest Control", image: "/images/services/pest-control.webp",
    solutions: ["Termite control", "Rodent (rats & mice) control", "Cockroach, ant & other insect control", "Inspection and ongoing prevention plans"],
  },
  "Bedbug Removal": {
    title: "Bedbug Removal", image: "/images/services/bedbug-removal.webp",
    solutions: ["Inspection to find the source", "Bedbug elimination for homes, hotels & institutions", "Treatment of beds, furniture & surrounding areas", "Follow-up visit to confirm the problem is gone"],
  },
  "Pet Control": {
    title: "Pet Control", image: "/images/services/pet-control-trap.webp",
    solutions: ["Flea and tick treatment for homes and compounds", "Removal of unwanted animals, handled humanely", "Advice on keeping pets and pests apart", "Treatment of areas pets use"],
  },
  "Moving & Storage": {
    title: "Moving & Storage", image: "/images/services/moving-storage.webp",
    solutions: ["Home and apartment moves", "Office and commercial relocation", "Careful packing, loading and unloading", "Short and long-term storage"],
  },
  "Curtains & Draping": {
    title: "Curtains & Draping", image: "/images/services/curtains-draping.webp",
    solutions: ["Curtain and drapery making", "Measuring, fitting and hanging", "Curtain rails and tracks", "Alterations and repairs", "For homes, offices and institutions"],
  },
  "Cushions & Seat Repairs": {
    title: "Cushions & Seat Repairs", image: "/images/services/cushions-seat-repairs.webp",
    solutions: ["Cushion repair, refilling and making", "Sofa and seat repairs", "Re-covering and upholstery fixes", "Office and home seating"],
  },
};

export const serviceDetail = (tradeName: string): ServiceDetail | undefined => D[tradeName];
