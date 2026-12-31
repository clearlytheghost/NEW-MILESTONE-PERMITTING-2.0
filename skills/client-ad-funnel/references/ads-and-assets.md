# Share image, ad scripts, tracking and schedule

## Share image

The picture shown when the funnel link is posted or previewed (Facebook, Instagram, LinkedIn, iMessage, Slack). 1200x630 PNG, set as `og:image` and `twitter:image` for the funnel route only.

`assets/share-image.html` is the template: brand mark, eyebrow, headline with the guarantee highlighted, one line of subhead, a button shape. Swap the mark, colors and copy, then render it:

```bash
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('file://'+process.argv[1]);await p.screenshot({path:process.argv[2]});await b.close()})()" /abs/path/share-image.html /abs/path/share.png
```

If the client only has a small raster logo, redraw the mark as SVG shapes instead of upscaling it - a blurry logo on the first thing a prospect sees costs trust. Logos are usually dark-on-white; recolor for a dark card.

Check it the way the platforms do: fetch the page with the user-agent `facebookexternalhit/1.1`, read `og:image`, download it, confirm size and that it's the client's brand. In the first build the old image was removed and the app's default logo silently took its place.

## Ad scripts

`assets/ad-scripts-example.md` holds the Ayvo set: three 20 to 30 second ad scripts (pain, guarantee, owner-vs-operator) and one 60 to 90 second landing page video. For a new client, keep the three angles and rewrite from their offer:

- First three seconds name the audience and the pain or the guarantee.
- One idea per ad. One call to action: book the call.
- Use only features and guarantees the client stated. Say the brand name the page uses.
- Write for someone watching without sound: every key line should work as an on-screen caption.

## Tracking

- Meta Pixel and LinkedIn Insight tag on the funnel page: page view on load, a lead event when a time is confirmed (not on step 1, or abandoned pickers count as conversions).
- Every ad link carries `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`; the form stores them on the lead.
- Without the pixel IDs the platforms can't optimize for bookings. Ask for them before launch day.

## Audience notes from the first build

- A matched audience from a contact list of the exact buyers outperforms interest targeting for B2B. For Ayvo, Apollo showed roughly 4,950 owners/founders/CEOs and 4,600 operations and permitting managers at US solar companies with 1 to 200 employees. Pulling contact details spends Apollo credits: state the cost and get a yes first.
- Retarget page visitors who didn't book.
- Use Ads Manager, not "Boost post", for anything meant to produce bookings - Boost optimizes for engagement.
- Benchmarks used to set expectations (2025 B2B figures): about $145 per lead on Facebook, $138 on Instagram, $202 on LinkedIn; video cost more per lead than image.

## Posting schedule

Produce it as a table Charlie can load into his scheduler: date, platform, format (reel, image, text post), hook line, script or caption, asset file, link with UTM tags, status. Three to four posts a week per platform is a reasonable start; put the guarantee angle in the first week.

How the schedule and results get into Ayvo's marketing dashboard is not built or verified yet. Ask Charlie how he wants that connected before promising it to a client.

## Lessons

- 2026-12 (practice build): LinkedIn tracking needs a conversion ID as well as the Insight tag ID. Ask for both.
