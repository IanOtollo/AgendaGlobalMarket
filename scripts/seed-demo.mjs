// DEMO DATA ONLY. Adds 32 dummy pros (spread over all 9 trades, mixed experience, qualifications and ratings),
// a few dummy customers, and completed jobs that carry the ratings, so the admin and public site can be shown end to end.
// Everything goes in through the same path the admin uses (Convex applyChanges, or data/db.json locally), as ordinary
// records that can be edited, switched off, resigned or let go in the admin.
//
//   node scripts/seed-demo.mjs            add / refresh the demo data (safe to re-run; ids are fixed, nothing is duplicated)
//   node scripts/seed-demo.mjs --retire   after the demo: mark every demo pro as "let go" and hide them (nothing can be deleted)
//
// All demo ids start with "demo-". Phone numbers are fake (0700 000 xxx) and never shown publicly.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

const env = Object.fromEntries(
  (existsSync(".env.local") ? readFileSync(".env.local", "utf8").split(/\r?\n/) : []).filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
const retire = process.argv.includes("--retire");
const areas = JSON.parse(readFileSync("data/areas.json", "utf8"));
const areaBy = Object.fromEntries(areas.map((a) => [a.name, a]));

let seed = 20260601;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// [name, trade, years, area, qualifications, fromPrice, availability, languages, rating profile, status]
// profile: "top" ~4.8, "good" ~4.3, "mixed" ~3.6, "weak" ~2.8, "new" = no ratings yet
const L1 = ["English", "Swahili"], L2 = ["English", "Swahili", "Kikuyu"], L3 = ["English", "Swahili", "Luo"], L4 = ["Swahili", "Kamba"];
const PROS = [
  // Plumbing
  ["James Mwangi", "Plumbing", 14, "Kilimani", ["Master Plumber, Grade I", "NITA Certified", "Gas Safety Certificate"], 1500, "today", L1, "top"],
  ["Peter Otieno", "Plumbing", 8, "South B", ["Certified Plumber, Grade II", "Water Treatment Course"], 1200, "week", L3, "good"],
  ["Samuel Kiptoo", "Plumbing", 3, "Embakasi", ["Plumbing Trade Test Grade III"], 800, "today", L1, "mixed"],
  ["Brian Njoroge", "Plumbing", 1, "Roysambu", [], 600, "week", L2, "new"],
  // Electrical
  ["David Kamau", "Electrical", 16, "Westlands", ["Electrical Engineer Diploma", "EPRA Class A Licence", "Solar PV Installer"], 2000, "today", L2, "top"],
  ["Michael Ochieng", "Electrical", 9, "Kasarani", ["EPRA Class B Licence", "Wiring Inspection Certificate"], 1500, "week", L3, "good"],
  ["Kevin Mutua", "Electrical", 4, "Syokimau", ["EPRA Class C Licence"], 1000, "booked", L4, "mixed"],
  ["Allan Kibet", "Electrical", 2, "Ongata Rongai", ["Electrical Trade Test Grade III"], 800, "today", L1, "weak"],
  // Carpentry
  ["Joseph Wanyama", "Carpentry", 18, "Lavington", ["Master Carpenter", "Furniture Design Certificate"], 2500, "week", L1, "top"],
  ["Daniel Mburu", "Carpentry", 10, "Ruaka", ["Carpentry & Joinery Grade I", "CNC Router Operation"], 1800, "today", L2, "good"],
  ["Collins Odhiambo", "Carpentry", 5, "Githurai", ["Carpentry Trade Test Grade II"], 1200, "week", L3, "mixed"],
  // Masonry
  ["George Kariuki", "Masonry", 20, "Karen", ["Foreman Mason, Grade I", "Site Safety Certificate", "Stone Cutting Certificate"], 3000, "week", L2, "top"],
  ["Patrick Wekesa", "Masonry", 11, "Kahawa", ["Masonry Trade Test Grade I", "Tiling Specialist"], 2000, "today", L1, "good"],
  ["Stephen Mwende", "Masonry", 6, "Donholm", ["Masonry Trade Test Grade II"], 1500, "booked", L4, "good"],
  ["Hassan Abdi", "Masonry", 2, "Eastleigh", [], 1000, "today", ["English", "Swahili", "Somali"], "weak"],
  // Painting
  ["Moses Kimani", "Painting", 12, "Kileleshwa", ["Professional Painter Grade I", "Spray Painting Certificate", "Dulux Accredited Applicator"], 1800, "today", L2, "top"],
  ["Jackson Rotich", "Painting", 7, "Thika Road", ["Painting & Decorating Grade II"], 1300, "week", L1, "good"],
  ["Eric Simiyu", "Painting", 3, "Pangani", ["Painting Trade Test Grade III"], 900, "week", L1, "mixed"],
  // Landscaping & Gardening
  ["Grace Wambui", "Landscaping & Gardening", 13, "Runda", ["Horticulture Diploma", "Landscape Design Certificate"], 2000, "today", L2, "top"],
  ["Tom Mugo", "Landscaping & Gardening", 6, "Muthaiga", ["Certificate in Horticulture", "Irrigation Installer"], 1400, "week", L2, "good"],
  ["Cynthia Achieng", "Landscaping & Gardening", 2, "Parklands", ["Gardening Short Course"], 900, "today", L3, "mixed"],
  // Fumigation & Pest Control
  ["Dennis Maina", "Fumigation & Pest Control", 10, "Madaraka", ["Pest Control Operator Licence (PCPB)", "Fumigation Safety Certificate"], 2500, "today", L2, "top"],
  ["Felix Owino", "Fumigation & Pest Control", 5, "Kangemi", ["PCPB Registered Technician", "Bedbug Treatment Course"], 1800, "week", L3, "good"],
  ["Ian Chege", "Fumigation & Pest Control", 1, "Nairobi West", ["Pest Control Short Course"], 1200, "booked", L1, "new"],
  // Laundry & Upholstery
  ["Esther Wairimu", "Laundry & Upholstery", 9, "South C", ["Upholstery Cleaning Certificate", "Commercial Laundry Operations"], 1500, "today", L2, "top"],
  ["Lucy Atieno", "Laundry & Upholstery", 4, "Riverside", ["Carpet & Curtain Cleaning Course"], 1000, "week", L3, "good"],
  ["Mary Naliaka", "Laundry & Upholstery", 2, "Ngara", [], 800, "today", L1, "weak"],
  ["Ruth Cheptoo", "Laundry & Upholstery", 7, "Hurlingham", ["Deep Sanitation Certificate", "Upholstery Cleaning Certificate"], 1400, "week", L1, "mixed"],
  // Solar Water & Energy
  ["Victor Onyango", "Solar Water & Energy", 11, "Langata", ["Solar PV Installer (EPRA)", "Solar Water Heating Certificate", "Electrical Diploma"], 3500, "week", L3, "top"],
  ["Nelson Karanja", "Solar Water & Energy", 6, "Kitisuru", ["Solar Water Heating Certificate", "EPRA Class C Licence"], 2500, "today", L2, "good"],
  ["Abdi Mohamed", "Solar Water & Energy", 3, "Gigiri", ["Solar Installation Short Course"], 1800, "booked", ["English", "Swahili", "Somali"], "mixed"],
  ["Wilson Ndungu", "Solar Water & Energy", 1, "Kawangware", [], 1200, "week", L2, "new"],
  // Added last on purpose so earlier records keep their ids. Plumbing is the busiest trade, so it has the most pros.
  ["Isaac Kipchirchir", "Plumbing", 12, "Upper Hill", ["Certified Plumber, Grade I", "Borehole & Pump Installation"], 1600, "today", L1, "good"],
  ["Rose Mutheu", "Plumbing", 5, "Kasarani", ["Certified Plumber, Grade II"], 1000, "week", L4, "good"],
  ["Gideon Barasa", "Plumbing", 2, "Kawangware", ["Plumbing Trade Test Grade III"], 700, "booked", L1, "mixed"],
];
// Two of the demo pros show the other states: one switched off (hidden from the site), one who has resigned.
const SWITCHED_OFF = "Allan Kibet", RESIGNED = "Mary Naliaka";

const BIOS = {
  Plumbing: "Installs, repairs and maintains household and commercial plumbing: taps, drains, water heaters and pipework.",
  Electrical: "Wiring, fault finding, lighting and board upgrades for homes and small businesses.",
  Carpentry: "Builds and repairs doors, cabinets, wardrobes, roofing timber and made-to-measure furniture.",
  Masonry: "Walling, plastering, tiling, floors and general building and repair work.",
  Painting: "Interior and exterior painting, surface preparation and finishing.",
  "Landscaping & Gardening": "Garden design, lawn care, planting, pruning and irrigation for homes and compounds.",
  "Fumigation & Pest Control": "Safe treatment and prevention for cockroaches, bedbugs, rodents, termites and other pests.",
  "Laundry & Upholstery": "Carpet, curtain and upholstery cleaning, household and institutional laundry and sanitation.",
  "Solar Water & Energy": "Solar water heating and solar power installation, servicing and repairs.",
};
const COMMENTS = {
  5: ["Excellent work, neat and on time.", "Very professional. Would hire again.", "Fixed the problem the first time. Great job.", "Polite, quick and clean. Highly recommended.", "Better than expected for the price."],
  4: ["Good job overall, finished as agreed.", "Reliable and did quality work.", "Happy with the result. Arrived a little late.", "Solid work and fair price."],
  3: ["Work was okay but took longer than expected.", "Decent job, some small touch-ups needed.", "Average. Communication could be better."],
  2: ["Arrived late and the work needed a second visit.", "Not fully satisfied with the finish."],
  1: ["Did not complete the job as agreed."],
};
const WEIGHTS = {
  top: [0, 0, 0.04, 0.16, 0.8], good: [0, 0.02, 0.1, 0.43, 0.45], mixed: [0.04, 0.12, 0.3, 0.34, 0.2], weak: [0.14, 0.26, 0.34, 0.18, 0.08], new: [0, 0, 0, 0, 0],
};
const star = (w) => { let r = rnd(), i = 0; for (; i < 4; i++) { r -= w[i]; if (r < 0) break; } return i + 1; };

const CUSTOMERS = [
  ["Wanjiru Kamande", "Kilimani Road, Nairobi"], ["Otieno Ouma", "Ngong Road, Nairobi"], ["Amina Hussein", "Eastleigh 12th Street"],
  ["Mark Githinji", "Lavington Green"], ["Faith Njeri", "Thika Road Mall area"], ["Brian Kosgei", "South B Estate"],
  ["Lilian Adhiambo", "Karen Road"], ["Sanjay Patel", "Parklands Avenue"], ["Naomi Waithera", "Westlands, Woodvale Grove"], ["Hassan Noor", "Embakasi Village"],
].map(([name, address], i) => ({ id: `demo-c${i + 1}`, name, phone: `0700 000 ${String(100 + i).padStart(3, "0")}`, address }));

const monthsAgo = (m, d) => { const t = new Date(); t.setDate(t.getDate() - Math.floor(m * 30 + d)); return t; };
const providers = [], workOrders = [], ratings = [];
let woNo = 1;
PROS.forEach(([name, category, years, area, qualifications, fromPrice, availability, languages, profile], i) => {
  const id = `demo-p${String(i + 1).padStart(2, "0")}`;
  const joined = monthsAgo(Math.min(years * 12, 60) + 2, 0);
  const prov = {
    id, name, category, qualifications, years, area, lat: areaBy[area].lat, lng: areaBy[area].lng,
    bio: `${years >= 10 ? "Senior" : years >= 4 ? "Experienced" : "Up-and-coming"} ${category.toLowerCase()} professional in ${area}. ${BIOS[category]}`,
    active: name !== SWITCHED_OFF, phone: `0700 000 ${String(200 + i).padStart(3, "0")}`, email: `${slugify(name)}@demo.example`,
    idNumber: String(30000000 + Math.floor(rnd() * 9000000)), joinedOn: joined.toISOString().slice(0, 10),
    employment: name === RESIGNED ? "resigned" : "active", slug: slugify(name), fromPrice, availability, languages,
    serviceRadiusKm: pick([5, 8, 10, 15, 20]),
    ...(name === RESIGNED ? { leftOn: monthsAgo(1, 5).toISOString().slice(0, 10), leftReason: "Relocated to another county (demo)" } : {}),
  };
  if (retire) Object.assign(prov, { active: false, employment: "terminated", leftOn: new Date().toISOString().slice(0, 10), leftReason: "Demo profile retired" });
  providers.push(prov);
  const n = profile === "new" ? 0 : profile === "top" ? 9 + Math.floor(rnd() * 6) : profile === "good" ? 6 + Math.floor(rnd() * 5) : 3 + Math.floor(rnd() * 4);
  for (let k = 0; k < n; k++) {
    const stars = star(WEIGHTS[profile]);
    const when = monthsAgo(rnd() * 9, rnd() * 20);
    const cust = pick(CUSTOMERS), woId = `demo-w${String(woNo).padStart(3, "0")}`;
    const price = Math.round((fromPrice * (1 + rnd() * 2.5)) / 50) * 50;
    workOrders.push({
      id: woId, no: `WO-DEMO-${String(woNo++).padStart(3, "0")}`, customerId: cust.id, category, title: `${category} job (demo)`,
      description: "Completed demo job.", providerId: id, status: "completed", priority: "normal", type: "Repair", area,
      date: when.toISOString().slice(0, 10), time: "09:00", duration: 2, price, billable: true, notes: "", createdAt: when.toISOString(),
      payments: [{ id: `${woId}-pay`, amount: price, method: pick(["Cash", "M-Pesa", "Bank"]), at: when.toISOString() }],
    });
    ratings.push({ id: `demo-r${String(woNo - 1).padStart(3, "0")}`, workOrderId: woId, providerId: id, stars, comment: rnd() < 0.8 ? pick(COMMENTS[stars]) : "", createdAt: when.toISOString() });
  }
});

const upserts = [
  ...providers.map((d) => ({ coll: "providers", rid: d.id, data: d })),
  ...(retire ? [] : [
    ...CUSTOMERS.map((d) => ({ coll: "customers", rid: d.id, data: d })),
    ...workOrders.map((d) => ({ coll: "workOrders", rid: d.id, data: d })),
    ...ratings.map((d) => ({ coll: "ratings", rid: d.id, data: d })),
  ]),
];

if (env.CONVEX_URL && env.APP_SECRET) {
  const client = new ConvexHttpClient(env.CONVEX_URL);
  for (let i = 0; i < upserts.length; i += 60)
    await client.mutation(anyApi.db.applyChanges, { secret: env.APP_SECRET, by: "demo-seed", upserts: upserts.slice(i, i + 60) });
  console.log(`Convex (${env.CONVEX_URL}): wrote ${upserts.length} records.`);
} else {
  const file = "data/db.json";
  const db = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  for (const c of ["providers", "customers", "requests", "workOrders", "ratings"]) db[c] ??= [];
  db.settings ??= { businessName: "One Agenda Global Market", adminPhone: "" };
  for (const u of upserts) { const l = db[u.coll], at = l.findIndex((x) => x.id === u.rid); if (at >= 0) l[at] = u.data; else l.push(u.data); }
  mkdirSync("data", { recursive: true }); writeFileSync(file, JSON.stringify(db));
  console.log(`data/db.json: wrote ${upserts.length} records.`);
}
console.log(retire ? `Retired ${providers.length} demo pros.` : `${providers.length} pros, ${CUSTOMERS.length} customers, ${workOrders.length} jobs, ${ratings.length} ratings.`);
