# Client website and lead forms

Part of the package: the client has a website tied to their Atlas/Ayvo subscription, and every contact form on it puts leads into the client's own org, in the right place.

## Status: designed, not yet built or tested

Nothing in this file has been run end to end. The funnel page was built and verified; this workstream was specified by Charlie on 2026-12-31. Treat the steps as the plan, verify each piece as you go, and write what you learn under "Lessons".

## Building the site

Charlie builds his websites in **Manus** (manus.ai). When this skill was written no agent session had a Manus connection, so:

1. Check whether a Manus tool or connector is available in your session. If it is, use it.
2. If not, produce a complete site brief Charlie can paste into Manus, and say plainly that he needs to run it. Don't claim a site was built.

The brief should contain: pages (home, services, about, contact, privacy policy, terms); brand, colors and logo; the same offer, pain list and feature cards as the funnel page so ads, funnel and site agree; a "Book a call" button on every page that links to the funnel's booking section; the contact form spec below; footer with legal name, address, support email and phone, privacy and terms links.

## Contact form spec

Every form on the site:

- Fields: name, email, mobile, message, plus whatever qualifies a lead for this client.
- SMS consent checkbox: unticked, optional, with the full disclosure text from `privacy-and-10dlc.md`, and links to the privacy policy and terms right beside it.
- Hidden fields: page URL and the `utm_*` values from the visitor's landing URL.
- A honeypot field, and a clear success message.

## Connecting forms to the client's org

Goal: a form submission becomes a lead in the client's org with a source that says which site and form it came from, and consent recorded if the box was ticked.

**Atlas.** Atlas already has public forms per org (routes under `/f/{slug}`), with an intake path that creates a contact and lead (`createLeadFromIntake`). Options, simplest first:

1. Embed or link the org's Atlas form on the site, so the submission goes straight to Atlas.
2. Keep the site's own form and post it to the org's form endpoint.

Before choosing, read the current forms code and confirm: how a form is tied to an org, what the public submit endpoint accepts, whether it stores consent and `utm_*` values, and what `source` value it writes. Name only what you find.

**Ayvo.** How Ayvo takes in web leads has not been verified. The Ayvo tools available to agents cover listing leads and uploading a rep's own lead list with a consent attestation - that is not a public web form intake. Find out what exists before designing anything, and ask Charlie if nothing does.

Either way:

- Leads must land in the client's org, never the platform org. The first funnel wrote to the Atlas Platform org because Ayvo was the client; a copied setup would put a new client's leads in the wrong place.
- "Their respective spot" means: contact form leads go to the leads list with their own source; funnel bookings create the lead plus an appointment. Confirm with Charlie if a client wants a different destination.
- Test with one obviously fake submission, confirm the record and its source, then tell Charlie what to delete.

## Lessons

- (none yet)
