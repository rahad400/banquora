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

## 3D animation (added 2026-12-25, Rahad's request)

Use 3D in layers, lightest first. Never let 3D slow the site or block content.

1. **CSS 3D tilt (default, everywhere it fits):** package/category cards tilt slightly toward the cursor (rotateX/rotateY max 6deg, perspective 1000px), image inside moves a little more (parallax depth). Reset smoothly on mouse leave. Touch devices: no tilt, normal card.
2. **Hero depth:** background image slow scale + foreground floating cards (rating / pay-after-completion badges) with gentle float (translateY ±6px, 4-6s ease-in-out infinite alternate) and slight mouse parallax on desktop only.
3. **Real 3D scene (optional, hero only):** if added, use React Three Fiber (@react-three/fiber + @react-three/drei) with a simple premium object (golden cloche / plate / abstract rings in burgundy-gold), slow rotation, mouse-follow light. Rules:
   - `dynamic(() => import(...), { ssr: false })` lazy load, never in the main bundle path
   - Desktop only; mobile/tablet shows the hero image instead
   - Cap `dpr={[1, 1.5]}`, pause rendering when hero is off-screen or tab hidden
   - No heavy model files (>1MB), no textures that delay LCP; hero text must render before/independent of 3D
   - Respect `prefers-reduced-motion`: no 3D motion, static fallback
4. **Never:** 3D in dashboard/tables/forms, 3D that delays buttons, spinning logos, WebGL on every page, Spline embeds that load third-party scripts on all pages.
5. Test after adding: mobile load, dark mode, reduced motion, build size report. If Lighthouse performance drops badly, remove the WebGL scene and keep CSS 3D only.
