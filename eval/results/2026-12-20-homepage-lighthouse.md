# Homepage redesign: Lighthouse before and after

- Measured 2026-12-20 on the live site, https://repositorycite.vercel.app/, signed out, with Lighthouse 13.6.0 (its default simulated throttling) run by hand in Chrome's developer tools
- Before: the old homepage, live at 10:37 and 10:41 UTC. After: the redesigned homepage (deployed as `4d535ee`), live at 11:06 UTC
- One run per form factor on each side, so single figures carry run-to-run noise
- The reports themselves are kept outside the repository

## Scores

| | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Desktop, before | 98 | 96 | 96 | 82 |
| Desktop, after | **100** | **100** | 96 | **100** |
| Mobile, before | 74 | 96 | 96 | 82 |
| Mobile, after | **100** | **100** | 96 | **100** |

## Timings and transfer

| | First contentful paint | Largest contentful paint | Total blocking time | Layout shift | Transferred |
| --- | --- | --- | --- | --- | --- |
| Desktop, before | 0.2 s | 0.2 s | 0 ms | 0.097 | 110 KiB in 7 requests |
| Desktop, after | 0.3 s | 0.3 s | 0 ms | **0.009** | 253 KiB in 13 requests |
| Mobile, before | 0.8 s | 0.8 s | 1,550 ms | 0 | 110 KiB in 7 requests |
| Mobile, after | 0.8 s | 0.8 s | **10 ms** | **0.009** | 253 KiB in 13 requests |

## How to read these numbers

- **Accessibility** rose because the old homepage's amber text failed contrast on 27 elements (1.6 to 1.7:1). The new homepage checks every text colour against its background at 4.5:1 or more in its tests.
- **SEO** rose because of a meta description and a `robots.txt`, added alongside the redesign.
- **Best practices** stays at 96 on both sides for one console message: the signed-out session check `/api/me` answers 401, by design.
- **Transfer** more than doubled, almost all of it fonts: the redesign self-hosts six Latin-only font files (Instrument Serif, Inter, JetBrains Mono; 133 KiB). Scripts went from 104 to 109 KiB and the stylesheet from 4.4 to 9.3 KiB. Every file under `assets/` is cached for a year as immutable, so a repeat visit downloads none of them.
- **Layout shift** was 0.12 to 0.13 in a first local build of the redesign, from the web fonts swapping in for wider or narrower system fonts. Fallback fonts sized to match (Georgia scaled to Instrument Serif, Arial to Inter, measured on the homepage's own text) brought it to 0.009.
- **Mobile performance before** (74) came almost entirely from one 1.5 s task Lighthouse could not attribute, while the old site's own scripts took about 120 ms, so that run was probably noisy. The comparison that holds is that the new homepage, with more to load, scores 100 on both form factors.
- A first live run two minutes after the deploy is not counted: Render's edge answered the session check with 429 and blocked the health checks, the site showed its "cannot be reached" notice, and the page shifted. Three minutes later the runs above were clean.
