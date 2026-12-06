# Peezy’s Lab — design direction

## Evidence, 6 December 2026
- [Official Linktree](https://linktr.ee/hsdg59bfmz): professional barber, Leicester LE3, cuts and grooming, detail and consistency. Rechecked live.
- Linktree avatar inspected locally: green P and outlined white L, black background, italic athletic monogram. Green approximately #328f50. No permission to treat the mark as a freely licensed asset is implied.
- Tim supplied an Instagram screenshot from @peezys_lab. Visually inspected: precise hairlines, textured hair, close crops, braided/loc styles, intimate studio setting. The screenshot provides genuine work imagery for this requested concept. It does not confirm a separately priced braiding service.
- No newer Peezy conversation or launch record exists. Brief: operations/batches/001/briefs/EN-001-20.json.
- Public Instagram did not open through the web tool. Linktree’s WhatsApp points to https://wa.me/4, an incomplete number: do not use it.

## Two directions
1. **Clinical studio:** pale grey, restrained green, fine rules, small precise typography and clean tool photography. Connects with “Lab”, but risks feeling impersonal and underselling the visual haircut work.
2. **Editorial street studio — selected:** black, clean white and vivid brand green; tall, tightly set display type; oversized real portrait; contact-sheet gallery; fine technical lines as a subtle lab reference. Connects the athletic logo, textured styles and mobile social audience. Real client images provide the proof.

## System
- Background #0b0d0c; surface #171c19; main text #f5f6f1; muted text #a9b2ac; brand green #328f50; accessible bright accent #79e49c; border #343c36; pale section #f0f3ed; dark text #122018.
- Barlow Condensed 800 for expressive upper-case headlines, DM Sans 400 and 600 for body and controls. Local TTF assets. Body 16–18px, controls/labels 14px minimum, secondary metadata smaller.
- First screen: asymmetric editorial split, headline “Your cut. Down to a science.”, large real portrait, location visible, one primary appointment-enquiry action. Desktop aligns text and portrait; mobile stacks tightly with the portrait still prominent.
- Black hero and large work gallery, light service menu, bright-green location band and quiet booking panel; no repeated icon-card sections.
- Photos (updated with the client’s originals): three 1080 × 1440 JPEGs supplied by Tim, copied unchanged. Gallery uses the full frames and comes directly after the hero. Large single-column photographs on phones; the viewer contains the full original. No screenshot-derived work images remain. Small actual logo with a textual wordmark.
- Motion: a single 2.2-second hero sequence with masked type, a diagonal green cut revealing the original photograph and a stamp landing. It ends immediately on scroll/touch and cannot replay on returning to the top. The five section headings have a one-time colour sweep and underline drawing; their glyph positions and line boxes remain stationary. Outlined type briefly fills as the sweep passes. Gallery and sections stay stationary. Selection/price feedback remains on interaction; reduced motion prevents effects and cancels them when the preference changes. No looping effects or scroll interception.
- Distinctive useful interaction: visitor chooses an exact client-confirmed service, reads the expanded policies, then previews the full amount and an enquiry. No sending, real booking, card collection or fake availability.

## Unknowns / boundaries
Exact address, opening hours and appointment availability remain unconfirmed. Leicester LE3 only. Tim has now supplied the client’s exact service names/prices and booking policies. Refunds for cancellation at least 48 hours before the visit and the exactly-24-hour rescheduling boundary remain unconfirmed. The demo is visibly labelled and noindex. No ratings, invented reviews, claims about years in business or fake portfolio.

## Visual acceptance — completed 6 December 2026
Opened the hero and full-page screenshots at 390, 768 and 1440px, mobile menu, open gallery and mobile message preview. Saved outside source at `C:/Users/Tim/AppData/Local/Temp/peezy-demo-review/`.

Observed and corrected:
- Instagram carousel/pin overlays in source crops: tighter crops exported to individual JPEGs, all original UI removed.
- SVG gallery letterboxing exposed neighbouring screenshot tiles: replaced with individual images and `object-fit: contain` in the viewer.
- Mobile footer wordmark overflow: reduced display size to fit the actual content width.
- Duplicate mobile primary action on first screen: fixed bottom action now appears only after the hero action leaves view and disappears around the form.
- Small body copy and gallery/form controls: main body increased to 16px, gallery labels and intention controls to 14px; form inputs and message preview are 16px.

Initial assessment: recognisable green/black PL identity, large genuine hair detail in the hero, visible service/location/action, different section compositions, mobile gallery with touch controls, readable enquiry flow. No horizontal overflow at tested widths. The initial screenshot-resolution photo limitation has been resolved by the subsequent client-supplied originals.

## Client revision and animation request — 6 December 2026
Preserved the established design. Promoted the three original photographs to immediately below the hero; replaced the generic approach rows with the exact service menu. The booking area now separates visit details from fully expanded policies, with the full price, read acknowledgement and demo-preview action after the rules. On phones, these appear in the same logical order in a single column. No invented durations or available appointment slots.

Revision screenshots are outside the source in `C:/Users/Tim/AppData/Local/Temp/peezy-demo-revision-review/`. First visual inspection of full pages at 390, 768 and 1440px found readable policies, three complete photographs and no overflow or overlapping text. The motion check includes the normal gallery entrance, changing the service amount and cancelling motion when the reduced-motion preference is enabled.

## Scroll correction and stronger hero entrance — 6 December 2026

Tim reported a jolt while scrolling. Browser frame sampling reproduced the first gallery photograph jumping from its normal position to 26px lower and opacity 0.15 as its entrance observer fired; the document scroll position itself stayed constant. Removed the observer and all scroll-triggered gallery/heading movement. Also removed backdrop blur from the sticky header and gallery enlarge controls to reduce painting while scrolling.

The stronger opening stays inside the reserved hero layout: three title lines strike upwards through masks, a dark shutter with a green diagonal edge reveals the original portrait, and the PL stamp lands. Only transforms and opacity animate. The full sequence ends after 1.05 seconds, or immediately on the first scroll/wheel/touch. It does not lock or change scrolling, resize content, flash the screen, or add an intro overlay over navigation. Reduced-motion mode shows the final composition immediately. No libraries added.

Motion review images and the final compositions are saved in `C:/Users/Tim/AppData/Local/Temp/peezy-motion-review/`. Regression tests sample the visible gallery, service heading and booking heading across animation frames, checking that their document positions, opacity and page height stay constant. The hero is captured at 180, 420 and 720ms on 390 and 1440px screens and checked for fixed dimensions, no overflow, interruption and no replay.

## More heading effects, slower entrance — 6 December 2026

At Tim’s request, slowed the hero from 1.05 to 2.2 seconds with proportionally wider pauses between its title lines and a longer photograph reveal. Retained the immediate finish on scroll/touch.

Added a 1.8-second green light pass through each main section heading, including the outlined service title. A short underline draws beneath the heading in the existing gap. The text is readable from the first frame; only its painted colour changes. The underline is absolutely positioned. No title translation, scaling, font-size/spacing animation, opacity fade, scroll manipulation or repeated entrance. Darker greens keep the effect readable on the pale services section and green location section.

All 18 local Playwright tests passed. Frame sampling now covers the gallery and all five headings on 390 and 1440px screens, asserting unchanged position, width, height, opacity and document height. Inspected motion frames, outlined text, mobile wrapping and the slower hero at 840ms. Screenshots: `C:/Users/Tim/AppData/Local/Temp/peezy-heading-effects-review/`.
