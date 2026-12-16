import {
  Armchair, BrickWall, Bug, Droplets, Drill, Fan, Flame, Hammer, Home, KeyRound, Lightbulb, PaintRoller, Ruler, ShowerHead,
  Shield, Shirt, Sparkles, Blinds, Sofa, Sprout, Sun, Truck, Wrench, Zap, BedDouble, PawPrint, Warehouse, Wind, type LucideIcon,
} from "lucide-react";
import { slugify } from "./slug";
import type { Trade } from "./types";

/** The trades the business offers. They live in Settings (editable by the admin); until the admin changes them these defaults apply. */
export const DEFAULT_TRADES: Trade[] = [
  { id: "t-plumbing", name: "Plumbing", noun: "Plumbers", icon: "droplets", blurb: "Leaky tap? Blocked drain? Low water pressure? We fix it fast and right!" },
  { id: "t-electrical", name: "Electrical", noun: "Electricians", icon: "zap", blurb: "Safe, reliable and efficient electrical solutions for your home or business." },
  { id: "t-carpentry", name: "Carpentry", noun: "Carpenters", icon: "hammer", blurb: "Quality, custom and reliable carpentry solutions for your home and office." },
  { id: "t-painting", name: "Painting", noun: "Painters", icon: "paint", blurb: "Give your space a fresh, clean and lasting finish." },
  { id: "t-masonry", name: "Masonry", noun: "Masons", icon: "brick", blurb: "Strong, durable and professional building solutions." },
  { id: "t-gardening", name: "Landscaping & Gardening", noun: "Landscapers and gardeners", icon: "garden", blurb: "Beautiful, healthy and well-maintained outdoor spaces." },
  { id: "t-solar", name: "Solar Water & Energy", noun: "Solar technicians", icon: "sun", blurb: "Clean, reliable and cost-saving energy for your home or business." },
  { id: "t-cleaning", name: "Specialised Cleaning", noun: "Cleaning specialists", icon: "sparkles", blurb: "Carpet, curtain and upholstery cleaning and deep sanitation for homes, offices and institutions." },
  { id: "t-laundry", name: "Laundry", noun: "Laundry specialists", icon: "shirt", blurb: "Laundry for household and institutional linen, collected, cleaned and returned." },
  { id: "t-fumigation", name: "Fumigation", noun: "Fumigation technicians", icon: "wind", blurb: "Safe, approved fumigation for homes, offices and commercial premises." },
  { id: "t-pest", name: "Pest Control", noun: "Pest control technicians", icon: "bug", blurb: "Termites, rodents, cockroaches and ants: treated and kept out." },
  { id: "t-bedbug", name: "Bedbug Removal", noun: "Bedbug removal technicians", icon: "bed", blurb: "Thorough bedbug elimination for homes, hotels and institutions." },
  { id: "t-pet", name: "Pet Control", noun: "Pet control technicians", icon: "paw", blurb: "Humane control of fleas, ticks and unwanted animals around your property." },
  { id: "t-moving", name: "Moving & Storage", noun: "Movers", icon: "truck", blurb: "Careful moving for homes and offices, with storage when you need it." },
  { id: "t-curtains", name: "Curtains & Draping", noun: "Curtain and draping specialists", icon: "blinds", blurb: "Curtains and drapery made, fitted and hung to suit your home or office." },
  { id: "t-cushions", name: "Cushions & Seat Repairs", noun: "Upholstery and seat repair specialists", icon: "sofa", blurb: "Worn cushions and seats repaired, refilled and made comfortable again." },
];

/** Icons an admin can pick for a trade (stored by key, so the list can grow without touching saved data). */
export const TRADE_ICONS: Record<string, { Icon: LucideIcon; label: string }> = {
  droplets: { Icon: Droplets, label: "Water" }, hammer: { Icon: Hammer, label: "Hammer" }, brick: { Icon: BrickWall, label: "Bricks" },
  zap: { Icon: Zap, label: "Electric" }, paint: { Icon: PaintRoller, label: "Paint roller" }, wrench: { Icon: Wrench, label: "Wrench" },
  home: { Icon: Home, label: "House" }, garden: { Icon: Sprout, label: "Garden" }, flame: { Icon: Flame, label: "Gas and heat" },
  fan: { Icon: Fan, label: "Air and fans" }, key: { Icon: KeyRound, label: "Locks" }, truck: { Icon: Truck, label: "Moving" },
  sparkles: { Icon: Sparkles, label: "Cleaning" }, bug: { Icon: Bug, label: "Pest control" }, drill: { Icon: Drill, label: "Drill" },
  ruler: { Icon: Ruler, label: "Measuring" }, lightbulb: { Icon: Lightbulb, label: "Lighting" }, shower: { Icon: ShowerHead, label: "Bathroom" },
  armchair: { Icon: Armchair, label: "Furniture" }, shield: { Icon: Shield, label: "Security" },
  sun: { Icon: Sun, label: "Solar" }, shirt: { Icon: Shirt, label: "Laundry" },
  wind: { Icon: Wind, label: "Fumigation" }, bed: { Icon: BedDouble, label: "Bed" }, paw: { Icon: PawPrint, label: "Pets" }, warehouse: { Icon: Warehouse, label: "Storage" },
  blinds: { Icon: Blinds, label: "Curtains" }, sofa: { Icon: Sofa, label: "Seating" },
};
export const iconOf = (key?: string): LucideIcon => TRADE_ICONS[key ?? ""]?.Icon ?? Wrench;

export type TradeView = Trade & { slug: string };
export const tradesOf = (s?: { trades?: Trade[] } | null): TradeView[] =>
  (s?.trades?.length ? s.trades : DEFAULT_TRADES).map((t) => ({ ...t, slug: slugify(t.name) }));
export const tradeBySlug = (trades: TradeView[], slug: string) => trades.find((t) => t.slug === slug);
export const tradeByName = (trades: TradeView[], name: string) => trades.find((t) => t.name === name);
export const categorySlug = slugify;

// Trades that are commonly needed together (used for "Related trades"). This is a fixed editorial mapping, not
// booking history, so it is labelled "Related trades" and never "customers also booked". New trades fall back to their neighbours.
const EDITORIAL: Record<string, string[]> = {
  Plumbing: ["Solar Water & Energy", "Masonry"], Electrical: ["Solar Water & Energy", "Carpentry"], Carpentry: ["Painting", "Masonry"],
  Masonry: ["Plumbing", "Painting"], Painting: ["Masonry", "Carpentry"], "Landscaping & Gardening": ["Pest Control", "Masonry"],
  "Solar Water & Energy": ["Plumbing", "Electrical"], "Specialised Cleaning": ["Laundry", "Bedbug Removal"], Laundry: ["Specialised Cleaning", "Bedbug Removal"],
  Fumigation: ["Pest Control", "Bedbug Removal"], "Pest Control": ["Fumigation", "Pet Control"], "Bedbug Removal": ["Fumigation", "Specialised Cleaning"],
  "Pet Control": ["Pest Control", "Specialised Cleaning"], "Moving & Storage": ["Specialised Cleaning", "Laundry"],
  "Curtains & Draping": ["Cushions & Seat Repairs", "Specialised Cleaning"], "Cushions & Seat Repairs": ["Curtains & Draping", "Specialised Cleaning"],
};
export function relatedOf(name: string, trades: { name: string }[]): string[] {
  const names = trades.map((t) => t.name);
  const picked = (EDITORIAL[name] ?? []).filter((n) => names.includes(n));
  return picked.length ? picked : names.filter((n) => n !== name).slice(0, 2);
}
