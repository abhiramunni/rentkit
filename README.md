# RentKit — Find a Flat in Bengaluru Without Getting Burned

A single-file web app that helps you hunt for a rented flat in Bengaluru with your eyes open: what you can actually afford, what a flat truly costs each month, honest area rents, a visit checklist, and the red flags that cost tenants real money.

Live: https://abhiramunni.github.io/rentkit/

## What it does

- **Can I afford this flat?** — Type your monthly in-hand salary. RentKit applies the 30% rule, shows your safe max rent, what share of your pay a rent would eat, and the cash you need on day one (deposit + first rent + brokerage + shifting + setup).
- **The hunt** — 12 indicative Bengaluru listings (Whitefield, Hebbal, HSR, Indiranagar, BTM, JP Nagar, Koramangala, Electronic City, Mahadevapura, KR Puram, Ejipura, Kadugodi), each scored against *your* salary, deposit size and furnishing. Filter by BHK, area, furnishing and max rent. Tap any flat for its true monthly cost breakdown, deposit math and a plain-words verdict.
- **Shortlist & compare** — Star flats to compare them side by side: rent, true monthly cost, deposit, day-one cash, size, furnishing, route (broker vs owner-direct) and score. The better number on each row is highlighted.
- **True-cost estimator** — Enter any rent, maintenance, deposit months, size and shifting cost, toggle brokerage on/off, and see the real monthly cost (rent + maintenance + water + power + brokerage spread over the 11-month agreement) plus the cash needed before moving in and a 6-month buffer target.
- **Area guide** — 8 Bengaluru areas with indicative 1/2 BHK rent ranges, typical deposit months, metro status and a plain-words note on what to watch for.
- **Visit checklist** — 12 checks to run on every visit (7 AM water pressure, sunlight, night noise, the agreement's exit clauses, deposit refund in writing, neighbours…) with a progress ring, saved on your device.
- **Red-flag guides** — 6 plain-language guides: the 10-month deposit trap, sub-letting and the Supreme Court's 2026 eviction ruling (2026 INSC 348, Karnataka Rent Act), fake listings and token scams, agreement small print, negotiable brokerage, and the hidden ₹3,000 of water/power/maintenance.
- **Add your own flats** — Add a flat you found, score it the same way, and compare it against the samples. Remove the samples any time; erase everything in two taps.

## The numbers behind it

- 30% rule: rent should stay under a third of take-home pay.
- True monthly cost = rent + maintenance + ₹500 water + power estimate (₹800 1 BHK / ₹1,200 2 BHK / ₹1,600 3 BHK) + brokerage spread over 11 months.
- Day-one cash = deposit + first month's rent + brokerage + ₹5,000 shifting + ₹10,000 basic setup.
- Score (out of 100): −15 if rent tops 30% of pay, −10 more above 40%, −5 per deposit month above 3, −5 unfurnished, +3 furnished, −2 via broker.
- Worked example (defaults): ₹45,000 pay → safe max rent ₹13,500. A ₹18,000 flat at 5 months' deposit needs ₹1,41,000 on day one.

## Market context (December 2026)

- Bengaluru deposits in hot areas run 5–10 months of rent; in Whitefield/Electronic City live listings show 2–3 months.
- Knight Frank Jul–Sep 2026: Bengaluru unsold homes up 21% year-on-year (5.5 quarters to clear) while average prices rose 11%.
- The Supreme Court's 2026 sub-letting ruling (2026 INSC 348) backed eviction for unlawful sub-letting under the Karnataka Rent Act, 1999.

Rents and ranges are indicative, drawn from live Bengaluru listings and rental guides in December 2026 — verify every figure with the owner before paying anything. This app is not legal or financial advice.

## How it works

- One self-contained `index.html` — no backend, no signup, no tracking.
- Everything you type is saved in `localStorage` on your own device only.
- Works offline once loaded (except the Google Fonts, which fall back gracefully).
- Cinematic intro (tap to skip, quick on return visits), 3-step onboarding tour, warm editorial design (ivory paper, espresso ink, bronze/amber/terracotta).

## QA

49/49 headless jsdom assertions pass (`qa-test.js`), `node --check` clean, zero uncaught JS errors. Ground truth hand-verified: Whitefield 1 BHK true cost ₹19,164/month, upfront ₹90,000, score 83/100 at ₹45,000 pay; estimator defaults ₹22,836/month true cost, ₹1,41,000 upfront, ₹1,37,016 six-month buffer.

## Files

- `index.html` — the app (publish version; photos are repo-root files)
- `rentkit-hero.webp` — golden-hour apartment photo
- `rentkit-flatlay.webp` — keys, agreement and calculator flat-lay
- `qa-test.js` — headless jsdom QA suite
- `favicon.svg` — key-mark favicon

## License

MIT — see `LICENSE`.
Verified live 2 Dec 2026: https://abhiramunni.github.io/rentkit/ renders the intro, hero and affordability calculator.
