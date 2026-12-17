// The client's four service divisions, pasted word for word from his "Proposed website content" (Dec 2026).
// Keep the wording as written: do not edit it here without the client's approval.
export type Division = {
  slug: string; letter: string; name: string; short: string; tagline: string; // short = our own compact label for tight spaces (not client copy)
  intro: string[]; lead: string; // intro paragraphs; the line that introduces the list
  groups: { title?: string; items: string[] }[];
  closing: string[];
  image: string; // under /public/images (divisions/ and services/)
  trades: string[]; // the service pages (names in DEFAULT_TRADES) that belong to this division
};

export const DIVISIONS: Division[] = [
  {
    slug: "home-maintenance-repairs", short: "Home Maintenance", letter: "A", name: "Home Maintenance & Repairs", tagline: "Keeping Your Property in Perfect Working Order.",
    intro: ["We provide practical and reliable maintenance and repair solutions to help homeowners and property managers maintain the functionality, safety and appearance of their properties."],
    lead: "Our services include:",
    groups: [{ items: [
      "Plumbing and sanitary installations.", "Electrical repairs and installations.", "Painting and decorating.", "Masonry and building repairs.", "Carpentry and joinery.",
      "Solar water heating systems and repairs.", "General household repairs and maintenance.",
    ] }],
    closing: ["From minor repairs to essential property improvements, our objective is to provide dependable workmanship and solutions that last."],
    image: "/images/divisions/home-maintenance.webp",
    trades: ["Plumbing", "Electrical", "Painting", "Masonry", "Carpentry", "Solar Water & Energy"],
  },
  {
    slug: "specialist-cleaning-laundry-home-care", short: "Cleaning & Laundry", letter: "B", name: "Specialist Cleaning, Laundry & Home Care", tagline: "Professional Cleaning. Exceptional Care. A Fresher Living Environment.",
    intro: [
      "We provide specialised cleaning and laundry solutions designed to maintain cleanliness, freshness and hygiene in homes and workplaces.",
      "Our services cover everyday laundry requirements, household fabrics, furnishings and specialised cleaning needs.",
    ],
    lead: "",
    groups: [
      { title: "1. Laundry & Fabric Care", items: [
        "General clothes washing and laundry.", "Bedding, bedsheets and duvet cleaning.", "Blankets and bedcovers.", "Towels and household linen.", "Curtains and drapes.",
        "Sports shoes and sneakers cleaning.", "Caps, hats and other fabric accessories.", "Specialised garment care.",
      ] },
      { title: "2. Carpet & Upholstery Cleaning", items: [
        "Professional carpet cleaning.", "Sofa and upholstery cleaning.", "Mattress cleaning.", "Dining and household fabric upholstery.", "Specialist fabric and furnishing care.",
      ] },
      { title: "3. Deep Cleaning & Interior Care", items: [
        "General household deep cleaning.", "Kitchen and bathroom cleaning.", "Interior and floor cleaning.", "Specialised household cleaning.", "Move-in and move-out cleaning.",
      ] },
    ],
    closing: [
      "Our objective is to provide convenient, dependable and professional cleaning solutions that help keep your home and workplace clean, fresh and comfortable.",
      "From everyday laundry to specialised fabric and upholstery cleaning, One Agenda takes care of the details that matter.",
    ],
    image: "/images/divisions/cleaning-laundry.webp",
    trades: ["Specialised Cleaning", "Laundry", "Curtains & Draping", "Cushions & Seat Repairs", "Moving & Storage"],
  },
  {
    slug: "pest-control-hygiene", short: "Pest Control", letter: "C", name: "Pest Control & Hygiene Services", tagline: "Protecting Your Home. Safeguarding Your Environment.",
    intro: [
      "A clean and comfortable property also requires effective pest prevention and control.",
      "We provide specialised pest-control and treatment services designed to address common household and property-related pest challenges.",
    ],
    lead: "Our services include:",
    groups: [{ items: [
      "Bedbug treatment and eradication.", "General household pest control.", "Residential and commercial fumigation.", "Preventive pest-control treatments.", "Specialised pest-management solutions.",
    ] }],
    closing: ["Our focus is to help clients maintain healthier, safer and more hygienic environments through appropriate treatment and preventive measures."],
    image: "/images/divisions/pest-control-hygiene.webp",
    trades: ["Bedbug Removal", "Pest Control", "Fumigation", "Pet Control"],
  },
  {
    slug: "outdoor-garden-property-care", short: "Outdoor & Garden", letter: "D", name: "Outdoor, Garden & Property Care", tagline: "Beautiful Outdoor Spaces. Well-Maintained Properties.",
    intro: [
      "The appearance and condition of outdoor spaces contribute significantly to the overall appeal and value of a property.",
      "We provide outdoor care and maintenance services designed to keep residential and commercial surroundings attractive, clean and functional.",
    ],
    lead: "Our services include:",
    groups: [{ items: ["Landscaping.", "Gardening and lawn maintenance.", "Compound cleaning.", "Garden improvement and upkeep.", "General outdoor property care."] }],
    closing: ["Whether maintaining an existing garden or improving an outdoor space, we aim to deliver practical and visually appealing results."],
    image: "/images/divisions/outdoor-garden.webp",
    trades: ["Landscaping & Gardening"],
  },
];

export const divisionBySlug = (slug: string) => DIVISIONS.find((d) => d.slug === slug);
export const divisionOfTrade = (tradeName: string) => DIVISIONS.find((d) => d.trades.includes(tradeName));

// Site-wide copy, also pasted from the client's document.
export const COPY = {
  about: {
    heading: "Professional Care. Reliable Solutions. One Trusted Partner.",
    paragraphs: [
      "One Agenda Global Markets is a professional home maintenance and property-care solutions provider committed to keeping residential and commercial properties functional, clean, safe and well maintained.",
      "We bring together skilled personnel, practical expertise and dependable service delivery to provide a comprehensive range of home maintenance, specialist cleaning, laundry, pest-control and outdoor property-care solutions.",
      "Our approach is built around convenience, quality workmanship, responsiveness and customer satisfaction. Whether it is a routine household repair, a specialised cleaning assignment or a property-care requirement, we strive to deliver solutions that meet professional standards and give our clients peace of mind.",
      "At One Agenda Global Markets, we believe that maintaining a property should be straightforward, dependable and professionally managed.",
    ],
    closing: "One Provider. Multiple Solutions. Professional Home Care.",
  },
  servicesIntro: "We organise our services into four specialised categories, providing clients with convenient access to professional solutions under one trusted provider.",
  why: {
    heading: "Why Choose One Agenda Global Markets?", tagline: "Professional Service. Dependable People. Peace of Mind.",
    intro: ["Choosing the right service provider makes all the difference.", "At One Agenda Global Markets, we are committed to providing a professional and convenient service experience built around the needs of our clients."],
    points: [
      ["Professional Personnel", "We engage skilled and capable service personnel with the relevant practical experience to undertake assigned work."],
      ["Convenience", "Access multiple home maintenance and property-care services through one service provider."],
      ["Reliability", "We value punctuality, responsiveness and the importance of delivering on our commitments."],
      ["Quality Workmanship", "We emphasise attention to detail, appropriate working practices and quality service delivery."],
      ["Customer Satisfaction", "We listen to our clients, understand their requirements and strive to deliver solutions that meet their expectations."],
    ] as [string, string][],
  },
  who: {
    heading: "Who We Serve",
    intro: "Our services are designed for individuals, households and organisations seeking dependable property-care solutions.",
    lead: "We serve:",
    items: [
      "Homeowners and residential households.", "Apartment and condominium residents.", "Residential estates and gated communities.", "Property owners and landlords.",
      "Expatriates and diplomatic households.", "Embassies and foreign missions.", "Corporate offices and commercial establishments.",
    ],
    closing: "Whether you require an individual service or assistance across several property-care needs, One Agenda Global Markets is ready to assist.",
  },
  commitment: {
    heading: "Our Service Commitment", tagline: "Your Property Deserves Professional Attention.",
    paragraphs: [
      "We understand that inviting a service provider into your home or workplace requires confidence and trust.",
      "That is why we place importance on professionalism, respectful conduct, responsible workmanship and clear communication.",
      "From the initial enquiry to the completion of an assignment, our intention is to make the experience convenient, transparent and satisfactory.",
      "We want every client to feel confident that their property is receiving the attention it deserves.",
    ],
  },
  request: {
    heading: "Request a Service", tagline: "Professional Solutions Are Just One Call Away.",
    body: ["Whether you need a plumber, electrician, painter, specialist cleaning team, laundry service, pest-control service or professional garden care, we are ready to help.", "Tell us what you need, and our team will assist you with the appropriate service arrangements."],
  },
  contact: {
    heading: "Let's Take Care of Your Property.",
    body: ["We welcome enquiries from homeowners, property owners, residential estates, diplomatic households and corporate clients.", "Get in touch with One Agenda Global Markets and let us help you find the right solution for your property-care needs."],
    sign: "Your Property. Our Priority. Professional Care You Can Trust.",
  },
} as const;
