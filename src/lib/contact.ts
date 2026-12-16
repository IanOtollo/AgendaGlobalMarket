import { digits } from "./utils";

/** WhatsApp link to the office line with a prefilled message. Empty string when no line is configured. */
export const waUrl = (phone: string, text: string) => (phone ? `https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}` : "");

/** "+254186055099" shown the way people dial it in Kenya: "0186 055 099". */
export const display = (n: string) => { const d = n.replace(/\D/g, "").replace(/^254/, "0"); return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`; };
