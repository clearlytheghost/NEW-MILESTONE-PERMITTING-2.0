# Confirmation email, reminders and staying out of spam

Worked example: `assets/confirmation-email.html`.

## The confirmation email

Layout: brand header; "Demo confirmed" label; "You're booked, {first name}."; a "When" box with date, time in the prospect's zone, duration and call type; a large "Join Google Meet" button with the link written out underneath; three "What we'll cover" checkmarks; "Add to calendar" and "Reschedule" buttons; a tip to join from a computer; "just reply to this email".

Build rules, because email apps are not browsers:

- Tables and inline styles only. No external CSS or web fonts - they get stripped.
- One image is allowed: the client's logo, as a hosted PNG with a fixed width and the brand name as alt text, so the email still reads correctly when images are blocked. No other images.
- Give every button a solid `bgcolor` as well as any gradient; Outlook ignores gradients.
- Always write the meeting link out as text under the button, for apps that block buttons.
- Send a plain-text version too, one item per line.
- If the org has no meeting link, drop the button and say the link will follow.
- Subject: "Your {Brand} demo is booked: {weekday, month day} at {time} {zone}".

Reminder: one hour before the appointment, email plus a text if the prospect consented. Clear the "sent" stamp when an appointment is rescheduled, or the new time gets no reminder.

The owner alert ("Demo booked - {company} - {when}") is a separate plain email and a text to staff. Don't restyle it or change its sender when working on the prospect email.

## Sender setup per client

1. Send from an address on the client's own domain, with a person-style name ("Charlie at Ayvo"), not `hello@` or `noreply@`.
2. The domain must be verified in the Resend account the app actually sends from. A domain can show Resend records in DNS and still belong to a different Resend account, so have the app's own key ask Resend before changing any code, and stop if the answer is no.
3. Decide where replies go and test it. In the first build there was no separate reply address, so replies went to the sender address - which had to exist as a real mailbox or alias first.
4. Publish a DMARC record. Start at `p=none`, move to `quarantine` once real sends show SPF and DKIM passing.

Checking DNS without special tools:

```bash
curl -s "https://dns.google/resolve?name=resend._domainkey.CLIENTDOMAIN&type=TXT"
```

Also check `send.CLIENTDOMAIN` (TXT and MX) and `_dmarc.CLIENTDOMAIN` (TXT).

## Why the first build went to spam

Authentication was fine. The causes were softer:

- **Brand and sender didn't match** - an "Ayvo by Atlas Innovations" email sent from a subdomain of an unrelated domain.
- **No sending history** on that address, plus a big button linking to another site, which is the shape of a phishing email.
- **Weak policy** - the parent domain published `p=none`.

Fixes that go with every launch: matching sender domain, a person-style sender, the "check your spam folder" line on the confirmation screen, and a warm-up - a handful of test bookings to different Gmail and Outlook addresses, each marked "Not spam" and replied to.

If a test still lands in spam, ask for Gmail's "Show original" and read SPF, DKIM and DMARC. Any FAIL means a setup problem, not reputation.

## Lessons

- 2026-12: Gmail connectors don't show spam-folder mail, so an agent can't confirm inbox placement. The person receiving the test has to look.
