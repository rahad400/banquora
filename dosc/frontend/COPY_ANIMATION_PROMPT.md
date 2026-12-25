Copy ONLY the animation behavior from my reference video into the BANQUORA homepage/public pages.

IMPORTANT:
- Do NOT copy the reference website design, layout, colors, images, text, logo, or content.
- Keep BANQUORA's existing design, burgundy/cream/gold colors, sections, routes, data, and components.
- Change animation/motion only. Add overflow-hidden wrappers only where needed for mask reveals.
- First inspect the existing motion/Reveal components and package.json. Reuse the existing Motion/Framer Motion setup. Do not add GSAP or another animation library if Motion already exists.
- Keep code simple and readable. Do not touch .env, auth, database, dashboard logic, or payment code.
- Animate transform and opacity only. No width/height/top/left animation, no layout shift, no slow blur animation.
- Respect prefers-reduced-motion. Reduce/disable parallax on mobile and touch devices.
- Scroll reveals run once only.

ANIMATION TO COPY:

1. Navbar load
- Start: opacity 0, y -24
- End: opacity 1, y 0
- Duration 0.7s, delay 0.1s, ease [0.22, 1, 0.36, 1]

2. Hero load
- Background image: scale 1.12 -> 1, duration 1.4s, ease-out. Keep the existing hero image and overlay.
- Eyebrow: opacity 0, y 20 -> visible, duration 0.6s, delay 0.25s.
- Main heading: line-by-line mask reveal. Each line wrapper overflow-hidden; inner line y 110% -> 0, opacity 0 -> 1, duration 0.85s, stagger 0.12s.
- Description and buttons: opacity 0, y 24 -> visible, duration 0.65s, stagger 0.12s after heading.
- Hero stats/trust items: fade-up with 0.1s stagger. Count numbers up over 1.2s only if the existing numbers are real data; do not invent stats.

3. Hero scroll parallax
- Use useScroll + useTransform on the hero section.
- Background image moves y 0 -> 80 while scrolling away.
- Hero content moves y 0 -> -40 and opacity 1 -> 0.35 near the end.
- Keep text readable. Disable or reduce this on mobile/reduced-motion.

4. Search/filter card
- Start opacity 0, y 48.
- whileInView: opacity 1, y 0, duration 0.7s, viewport once true, amount 0.3.
- Keep its existing position/design; only animate entrance.

5. Every public section heading
- Eyebrow, heading, description reveal in order.
- Start opacity 0, y 28. Duration 0.65s. Stagger 0.1s. Viewport once true, amount 0.2.

6. Cards (packages, categories, why choose us, how it works)
- Container staggerChildren 0.08s.
- Card start opacity 0, y 36, scale 0.98 -> opacity 1, y 0, scale 1.
- Duration 0.65s, ease [0.22, 1, 0.36, 1].
- Cap total stagger delay so later cards do not wait too long.
- Hover: card y -6; card image scale 1.06 over 0.6s. Keep existing card design/colors.

7. Stats / progress bars, if already present
- Numbers count up when visible, duration 1.2s.
- Bars scaleX 0 -> final value, transform-origin left, duration 1s, stagger 0.12s.
- Do not add fake stats or fake progress data.

8. Testimonials / managers carousel, if already present
- Active card scale 1, opacity 1.
- Inactive cards scale 0.92, opacity 0.65.
- Slide transition duration 0.55s with smooth ease/spring.
- Arrows/dots keep existing design. Do not rebuild the section design.

9. Final CTA
- Background image parallax y -40 -> 40 on scroll.
- Heading, text, button mask/fade-up reveal with 0.12s stagger.
- Keep existing CTA content, image, colors, and overlay.

10. Footer
- Footer columns fade-up with 0.08s stagger when visible.
- No heavy animation in footer.

LIMITS:
- Homepage/public pages only. Do not add heavy animation to login/register/dashboard.
- No 3D tilt, no WebGL, no infinite floating animation, no page-wide scroll hijacking.
- Buttons/links must remain clickable during animation.
- Test mobile layout: no horizontal overflow, no text jumping, no blank section before reveal.

VERIFY BEFORE REPORTING DONE:
- Run typecheck/build if available.
- Check homepage load animation, scroll parallax, card stagger, CTA, mobile view, and reduced-motion behavior.
- Report exactly which files changed and confirm no design/color/content/layout was copied from the reference.
