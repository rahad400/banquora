# BANQUORA Design Audit — 2026-12-23

Stitch: https://stitch.google.com/projects/10493662473272816899
All 34 screens checked individually. Score: **7.5/10 design, 6/10 data consistency**.
Visual design premium, mostly correct: BANQUORA everywhere (no FEASTORA, no charcoal), burgundy/cream/gold, navbar "Catering Services", dark toggle every screen, no visible Stripe (Card Payment/Secure Checkout), upload fields (no photo URL), hero people + open food clear, different relevant images, package cards 3-across desktop. Weakness = inconsistent demo data + dev controls visible. Tablet/phone grids (package 2/1, small 3/2) cannot verify in desktop Stitch frames — check in code.

## Fixed + verified in Stitch 2026-12-23
- 22 Manager Booking Requests: Event Type merged under Package (8->7 cols), full names/packages/locations wrap, Accept + "..." only, dropdowns closed, 90 guests $2,520->$2,880 ($32). Minor: GUESTS header wraps.
- 32 Admin All Bookings: full names wrap, search placeholder full, Settled Volume $22,750 clean, tabs one row, 250 guests $8,750->$8,000 ($32), Awaiting $18,300 kept. Minor: GUESTS header wraps.
- 09 404 Not Found: existed, improved — navbar + dark toggle, serif 404, "This banquet table is empty", gold Back to Home + outline Explore Catering Services, search, Popular chips, cloche photo, footer. Exactly one 404 screen.

## Per-screen problems (fix in code, one consistent dataset)
Public: 01 "milestone payments" copy contradicts no-advance. 02 "Showing 6 of 6" vs "Page 1 of 3", dev state toggle visible. 03 OK. 04 OK minor. 05 Partner Application text but no inquiry dropdown. 06 OK. 07 OK. 08 "Test Error" dev button, names/min-guests differ. 09 OK fixed. 10 OK minor no big 403.
Customer: 11 5th KPI orphan, Total Paid mismatch with 15. 12 sort Low-High but order $45,$32,$20,$12,$28,$25; counts mismatch; dev toggle. 13 legacy FST- IDs -> BK-. 14 dev state buttons, FST- ID. 15 amounts not tier x guests, label mismatch. 16 OK.
Manager: 17 counts/revenue mismatch 18/25. 18 open dropdown overlap, min-guests differ. 19 dev validation button, empty price, prefilled menu on create. 20 OK minor menu count. 21 three visible actions -> 2 + dropdown, dish count mismatch. 22 FIXED. 23 dev preview buttons, min 150 vs 100, example.com email. 24 mostly OK minor. 25 revenue mismatch 17, tab/row mismatch, amounts not tier multiples. 26 completed count + owner name mismatch.
Admin: 27 headline counts contradict detail screens, same-ID amounts differ 33, 7 KPI orphan risk, 9-col table truncation-prone. 28 open dropdown, totals mismatch. 29 totals mismatch, managers listed as customers. 30 open dropdown, totals/min-guests mismatch. 31 OK. 32 FIXED. 33 totals/awaiting/same-ID amounts mismatch 27/32. 34 admin identity Nadia/SA clash.

## Fix before / during code (priority)
1. One demo dataset identical across 11/15/17/18/21/25/26/27/28/29/30/32/33.
2. Remove dev controls: 02/12 toggles, 08 Test Error, 14/19/23 preview buttons.
3. Close dropdowns 18/28/30; wrap treatment for 27 table like 22/32.
4. Fix 01 copy, 12 sort+counts, 02 pagination, FST-->BK-, 11/27 KPI orphans, 21 actions, GUESTS header wrap.
5. $25/$28 packages: reprice to $20/$32 tiers (owner decision, default reprice).
6. Dhaka locations/phone in demo data: replace with worldwide/real data in code seed; placeholder contacts are not final.

Export note: Stitch export is selected-screen only (AI Studio/Figma/Agent/.zip/Code), no bulk 34-screen or images/logos export. Logo is icon+text in screens, no separate asset. Collected images/logos: `docs/design/images-logos/`.
