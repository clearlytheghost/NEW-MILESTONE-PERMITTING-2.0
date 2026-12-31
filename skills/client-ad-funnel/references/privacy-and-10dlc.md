# Privacy policy and SMS compliance (10DLC, GoHighLevel-style review)

US carriers require businesses texting from ordinary 10-digit numbers to register a brand and a campaign ("A2P 10DLC"). Reviewers - at the carriers' registry and at platforms such as GoHighLevel (GHL) - open the business's website and reject the registration if the privacy policy, terms or opt-in form are missing specific things. A rejection delays texting by days or weeks, so get these right before submitting.

This is a working checklist, not legal advice. Tell Charlie the client's own counsel should review the final policy, especially for state privacy laws.

## What reviewers look for

**On the website**
- A live, public privacy policy page and a terms page, linked in the footer and next to every form that collects a phone number.
- Legal business name, address, support email and phone - matching the brand registration (and the EIN record) exactly.
- A working site on the business's own domain, describing what the business does.

**On every form that collects a phone number**
- A consent checkbox that is unticked by default and not required to submit.
- Consent wording that names the business, says what kind of messages, and carries the standard disclosures.
- If the client sends both service texts and marketing texts, use two separate checkboxes. Bundled consent is a common rejection reason.

**In the privacy policy**
- What is collected, how it's used, and who it's shared with.
- An explicit statement that mobile numbers and SMS consent are not shared or sold for marketing. This is the single most common reason for rejection.
- How to opt out and how to get help.

**In the terms**
- An SMS section: program name, message types, frequency, rates, STOP and HELP, carriers not liable, support contact, link to the privacy policy.

## Wording to adapt

Replace the bracketed parts. Keep the meaning of each sentence; reviewers look for these ideas.

Consent checkbox (service messages):

> I agree to receive text messages from [Brand] about my appointment and account. Consent is optional and not a condition of purchase. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. See our Privacy Policy and Terms.

Consent checkbox (marketing, separate):

> I agree to receive marketing and promotional text messages from [Brand]. Consent is optional and not a condition of purchase. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.

Privacy policy, SMS section:

> **Text messaging.** If you opt in, [Legal Name] ("[Brand]") will send text messages about [appointment confirmations and reminders, account notices, and - only if you separately agree - offers]. Message frequency varies. Message and data rates may apply. Reply STOP at any time to stop messages, or HELP for help, or contact us at [support email] or [phone].
>
> **We do not share your mobile information.** No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Text messaging originator opt-in data and consent are excluded from every category of information sharing described in this policy; this information will not be shared with or sold to any third parties.
>
> We share information only with service providers that help us deliver messages and run our services, and only for that purpose.

Terms, SMS section:

> **[Brand] text messages.** By opting in you agree to receive [message types] from [Brand]. Message frequency varies. Message and data rates may apply. Reply STOP to cancel; you will receive one message confirming you are unsubscribed. Reply HELP for help or contact [support email] / [phone]. Carriers are not liable for delayed or undelivered messages. See our Privacy Policy at [URL].

## In the app

- Record consent when the box is ticked: that it was given, when, and from which form. Atlas contacts carry consent fields (`tcpa_consent`, a timestamp, a source). Without a consent record, don't text.
- Honor STOP immediately and keep the opt-out on the contact.
- Respect quiet hours in the recipient's time zone. Atlas uses 8:00 to 20:00.
- The messages you actually send must match the campaign description and the sample messages in the registration.

## Registration notes

- The brand's legal name, EIN and address must match public records exactly; a mismatch fails verification.
- The campaign needs a description, the opt-in flow (with the URL of the form and a screenshot), and two to five sample messages that include the brand name and opt-out wording.
- If the client registers through GHL or another platform, that platform submits it; the website requirements above are the same.

## Lessons

- (none yet)
