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
- Alternate black hero, light approach, dark work gallery, bright-green location band and quiet enquiry panel; no repeated icon-card sections.
- Photos: five separate JPEG regions exported at the screenshot’s native resolution through browser capture. No retouching or generative changes to the people or hairstyles. No Instagram/browser chrome, full screenshot excluded from the repository and deployment. Small actual logo with a textual wordmark.
- Motion: brief opacity/translate entrance and restrained photo zoom on hover. No looping marquee, cursor effects or scroll interception. Reduced-motion mode removes transitions.
- Distinctive useful interaction: visitor chooses their intention and builds a concise appointment message; preview, copy, then Instagram. No sending, booking, fake availability or prices.

## Unknowns / boundaries
Exact address, opening hours, prices, specific service menu and appointment availability unconfirmed. Leicester LE3 only. Demo is visibly labelled and noindex. No ratings, invented reviews, claims about years in business or fake portfolio.

## Visual acceptance — completed 6 December 2026
Opened the hero and full-page screenshots at 390, 768 and 1440px, mobile menu, open gallery and mobile message preview. Saved outside source at `C:/Users/Tim/AppData/Local/Temp/peezy-demo-review/`.

Observed and corrected:
- Instagram carousel/pin overlays in source crops: tighter crops exported to individual JPEGs, all original UI removed.
- SVG gallery letterboxing exposed neighbouring screenshot tiles: replaced with individual images and `object-fit: contain` in the viewer.
- Mobile footer wordmark overflow: reduced display size to fit the actual content width.
- Duplicate mobile primary action on first screen: fixed bottom action now appears only after the hero action leaves view and disappears around the form.
- Small body copy and gallery/form controls: main body increased to 16px, gallery labels and intention controls to 14px; form inputs and message preview are 16px.

Final assessment: recognisable green/black PL identity, large genuine hair detail in the hero, visible service/location/action, different section compositions, mobile gallery with touch controls, readable enquiry flow. No horizontal overflow at tested widths. Source photos remain screenshot-resolution; high-resolution originals would be appropriate for a production handover.
