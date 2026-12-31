---
name: client-ad-funnel
description: Build the Advertising Package for an Atlas or Ayvo client - a demo/lead booking funnel page, branded confirmation email, share image, ad scripts, a client website with its contact forms feeding leads into the client's own org, and an SMS-compliant (10DLC / GoHighLevel-style) privacy policy. Use this whenever Charlie says a client bought the advertising package, asks for a funnel, landing page, booking page, ad assets, a client website, website lead forms wired to Atlas or Ayvo, or a privacy policy for texting - and whenever a new company workspace is being set up with advertising included, even if he doesn't say "funnel".
---

# Client ad funnel (Advertising Package)

## What the package is

Charlie (platform owner, Atlas Innovations) sells this as an add-on to new Atlas and Ayvo clients:

- **Price:** $300 per month, plus the client's ad spend.
- **Client gets:** Meta ads, Instagram reels and LinkedIn posts run for them, pointing at a funnel page that books real appointments, plus a website whose contact forms feed their CRM.
- **Who makes what:** Charlie records the videos and approves everything. Agents build the pages, emails, images, scripts, posting schedule and the wiring.

The first build of this was Ayvo's own funnel (`atlas.orionsolar.org/demo`, December 2026). The files in `assets/` are that build. Treat them as the worked example to adapt, not text to paste: every client-specific value in them (brand, offer, colors, copy, sender, links) changes per client.

`assets/landing-page.html` is the design and copy only. Its form is a static placeholder from before the booking flow existed: no consent checkbox, no time picker, no confirm step, no privacy links, and it fires the lead event on form submit. The rules in `references/funnel-page.md` and the live Ayvo page are the truth for behavior; where the asset and the rules disagree, follow the rules.

## Inputs to collect before building

Ask Charlie for anything missing. Don't invent it - a made-up guarantee or feature on a paid ad page is a legal and trust problem for the client.

| Input | Why it's needed |
|---|---|
| Client's legal business name and brand name | Privacy policy and 10DLC must match the registered legal name exactly |
| Which app the client is on: Atlas or Ayvo, and their org | Leads, appointments and senders are scoped per org |
| Offer and guarantee, in the client's words | Headline; never write a guarantee they didn't state |
| Audience (who the ads target) | Eyebrow, pain list, ad targeting |
| Features/services they actually deliver | Feature cards; list only stated ones |
| **Company logo file** (ask for this first) and brand colors | The branded confirmation email, page and share image can't be built without it, and it has to be set on the client's Atlas or Ayvo workspace before any email goes out |
| Booking host, hours, time zone, meeting link | The picker needs real availability |
| Sender address and reply inbox on the client's domain | Deliverability; see `references/email-deliverability.md` |
| Meta Pixel ID; LinkedIn Insight tag ID and conversion ID (business-buyer clients only) | Without them the ad platforms can't count bookings |
| Booking notice, days out, holidays and days off | The picker shouldn't offer times the host can't take |
| Who gets the "booked" email and text | The staff alert needs a named recipient with a mobile number |
| Guarantee terms and how any price claim works ("$0 down", "free", savings figures) | Ad platforms and regulators expect claims to be backed by terms on the page |
| Licenses the trade requires (contractor license number, state) | Many states require it on ads and the website |
| Existing website, or should one be built | See `references/website-and-lead-forms.md` |
| Physical address, support email and phone | Required in the privacy policy and SMS disclosures |

## Start every setup by asking for the logo

Before anything else, ask Charlie to send the company's logo file (SVG or a large PNG, ideally on a transparent background) along with the rest of the inputs. Then:

1. Check the file: it opens, it's the right company, and it's big enough to stay sharp at 300px wide. If it's small or blurry, say so and ask for a better one rather than upscaling.
2. Find out whether the client's workspace already has a logo set. In Atlas this is part of the org's branding; verify where it is stored before naming it. If it's missing or different, setting it is step one of the build, and it goes through Charlie like any other Atlas change.
3. Check it works on both a light and a dark background, and that any lettering is converted to outlines (shapes), not live text. Dark lettering vanishes on a dark page, and live text changes with the viewer's fonts. Ask for a light version or an outlined file if needed.
4. Only then start the workstreams. A confirmation email that goes out with no logo, or the platform's logo, is the mistake this step exists to prevent.

If Charlie says to proceed without a logo, build everything else and hold the email and share image until it arrives.

## Before the workstreams

- **The client's org has to exist.** Charlie creates it during onboarding in Atlas or Ayvo. If it doesn't exist yet, say so and build only the parts that don't need it (copy, email design, share image, scripts, policy drafts).
- **Who the client sells to changes the build.** Ayvo sells to business owners; most clients sell to homeowners. See "Consumer clients" in `references/funnel-page.md` before reusing any field, wording or channel from the example.
- **Check the claims before money is spent.** List every guarantee, price and savings claim in the page and ads, and confirm each has terms the client stands behind. Flag anything a platform is likely to reject (income or savings promises, "free" with conditions, government-program wording).
- **Open decision:** whether client booking pages run from one shared Atlas page that reads each org's settings, or a separate copy per client, and whether on Atlas's domain or the client's. Not decided as of 2026-12-31. Ask Charlie before building a second client's page.

## Workstreams

Each is independent enough to give to its own agent. Read the reference file for a workstream before starting it.

1. **Funnel page with booking** - `references/funnel-page.md`. Page structure, the two-step form and picker, what a booking must create, and how changes get shipped in Atlas.
2. **Confirmation and reminder email** - `references/email-deliverability.md`. The branded email, sender setup, and the spam lessons from the first build.
3. **Share image and ad assets** - `references/ads-and-assets.md`. Link preview image, ad scripts, tracking, posting schedule.
4. **Website and lead forms** - `references/website-and-lead-forms.md`. Building the client site (Charlie builds sites in Manus) and connecting every contact form to the client's org in Atlas or Ayvo.
5. **Privacy policy and SMS compliance** - `references/privacy-and-10dlc.md`. The clauses carriers and GoHighLevel-style reviewers reject a registration without.

Order that avoids rework: 5 first (the form's consent text and footer links depend on it), then 1 and 4, then 2, then 3.

## Rules that apply to every workstream

These come from Charlie's standing instructions and from mistakes in the first build.

- **Charlie ships Atlas changes himself.** Lovable owns `main` on the Atlas CRM repo. Deliver changes as a Lovable prompt in chat for him to paste, one phase per message, each with a "Do NOT change" section. Never send to Lovable or push to `main`. If the `atlas-lovable-prompt` skill is available, use it for the prompt format.
- **Verify before you write a prompt.** Read the existing code and tables first and name only things you found. No new Supabase edge functions; new server logic goes in API routes.
- **"Saved" is not deployed.** After Charlie publishes, load the live page yourself on phone and desktop widths and report what you saw. Use a real browser user-agent: the Atlas site returns HTTP 500 to plain `curl` and headless-default agents, which looks like an outage and isn't.
- **A test booking is real.** It creates records, sends email and texts, and updates an existing prospect with the same email instead of creating a new one. Ask before running one, use an obviously fake company name, a far-out time slot, and tell Charlie what to delete afterwards.
- **Texting needs recorded consent.** The consent checkbox starts unticked, is optional, and is never a condition of booking. No consent, no prospect texts.
- **One brand per page.** The first build showed "Atlas" on a page reached from "Ayvo" ads, and the link preview image was a different logo again. Check page text, consent line, emails, texts, calendar file title, page title and share image for the client's brand only.
- **Keep secrets out of chat and out of files.** API keys and tokens go through the environment's credential form, never pasted.

## Definition of done

Report each line as passed, failed, or not checked - with what you actually observed.

- Live page loads with no errors at phone and desktop widths, sections match the approved design, nothing overflows sideways.
- Form has the qualifying dropdowns; consent box unticked; hidden ad-source fields captured.
- Tapping a time only selects it; a separate confirm button books it; only the confirmed slot exists afterwards.
- One booking creates exactly one contact, lead, appointment and prospect in the client's org, with the meeting link on the appointment.
- Prospect gets the branded confirmation with a working join button, calendar link and reschedule link; a reminder arrives one hour before.
- The client (or Charlie) gets the "booked" email and text with company name and time.
- Confirmation email lands in the inbox, not spam, on Gmail and Outlook; a reply reaches a monitored inbox.
- Link preview shows the client's share image and brand.
- Pixel and Insight tag fire on page view and on booking.
- Website contact forms create leads in the right org with the right source.
- Privacy policy and terms pages are live, linked from every form, and contain the SMS clauses.

## Improving this skill

When a build teaches something - a prompt that needed rewording, a new spam cause, a compliance rejection reason - add it to the matching reference file under "Lessons", dated, with what happened and why. That is how the next client's agents start ahead of this one.
