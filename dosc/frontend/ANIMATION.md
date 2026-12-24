# BANQUORA — Animation Guidelines

> For Antigravity / any coding agent building `apps/web`.
> Goal: premium, smooth animation that never makes the site feel slow.
> Place this file at `dosc/frontend/ANIMATION.md` and follow it on every page.

## Library

- Use **motion** (Framer Motion). Install it yourself if missing; never make Rahad run install commands.
- One shared `Reveal` component (fade + slight up on scroll into view). Reuse it everywhere instead of repeating animation code per page.
- Keep code simple and readable for a learner to maintain.

## Where animation is required

| Place | Animation |
| --- | --- |
| Hero | Headline, subtext, buttons fade-up staggered on load; background image very slow subtle scale (optional, transform only) |
| Section headings | Scroll reveal: opacity 0→1, y 16–24px→0 |
| Package / category cards | Stagger reveal on scroll; hover: lift (-4px), shadow grow, image zoom 1→1.05 |
| Buttons | Hover feedback + tap scale 0.98; loading spinner/pending state on submit |
| Navbar | Background blur/solid change on scroll; mobile menu slide/fade |
| Page change | Short fade transition (public pages) |
| Dashboard | Minimal only: content fade-in, sidebar active indicator slide. Tables/forms: no decorative animation, speed first |
| Toasts / modals / dropdowns | Small fade + scale/slide in, fast out |
| Stats / KPI numbers | Count-up once when visible (dashboard overview only) |

## Timing and style

- Duration **0.4–0.7s**, ease-out. Hover/tap feedback faster: 0.15–0.25s.
- Small movement only (16–24px). Premium and subtle.
- No bouncing, no spinning, no heavy parallax, no infinite floating decorations.
- Brand feel: Deep Burgundy + Warm Cream + Champagne Gold. Animation must match the calm premium look, not playful.

## Performance rules (must)

- Animate **only `transform` and `opacity`**. Never animate width/height/top/left/margin.
- Respect `prefers-reduced-motion`: disable non-essential animation for those users.
- Animation must never delay content, block clicks, or make buttons/pages feel slow. If a page feels slow, remove animation before removing content.
- Images: lazy-load below the fold; hero image priority. Use `IMAGES` code names from `apps/web/lib/images.ts`.
- No layout shift from animation (reserve space, fixed aspect ratios on cards/images).

## Do not

- Do not add animation libraries beyond `motion` without need.
- Do not animate every small element; headings, cards, hero, and feedback states are enough.
- Do not touch `.env` or secrets.
- After adding animation, run typecheck/build and report what was added and where.
