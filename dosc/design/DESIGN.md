# BANQUORA — Design Docs

Brand: **BANQUORA** — Where Every Event Becomes a Banquet. Worldwide premium catering.
Design source: Google Stitch https://stitch.google.com/projects/10493662473272816899 (34 screens + 404).
Audit: `DESIGN_AUDIT_2026-12-23.md` in this folder. Assets: `images-logos/` in this folder.
`dosc/AGENTS.md` overrides older FEASTORA design text.

## Final palette (Stitch, confirmed by owner)
- Deep Burgundy: primary, sidebar, headings accent, primary buttons — approx #4A1220 / #6D1A2D family, match Stitch screens
- Warm Cream: page background #FBF6EE family
- Champagne / Brass Gold: accent, price, icons, badges, gold buttons #C9A24B family
- Soft Blush / Sand: borders, muted sections #F3E2D8 / #EFE3D3
- Charcoal-Brown: body text
- Status: Pending amber, Confirmed burgundy/green tint, In Progress blue/burgundy, Completed dark burgundy, Paid green tint, Rejected/Cancelled red tint, Awaiting Payment amber tint. Pills always full text readable.
- NOT final: Charcoal Black + Brass Gold overview, Navy, Charcoal Amber — exploration images only in images-logos, do not build with them.
Dark mode: deep burgundy-charcoal background, cream text, gold accent, cards slightly lighter than bg, borders soft gold/blush low opacity. Toggle in public navbar + dashboard headers, persisted.

## Typography
- Serif display for headings/logo/page titles (elegant banquet feel), gold italic accent word in hero/section headings.
- Clean sans for body, table, form, buttons. No tiny unreadable text; table minimum readable size, wrap instead of shrink/truncate.

## Logo
Cloche (serving dome) icon in gold + BANQUORA serif letterspaced + tagline small caps.
Files: images-logos/logo-banquora-dark.png (on burgundy), logo-banquora-light.png (on cream).
No white box/card behind logo in navbar/sidebar/footer. Favicon from cloche icon.

## Imagery
- Hero PC: full background wide luxury buffet, clear in-focus people + uncovered open food, warm burgundy-gold evening light (not too dark, not too bright), headline readable over left overlay. No floating menu card covering food. Mobile crop keeps people/food visible.
- Every page different relevant image (wedding/corporate/birthday/social/package/dashboard), same warm burgundy-gold light family. Never repeated/similar image across pages, never blurred people, never food hidden under cloche/lid as hero.
- Package/category images: real food/event photos, consistent crop aspect, lazy load except hero.
- Overview reference images in images-logos are direction only — final site uses real optimized photos, not overview screenshots.

## Components
- Navbar cream, Catering Services exact label, AI Assistant, dark toggle, Login, gold Book Now.
- Buttons: gold primary (dark text), burgundy primary (cream text), outline secondary. One primary action per card/row.
- Package card PC3/tablet2/phone1; small card PC4/tablet3/phone2; KPI no orphan row.
- Dashboard burgundy sidebar + cream content, topbar search/bell/dark/avatar, KPI cards white/cream with gold icon.
- Tables inside card, wrap 2 lines no "...", max 2 visible buttons + "..." dropdown closed by default, status pills, pagination.
- Forms: cream inputs, burgundy focus ring gold, upload dropzone with preview (never URL input), labels above fields, error text under field.
- Toasts burgundy/gold success, red error. Confirm dialogs for delete/reject/cancel. Skeleton loading cream shimmer. Empty state cloche icon + action button.
- 404: big serif burgundy/gold 404, "This banquet table is empty", Back to Home gold + Explore Catering Services outline, search + popular chips.
- Motion: subtle fade/rise on scroll, hover lift on cards, no excessive animation, respect reduced motion, never slow the page.

## Screen inventory
01 Home, 02 All Packages, 03 Package Details, 04 About, 05 Contact, 06 Login, 07 Register, 08 AI Assistant, 09 404, 10 403,
11-16 Customer, 17-26 Manager, 27-34 Admin. Fix list per screen in audit doc — data consistency and dev-control removal are design requirements, not optional.
Prices shown $12/$20/$32/$45 per guest, filter $10-$50, totals = price x guests with per-person rate.
Payment wording generic Card Payment / Secure Checkout, pay after completion, no gateway name, no advance.

## Assets update 2026-12-23
Final image files live in `apps/web/public/images/` (list: IMAGE_NAMES.md there). Hero = hero-banquora-buffet.jpg. Logo dark/light PNG there. Overview reference images are not site assets.
