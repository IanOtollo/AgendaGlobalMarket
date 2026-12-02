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
import { randomBytes, scryptSync } from "node:crypto";
import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

const env = Object.fromEntries(
  (existsSync(".env.local") ? readFileSync(".env.local", "utf8").split(/\r?\n/) : []).filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
const retire = process.argv.includes("--retire");
// Every demo pro can sign in with their name-based address and this shared password (override with DEMO_PRO_PASSWORD).
const DEMO_PRO_PASSWORD = process.env.DEMO_PRO_PASSWORD ?? "demo";
// Sign-in name: first and last name run together, lower case, plus @gmail.com (Esther Wairimu -> estherwairimu@gmail.com).
const login = (name) => name.toLowerCase().replace(/[^a-z]/g, "");
const hashPw = (pw) => { const salt = randomBytes(16); return `scrypt:${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`; };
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
// Pros 36 to 100, generated with their own seeded generator so the first 35 never change.
// Uneven on purpose: busy trades get many pros, niche ones few. Totals: Plumbing 18, Electrical 15, Masonry 12, Painting 11,
// Laundry 10, Solar 10, Carpentry 9, Landscaping 8, Pest control 7.
{
  let s2 = 777;
  const r2 = () => ((s2 = (s2 * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const p2 = (a) => a[Math.floor(r2() * a.length)];
  const MEN = ["Alex", "Benson", "Caleb", "Charles", "Duncan", "Edwin", "Emmanuel", "Francis", "Geoffrey", "Harrison", "Henry", "Hillary", "Jacob", "John", "Julius", "Kennedy", "Lawrence", "Martin", "Maurice", "Nicholas", "Oscar", "Paul", "Philip", "Reuben", "Robert", "Silas", "Simon", "Timothy", "Titus", "Vincent", "Walter", "Zachary", "Anthony", "Boniface", "Cosmas", "Dominic", "Elijah", "Festus", "Gabriel", "Humphrey"];
  const WOMEN = ["Agnes", "Beatrice", "Caroline", "Dorcas", "Elizabeth", "Faith", "Gladys", "Hellen", "Irene", "Jane", "Joyce", "Karen", "Lydia", "Margaret", "Nancy", "Purity", "Rebecca", "Sarah", "Susan", "Winnie", "Eunice", "Mercy", "Pauline", "Judith", "Veronica", "Lilian"];
  const SUR = ["Kamau", "Otieno", "Mwangi", "Njuguna", "Omondi", "Kiprop", "Wafula", "Mutiso", "Karanja", "Owuor", "Cheruiyot", "Nyaga", "Gitau", "Onyango", "Kilonzo", "Waweru", "Odera", "Langat", "Muriithi", "Juma", "Ndirangu", "Okello", "Kimutai", "Macharia", "Nzioka", "Barasa", "Mugambi", "Wekesa", "Kiplagat", "Ogola", "Mbugua", "Kamunya", "Amollo", "Gathogo", "Mwai", "Opiyo", "Kabiru", "Sang", "Nduta", "Wangari"];
  const POOL = {
    Plumbing: ["Certified Plumber, Grade I", "Certified Plumber, Grade II", "Plumbing Trade Test Grade III", "NITA Certified", "Gas Safety Certificate", "Water Treatment Course", "Borehole & Pump Installation"],
    Electrical: ["EPRA Class A Licence", "EPRA Class B Licence", "EPRA Class C Licence", "Electrical Trade Test Grade II", "Wiring Inspection Certificate", "Solar PV Installer", "Electrical Engineer Diploma"],
    Carpentry: ["Master Carpenter", "Carpentry & Joinery Grade I", "Carpentry Trade Test Grade II", "Furniture Design Certificate", "CNC Router Operation", "Roofing Timber Certificate"],
    Masonry: ["Foreman Mason, Grade I", "Masonry Trade Test Grade I", "Masonry Trade Test Grade II", "Site Safety Certificate", "Tiling Specialist", "Stone Cutting Certificate", "Plastering Certificate"],
    Painting: ["Professional Painter Grade I", "Painting & Decorating Grade II", "Spray Painting Certificate", "Dulux Accredited Applicator", "Painting Trade Test Grade III", "Wall Finishes Course"],
    "Landscaping & Gardening": ["Horticulture Diploma", "Certificate in Horticulture", "Landscape Design Certificate", "Irrigation Installer", "Gardening Short Course", "Turf Management Course"],
    "Fumigation & Pest Control": ["Pest Control Operator Licence (PCPB)", "PCPB Registered Technician", "Fumigation Safety Certificate", "Bedbug Treatment Course", "Rodent Control Certificate"],
    "Laundry & Upholstery": ["Upholstery Cleaning Certificate", "Commercial Laundry Operations", "Carpet & Curtain Cleaning Course", "Deep Sanitation Certificate", "Stain Removal Course"],
    "Solar Water & Energy": ["Solar PV Installer (EPRA)", "Solar Water Heating Certificate", "EPRA Class C Licence", "Electrical Diploma", "Solar Installation Short Course", "Battery Systems Course"],
  };
  const BASE = { Plumbing: 1000, Electrical: 1200, Carpentry: 1500, Masonry: 1600, Painting: 1200, "Landscaping & Gardening": 1200, "Fumigation & Pest Control": 1600, "Laundry & Upholstery": 1000, "Solar Water & Energy": 2200 };
  // [trade, how many to add, share of them who are women]
  const PLAN = [["Plumbing", 11, 0.2], ["Electrical", 11, 0.2], ["Carpentry", 6, 0.15], ["Masonry", 8, 0.15], ["Painting", 8, 0.4], ["Landscaping & Gardening", 5, 0.6], ["Fumigation & Pest Control", 4, 0.5], ["Laundry & Upholstery", 6, 0.8], ["Solar Water & Energy", 6, 0.3]];
  const used = new Set(PROS.map((p) => p[0]));
  const langs = [L1, L1, L2, L3, L4, ["English", "Swahili", "Luhya"], ["English", "Swahili", "Kalenjin"]];
  const order = [];
  PLAN.forEach(([trade, n, womenShare]) => { for (let k = 0; k < n; k++) order.push([trade, k < Math.round(n * womenShare)]); });
  // shuffle so trades are not listed in blocks
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (const [trade, woman] of order) {
    let name; do { name = `${p2(woman ? WOMEN : MEN)} ${p2(SUR)}`; } while (used.has(name)); used.add(name);
    const years = Math.max(1, Math.min(22, Math.round(1 + r2() * r2() * 21 + r2() * 4)));
    const nq = years < 3 ? Math.floor(r2() * 2) : years < 8 ? 1 + Math.floor(r2() * 2) : 2 + Math.floor(r2() * 2);
    const quals = [...POOL[trade]].sort(() => r2() - 0.5).slice(0, nq);
    const u = r2();
    const profile = years <= 2 && u < 0.4 ? "new" : u < 0.2 ? "top" : u < 0.62 ? "good" : u < 0.9 ? "mixed" : "weak";
    const price = Math.round((BASE[trade] * (0.7 + years / 14 + r2() * 0.3)) / 100) * 100;
    PROS.push([name, trade, years, p2(areas).name, quals, price, p2(["today", "today", "week", "week", "booked"]), p2(langs), profile]);
  }
}
// The business now offers 14 services. The pros above were written for 9 trades, so the two merged trades are split here,
// deterministically (by position, no random numbers, so nothing else in the seed changes). Counts stay uneven on purpose.
{
  const SPLIT = {
    "Fumigation & Pest Control": ["Pest Control", "Fumigation", "Bedbug Removal", "Pest Control", "Pet Control", "Fumigation", "Bedbug Removal", "Pest Control", "Pet Control", "Fumigation", "Pest Control"],
    "Laundry & Upholstery": ["Laundry", "Specialised Cleaning", "Moving & Storage", "Specialised Cleaning", "Laundry", "Moving & Storage", "Specialised Cleaning", "Laundry", "Moving & Storage", "Specialised Cleaning"],
  };
  const OWN = {
    "Moving & Storage": ["Logistics & Removals Certificate", "Heavy Goods Handling Course", "Furniture Packing Course", "Driving Licence (Class C)"],
    "Pet Control": ["Animal Handling Certificate", "Pest Control Operator Licence (PCPB)"],
  };
  const seen = {};
  PROS.forEach((row) => {
    const seq = SPLIT[row[1]];
    if (!seq) return;
    const k = (seen[row[1]] = (seen[row[1]] ?? -1) + 1);
    row[1] = seq[k % seq.length];
    const own = OWN[row[1]];
    if (own) row[4] = own.slice(k % 2, (k % 2) + (row[2] < 3 ? 1 : 2));
  });
}
// Two of the demo pros show the other states: one switched off (hidden from the site), one who has resigned.
const SWITCHED_OFF = "Allan Kibet", RESIGNED = "Mary Naliaka";

const BIOS = {
  Plumbing: "Installs, repairs and maintains household and commercial plumbing: taps, drains, water heaters and pipework.",
  Electrical: "Wiring, fault finding, lighting and board upgrades for homes and small businesses.",
  Carpentry: "Builds and repairs doors, cabinets, wardrobes, roofing timber and made-to-measure furniture.",
  Masonry: "Walling, plastering, tiling, floors and general building and repair work.",
  Painting: "Interior and exterior painting, surface preparation and finishing.",
  "Landscaping & Gardening": "Garden design, lawn care, planting, pruning and irrigation for homes and compounds.",
  Fumigation: "Safe, approved fumigation for homes, offices and commercial premises.",
  "Pest Control": "Treatment and prevention for cockroaches, rodents, termites, ants and other pests.",
  "Bedbug Removal": "Inspection and thorough bedbug elimination for homes, hotels and institutions.",
  "Pet Control": "Humane flea, tick and unwanted-animal control around homes and compounds.",
  "Specialised Cleaning": "Carpet, curtain and upholstery cleaning and deep sanitation.",
  Laundry: "Household and institutional laundry, collected and returned.",
  "Moving & Storage": "Careful home and office moves, packing, loading and short-term storage.",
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
    active: name !== SWITCHED_OFF, phone: `0700 000 ${String(200 + i).padStart(3, "0")}`, email: `${login(name)}@gmail.com`, loginId: `${login(name)}@gmail.com`,
    idNumber: String(30000000 + Math.floor(rnd() * 9000000)), joinedOn: joined.toISOString().slice(0, 10),
    verification: profile === "new" ? { status: "pending" } : { status: "verified", on: new Date(joined.getTime() + 21 * 86400000).toISOString().slice(0, 10), checks: years >= 4 && qualifications.length ? ["Identity confirmed", "Qualifications sighted", "References contacted", "Certificate of good conduct"] : ["Identity confirmed", "Qualifications sighted", "Certificate of good conduct"] },
    employment: name === RESIGNED ? "resigned" : "active", slug: slugify(name), fromPrice, availability,
    serviceRadiusKm: pick([5, 8, 10, 15, 20]),
    ...(name === RESIGNED ? { leftOn: monthsAgo(1, 5).toISOString().slice(0, 10), leftReason: "Relocated to another county (demo)" } : {}),
  };
  if (retire) Object.assign(prov, { loginId: undefined, active: false, employment: "terminated", leftOn: new Date().toISOString().slice(0, 10), leftReason: "Demo profile retired" });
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

// Jobs in every other state, so the dashboard shows real numbers instead of 0: awaiting assignment (some urgent), scheduled
// (today and the coming week), in progress right now, and a few completed jobs that are unpaid or part paid (outstanding
// balance). Own generator, so the 100 pros and their ratings above never change. Dates are relative to the day you run
// the seed, so re-run it just before a demo to keep "today" fresh.
const live = [];
{
  let s3 = 4242;
  const r3 = () => ((s3 = (s3 * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const p3 = (a) => a[Math.floor(r3() * a.length)];
  const ymd = (d) => d.toISOString().slice(0, 10);
  const staff = providers.filter((p) => p.employment === "active" && p.active);
  const taken = new Set();
  const TITLES = {
    Plumbing: ["Leaking kitchen tap", "Blocked bathroom drain", "Water heater installation", "Burst pipe repair"],
    Electrical: ["Faulty socket circuit", "New lighting installation", "Distribution board upgrade", "Power tripping fault"],
    Carpentry: ["Wardrobe fitting", "Door frame repair", "Kitchen cabinet installation", "Roof timber repair"],
    Masonry: ["Perimeter wall repair", "Floor tiling", "Plastering of two rooms", "Gate pillar construction"],
    Painting: ["Repaint living room", "Exterior wall painting", "Office repaint", "Ceiling touch-up"],
    "Landscaping & Gardening": ["Lawn and hedge trimming", "New flower bed planting", "Compound clean-up", "Irrigation setup"],
    Fumigation: ["Office fumigation", "Pre-occupation fumigation", "Restaurant fumigation"],
    "Pest Control": ["Cockroach treatment", "Rodent control", "Termite inspection", "Ant control"],
    "Bedbug Removal": ["Bedbug treatment", "Hotel room bedbug treatment", "Bedbug follow-up visit"],
    "Pet Control": ["Flea treatment", "Tick control in compound", "Stray animal removal"],
    "Specialised Cleaning": ["Sofa set cleaning", "Carpet deep clean", "Curtain cleaning", "Mattress sanitation"],
    Laundry: ["Household laundry collection", "Hotel linen laundry", "Weekly laundry service"],
    "Moving & Storage": ["Two-bedroom apartment move", "Office relocation", "Furniture storage"],
    "Solar Water & Energy": ["Solar water heater service", "Panel installation quote", "Inverter fault check", "Battery replacement"],
  };
  const trades = Object.keys(TITLES);
  let n = 1;
  const make = (status, opts = {}) => {
    const category = opts.category ?? p3(trades);
    const cust = p3(CUSTOMERS), title = p3(TITLES[category]);
    const pro = opts.unassigned ? null : p3(staff.filter((p) => p.category === category));
    const id = `demo-x${String(n).padStart(3, "0")}`, no = `WO-DEMO-X${String(n++).padStart(3, "0")}`;
    const price = Math.round((1500 + r3() * 9000) / 100) * 100;
    const wo = { id, no, customerId: cust.id, category, title, description: `${title} (demo job).`, providerId: pro?.id ?? null, status, priority: opts.urgent ? "urgent" : "normal", type: p3(["Repair", "Installation", "Inspection", "Maintenance"]), area: pro?.area ?? p3(areas).name, billable: true, price, notes: "", createdAt: new Date(Date.now() - r3() * 3 * 86400000).toISOString() };
    if (opts.date && pro) {
      let time = opts.time;
      while (!time || taken.has(`${pro.id}|${opts.date}|${time}`)) time = `${String(8 + 2 * Math.floor(r3() * 5)).padStart(2, "0")}:00`;
      taken.add(`${pro.id}|${opts.date}|${time}`);
      Object.assign(wo, { date: opts.date, time, duration: opts.duration ?? 2 });
    }
    if (opts.paid) Object.assign(wo, { payments: [{ id: `${id}-pay`, amount: opts.paid, method: p3(["Cash", "M-Pesa", "Bank"]), at: wo.createdAt }] });
    live.push(wo);
  };
  // Operations start on Saturday 5 December 2026: nothing is scheduled before then. If the seed is run on or after that
  // day, "today" is used instead, so the dashboard always has jobs for today.
  const todayStr = ymd(new Date());
  const START = todayStr > "2026-12-05" ? todayStr : "2026-12-05";
  const day = (k) => ymd(new Date(new Date(START + "T12:00:00Z").getTime() + k * 86400000));
  const past = (k) => ymd(new Date(Date.now() - k * 86400000)); // history, always before today
  const hr = new Date().getHours();
  const nowHour = START === todayStr ? Math.max(6, Math.min(20, hr - 1)) : 8;
  for (let i = 0; i < 14; i++) make("new", { unassigned: true, urgent: i < 4 });                 // awaiting assignment
  for (let i = 0; i < 8; i++) make("in_progress", { date: day(0), time: `${String(nowHour).padStart(2, "0")}:00`, duration: 3 }); // on a job from the first day
  for (let i = 0; i < 6; i++) make("scheduled", { date: day(0), urgent: i === 0 });             // later today
  for (let i = 0; i < 16; i++) make("scheduled", { date: day(1 + Math.floor(r3() * 13)) });     // the next two weeks
  for (let i = 0; i < 5; i++) make("cancelled", { date: past(1 + Math.floor(r3() * 5)) });
  for (let i = 0; i < 8; i++) {                                                                  // done, but money still owed
    const before = live.length;
    make("completed", { date: past(1 + Math.floor(r3() * 6)) });
    const w = live[before];
    if (i % 2) w.payments = [{ id: `${w.id}-pay`, amount: Math.round(w.price * 0.4 / 50) * 50, method: "M-Pesa", at: w.createdAt }];
  }
}

// Sample requests of every kind, so the admin Requests page shows what the website now collects.
const requests = [
  ["quote", "Wanjiru Kamande", "0700 000 301", "Plumbing", "Kilimani, Argwings Kodhek Rd", "Kitchen tap leaking under the sink, water collecting in the cabinet.", {}],
  ["booking", "Sanjay Patel", "0700 000 302", "Electrical", "Parklands, 3rd Avenue", "Two sockets in the study are dead since last night. Would like someone to come in the morning.", { preferredDate: "+2", preferredTime: "08:00" }],
  ["quote", "Naomi Waithera", "0700 000 303", "Painting", "Westlands, Woodvale Grove", "Repaint a three-bedroom apartment before a new tenant moves in.", {}],
  ["booking", "Amina Hussein", "0700 000 304", "Bedbug Removal", "Eastleigh, 12th Street", "Bedbugs in two bedrooms. Need an inspection and treatment this week.", { preferredDate: "+3", preferredTime: "12:00" }],
  ["corporate", "Daniel Kimathi", "daniel@riverside-apartments.example", "", "", "Monthly servicing and cleaning for a 40-unit apartment block in Kileleshwa, with a pest control schedule.", { organisation: "Riverside Apartments Management", propertyType: "Apartment or estate management", sites: "1 property" }],
  ["corporate", "Grace Atieno", "0700 000 306", "", "", "Annual maintenance contract for three office floors, including cleaning and fumigation.", { organisation: "Meridian Offices Ltd", propertyType: "Corporate office", sites: "2 to 5 properties" }],
  ["corporate", "Hotel manager", "0700 000 307", "", "", "Linen laundry, deep cleaning and quarterly pest control for a 60-room hotel.", { organisation: "Acacia Court Hotel", propertyType: "Hotel or hospitality", sites: "1 property" }],
  ["application", "Joseph Wafula", "0700 000 308", "Plumbing", "Kasarani", "", { years: 7, qualifications: "Plumbing Trade Test Grade II; borehole pump installation course." }],
  ["application", "Mercy Chebet", "0700 000 309", "Specialised Cleaning", "Lavington", "", { years: 4, qualifications: "Upholstery and carpet cleaning certificate." }],
  ["quote", "Mark Githinji", "0700 000 310", "Moving & Storage", "Lavington Green", "Move a two-bedroom house to Karen, with two days of storage in between.", {}],
  ["quote", "Brian Kosgei", "0700 000 311", "Pet Control", "South B Estate", "Fleas in the compound and around the dog kennel.", {}],
].map(([kind, name, contact, category, address, description, extra], i) => {
  const rec = { id: `demo-q${i + 1}`, kind, name, phone: contact.includes("@") ? "" : contact, ...(contact.includes("@") ? { email: contact } : {}), address, category, description,
    status: retire ? "dismissed" : "new", createdAt: new Date(Date.now() - (i * 5 + 2) * 3600000).toISOString() };
  for (const [k, v] of Object.entries(extra)) {
    rec[k] = k === "preferredDate" && typeof v === "string" && v.startsWith("+") ? new Date(Date.now() + Number(v) * 86400000).toISOString().slice(0, 10) : v;
  }
  return rec;
});

const upserts = [
  ...providers.map((d) => ({ coll: "providers", rid: d.id, data: d })),
  ...requests.map((d) => ({ coll: "requests", rid: d.id, data: d })), // on --retire they are written as dismissed
  ...(retire ? [] : [
    ...CUSTOMERS.map((d) => ({ coll: "customers", rid: d.id, data: d })),
    ...workOrders.map((d) => ({ coll: "workOrders", rid: d.id, data: d })),
    ...live.map((d) => ({ coll: "workOrders", rid: d.id, data: d })),
    ...ratings.map((d) => ({ coll: "ratings", rid: d.id, data: d })),
  ]),
];

if (env.CONVEX_URL && env.APP_SECRET) {
  const client = new ConvexHttpClient(env.CONVEX_URL);
  for (let i = 0; i < upserts.length; i += 60)
    await client.mutation(anyApi.db.applyChanges, { secret: env.APP_SECRET, by: "demo-seed", upserts: upserts.slice(i, i + 60) });
  console.log(`Convex (${env.CONVEX_URL}): wrote ${upserts.length} records.`);
  for (const p of providers) await client.mutation(anyApi.db.setCredential, { secret: env.APP_SECRET, key: p.id, value: retire ? "" : hashPw(DEMO_PRO_PASSWORD) });
  console.log(retire ? "Switched off every demo login." : `Set up ${providers.length} pro logins.`);
} else {
  const file = "data/db.json";
  const db = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  for (const c of ["providers", "customers", "requests", "workOrders", "ratings"]) db[c] ??= [];
  db.settings ??= { businessName: "One Agenda Global Market", adminPhone: "" };
  for (const u of upserts) { const l = db[u.coll], at = l.findIndex((x) => x.id === u.rid); if (at >= 0) l[at] = u.data; else l.push(u.data); }
  mkdirSync("data", { recursive: true }); writeFileSync(file, JSON.stringify(db));
  const cf = "data/creds.json", creds = existsSync(cf) ? JSON.parse(readFileSync(cf, "utf8")) : {};
  for (const p of providers) creds[p.id] = retire ? "" : hashPw(DEMO_PRO_PASSWORD);
  writeFileSync(cf, JSON.stringify(creds));
  console.log(`data/db.json: wrote ${upserts.length} records.`);
}
console.log(retire ? `Retired ${providers.length} demo pros.` : `${providers.filter((p) => p.verification.status === "verified").length} verified and ${providers.filter((p) => p.verification.status === "pending").length} awaiting verification; ${requests.length} sample requests; ${providers.length} pros, ${CUSTOMERS.length} customers, ${workOrders.length + live.length} jobs (${live.length} open or recent), ${ratings.length} ratings.`);
