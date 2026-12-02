# Agenda Global Market: Property Care Management Platform

**Response to the client's brief, with revised homepage prototype, functionality, scope and timeline.**
Status of this document: proposal for review. Nothing beyond the prototype is committed until the open decisions in section 7 are answered.

---

## 1. Our understanding

The platform is not a directory. Customers do not browse strangers and negotiate. A customer states a need; the company quotes, assigns a **verified** professional, coordinates the job and answers for the result.

> **YOUR PROPERTY. OUR RESPONSIBILITY. DONE RIGHT.**
> Everything your property needs. One trusted partner.
> ONE PARTNER. EVERY PROPERTY NEED. PROFESSIONAL SERVICE.

We have applied this literally. The homepage no longer opens with a grid of people. It opens with the company's promise and a single request panel. Professionals appear later, as **the verified network the company sends**, not as a menu the customer chooses from.

## 2. What the prototype already shows (built and running)

| Brief item | In the prototype |
|---|---|
| New headline and supporting statement | Used verbatim on the homepage hero. Positioning line is its own band directly below. |
| Retain clean, modern design and navy/yellow | Kept: navy and yellow on a white background. The site is always light, so it looks the same on every device. |
| Prominent search | Retained in the hero and handed to the header on scroll. |
| Two action buttons | **Find a professional** and **Request a quote**, in the hero and again at the end of the page. |
| All service categories clickable | Numbered index of all 14 services; every row links to its own page. |
| Location search and map | Retained in the hero, with pins for verified professionals only, and a caption that adapts to the visitor's area. |
| 14 services | Plumbing, Electrical, Carpentry, Painting, Masonry, Landscaping & Gardening, Solar Water & Energy, Specialised Cleaning, Laundry, Fumigation, Pest Control, Bedbug Removal, Pet Control, Moving & Storage. |
| Each service has a page, description, enquiry | Every service page has its description, what it covers, and a quotation form. |
| Select service, location, describe, photos, quote, book a visit | One form: **Request a quotation** or **Book a visit** (with a preferred day and time). Up to 3 photos, shrunk on the phone before upload. Lands in the admin under Requests. |
| WhatsApp | A "send on WhatsApp instead" option on every form, pre-filled with the customer's details. |
| Rate completed work | Existing: only customers whose job was completed can rate it. |
| Professional profiles | Photo, specialisation, experience, qualifications, base area and service radius, ratings, and a **Verification** section showing exactly which checks the office completed and when. |
| **No unverified professional advertised** | Enforced in code, not by convention: the public site is built only from professionals whose status is *Verified*. Pending or suspended people cannot appear anywhere public. |
| Controlled registration | "Become a pro" is now an application form. Applications arrive in the admin; nobody is listed until the office has vetted and verified them. |
| Corporate & Property Management Solutions | Its own page and homepage section: who it is for, what is provided (scheduled and preventive maintenance, annual contracts, cleaning, specialised property care), how an arrangement works, and an enquiry form. |
| Admin: professional approvals | Verification panel per worker (tick what was checked, verify, suspend), an "Awaiting verification" filter, and a Verification column. |
| Admin: job allocation, bookings, quotations, revenue, reports | Existing: work orders, schedule, quotation vs actual, invoices, balances, worker productivity. |

## 3. Proposed functionality, by area

**Customer side.** Request panel on the home page; quotation and visit-booking form with photos; service pages; verified-network browse with location and map; corporate enquiries; WhatsApp on every path; rating after completed jobs. No customer accounts are needed in Stage 1.

**Professionals.** Apply, vetting checklist, verification with a visible record, then listing. Their own portal (already built) shows only their own jobs, lets them start and complete jobs and enter service charges and parts, and see their ratings.

**Administration.** One console for requests, work orders, scheduling, allocation, quotations, approvals, invoices and reports.

**Technical.** Mobile-first layout; pages cached for speed; structured data, sitemap and per-service pages for Google; private customer data never reaches public pages (an automated privacy test checks this); hardened sign-in for staff and professionals; service areas are editable by the admin, so growth beyond Nairobi needs no rebuild of the data.

## 4. Gaps we are being honest about

These are **not** in the prototype, and are scoped below instead of being rushed:

1. **Customer complaints** register and resolution workflow (admin).
2. **Commissions**: rates per service or professional, calculation per job, statements.
3. **Online payments, automated notifications, corporate accounts, maintenance subscriptions** (your Stage 3).
4. **Photographs** for Specialised Cleaning, Laundry, Fumigation, Pest Control and Bedbug Removal currently reuse the two photographs we hold; **Pet Control** and **Moving & Storage** have none. Real photography is needed.
5. **WhatsApp** is click-to-chat today. A two-way WhatsApp Business integration is a separate item with its own approval and cost.
6. **Booking** is a request the office confirms, not a live calendar the customer picks slots from. That is deliberate in Stage 1, because the office confirms availability.
7. **Beyond Nairobi**: areas are editable, but the map outline and wording are Nairobi-specific. A second city needs its own boundary and a short content pass.

## 5. Scope and timeline

Durations are working estimates from the date the open decisions are answered, for one developer with the client's content available.

| Stage | Scope | Estimate |
|---|---|---|
| **1. Customer-facing website and management dashboard** | Everything in section 2, hardened for launch: final copy, real photography and service descriptions, SEO titles and per-service content, accessibility pass, device testing, live admin lock-down, backups and monitoring. | **3 to 4 weeks** |
| **2. Professionals, vetting, allocation, ratings** | Vetting documents (secure upload and expiry reminders), allocation suggestions by trade, area and availability, scheduling improvements, **complaints register**, **commission rules and statements**, performance reports. | **6 to 8 weeks** |
| **3. Payments, notifications, corporate accounts, subscriptions** | Online payment (M-Pesa and cards), automated SMS or WhatsApp notifications, corporate client accounts with multiple sites, recurring maintenance subscriptions and invoicing. | **8 to 10 weeks** |

## 6. What changes for the customer

Before: search, open a profile, contact, hope.
Now: say what you need, get a price, a verified professional is assigned, the work is documented, you rate it, and one office is accountable throughout.

## 7. Decisions we need from the client

1. **Pet Control**: does this mean fleas and ticks on a property, removal of unwanted or stray animals, or something else? Wording and professionals depend on it.
2. **Verification standard**: which checks must every professional pass (we propose identity, qualifications, references, certificate of good conduct) and what is renewed yearly?
3. **Commission model**: percentage, fixed fee, or by service? Paid how, and when?
4. **Payments**: M-Pesa, cards, bank, or all three? Which provider?
5. **Notifications**: SMS, WhatsApp Business, email? Who pays for message volume?
6. **Photography**: who supplies photographs for the seven services without their own?
7. **Company details** for the legal pages and footer: registered name, number, address.
8. **Next city** after Nairobi, so the map and content are prepared.
9. **Logo colours**: the logo itself is navy and green, while the site follows your brief (navy and yellow). Confirm you are happy to keep navy and yellow, or whether the green should join them.

## 8. How to review the prototype

Open the homepage; try **Request a quote** and **Book a visit**; open a service page and a professional's profile (note the Verification section); open **Corporate**; then, in the admin, open **Requests** and **Team** to see approvals. Demo data is throwaway and will be removed after the demo.
