# Funnel page with booking

Worked example: `assets/landing-page.html` (design and copy) and the live Ayvo page at `atlas.orionsolar.org/demo`.

## Page structure, top to bottom

1. **Top bar** - brand mark and a "Book a demo call" button.
2. **Hero** - eyebrow naming the audience; one headline carrying the offer and guarantee; one-sentence subhead; video; primary button; a line saying how long the call is.
3. **Pain list** - four or five things that go wrong in the audience's week, in their words.
4. **Feature cards** - up to nine, only things the client actually delivers.
5. **Comparison table** - "the usual way" against the client's way, five rows.
6. **Three steps** - book a call, we map your process, you're live.
7. **Guarantee box** - restated plainly.
8. **Booking section** - left: a short pitch and four checkmarks; right: the form, then the picker.
9. **Footer** - legal name, privacy policy and terms links.
10. **Sticky button on phones** - scrolls to the booking section and hides while that section is on screen.

The video block renders nothing until a video link is set. An empty player on a paid landing page reads as broken.

Style of the example: background `#0b1220`, cards `#162038`, borders `#25314f`, text `#e8edf7`, muted `#9fb0cf`, amber button gradient `#ffb020` to `#ff8a1f`, 16px card radius. Swap for the client's colors; keep the contrast.

## Step 1: the form

Fields: full name, company, work email, mobile, two qualifying dropdowns, SMS consent checkbox, hidden ad-source fields (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, page URL), a hidden honeypot field, plus the existing rate limit.

Dropdowns, not free text - they're faster on a phone and give clean data. For solar the example used "Installs per month" (1 to 10, 11 to 30, 31 to 75, 76 or more, Sales only) and "Biggest bottleneck" (optional). Pick the two questions that tell the client whether the lead is worth the call.

Submitting step 1 already saves the person: contact + lead (source `demo_booking`) and a prospect at stage `demo`. That is deliberate - someone who abandons at the picker is still a lead worth a follow-up.

## Consumer clients (homeowners, not business buyers)

The example was written for business owners. For a client selling to homeowners:

- Fields: name, email, mobile, home address or ZIP, plus two qualifiers that fit the trade (for solar: "Do you own the home?" and average monthly electric bill). Drop "company".
- Say "free assessment", "consultation" or "estimate", not "demo".
- Skip LinkedIn. Use Meta and Instagram, with location targeting around the service area.
- The comparison table becomes "going it alone" or "typical installer" against the client.
- Show the license number and service area in the footer.

## Step 2: the picker

- Time zone selector, a list of days, then times for the chosen day.
- Tapping a time selects and highlights it and shows a summary line ("Fri, Jan 15 at 4:45 PM Eastern").
- A separate **Confirm this time** button books it, shows a loading state, and can't be double-pressed.
- If the slot was taken meanwhile, stay on the picker with refreshed times and a short message.

The first version booked on the first tap. Charlie caught it: one mis-tap and the prospect had the wrong appointment with no way back. Never ship a picker without the confirm step.

## What a booking creates

- One appointment: type `virtual`, status `scheduled`, the host as closer, the org's meeting link stored on it.
- Confirmation screen: time, join link, add-to-calendar, a note that the email has a reschedule link, and "If you don't see it, check your spam folder."
- Emails and texts: see `email-deliverability.md`.

## Atlas pieces this reuses (verify they still exist before naming them in a prompt)

Found in the Atlas CRM project in December 2026: `org_booking_settings` (hours, slot length, buffer, notice, days out, host, `meeting_link`), `computeOpenSlots` in `src/lib/booking.ts`, the public picker at `src/routes/f.$slug_.book.tsx`, `createLeadFromIntake`, `sendEmail` with a per-email sender override, `gatedOrgSms` for consent-gated texts, the `send-appointment-reminders` function on a 15-minute schedule, and `src/lib/demo-booking.functions.ts` for the Ayvo page.

The Ayvo page is hard-wired to one org, one brand and one route. A second client needs it made per-org (route or slug, brand, copy, sender, share image all driven by the client's settings). Raise that design with Charlie before the second build rather than copying the route.

## Meeting links

Atlas stores one static link per org in booking settings; it does not create a meeting per appointment. A permanent Google Meet link works: meet.google.com, New meeting, "Create a meeting for later". Unique links per booking would need a Google Calendar connection - a separate build.

## Lessons

- 2026-12 (practice build, pretend homeowner solar client): the example's business-buyer fields and "demo" wording didn't fit; the consumer section above came from that run.

- 2026-12: A returning prospect (same email) updates their existing prospect record and keeps its original source, so they don't show as coming from ads. Decide per client whether that matters.
- 2026-12: Lovable's own acceptance run can pass while the published site is still the old version. Check the Deployments counter and then load the live URL.
