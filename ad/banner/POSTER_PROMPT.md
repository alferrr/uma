# Prompt: Uma solution poster (Gallery Walk)

Rewrites the roll-up banner into the poster the rubric in `../_ref/UMAHAN_Solution_Poster.docx`
asks for. The original `banner.html` stays untouched; this is a new file, `poster.html`.

---

Build a **60 × 150 cm vertical solution poster** for Uma as `ad/banner/poster.html`, exported to
`poster-600x1500.pdf` and a **150 dpi PNG** (3543 × 8858 px). Simple, calm, readable at two metres
in under a minute. It must look designed, not generated: no gradients for decoration, no icon
grids, no emoji, no glow, no drop-shadow stacks, no "AI" filler phrases.

## Hard rules (from the rubric)

1. **Artboard 600 × 1500 mm** from the start. Grommets in the four corners: keep every element at
   least 45 mm inside the edge (2.5 cm inside a grommet line ~20 mm in). Draw faint grommet guides.
2. **Type**: Outfit only, **two weights (400 and 700)**. The team found 10 mm too small, so body
   text is **16 mm (~45 pt)**, steps 17 mm, the POV and quote 19 mm, the title 50 mm. Nothing
   under 9 mm. Bands flow top to bottom with even spacing instead of fixed positions.
3. **Palette**: a white ground, near-black text `#141414`, and **one accent, Uma green `#16923F`**.
   No orange on the poster (it is the app's selected-state colour, not a second accent).
4. **Read downward, one idea per band, in this order** (do not open with the product name):
   1. **Masthead** (small): UMAHAN course mark, team name **besTrades**, concept title in ≤ 4 words: *Every zone, checked.*
   2. **User**: Tito Roel · Barangay Yati, Cebu City · plant grower. One line on the day:
      *Walks every zone in the afternoon heat, with only a few hands.* A labelled stick-figure
      illustration (the same Tito as the video), never a photo.
   3. **Point of View**, the full sentence: *Tito Roel, a small grower in Barangay Yati with a big
      plot and few hands, needs to know which zones need a visit today, because plants dry out
      unnoticed when no one records the last check.*
   4. **How Might We**, starred: *How might we help Tito Roel know which zones need a visit
      today, without walking the whole plot in the heat?*
   5. **Before and after: the visual centre.** Five steps of today's routine beside the same five
      steps with Uma, row for row. Before on white, after on a green block.
      | Before | With Uma |
      |---|---|
      | Walk every zone in the heat. | Scan the zone's QR code. |
      | Check each plant from memory. | Tap what you see. |
      | Nothing is written down. | Saved, even with no signal. |
      | Ask around who checked what. | See every zone on one map. |
      | A dry zone is found too late. | Visit the zone that needs water. |
   6. **Prototype**: the real Check-in screen in a phone, with a leader line labelling the
      **critical step: tap what you see**.
   7. **Evidence**, dated: *"It's easy and the three buttons are clear. But does 'Just right'
      mean it doesn't need water yet?"* Tito Roel, formative test, 26 Nov 2026, translated from Cebuano.
   8. **SDG**: one goal only, **SDG 2**, with the **official UN icon** (not redrawn, not recoloured)
      and a mechanism line marked intended: *Meant to catch a drying zone before its plants are
      lost: a food-loss step, not a yield increase. Intended contribution.*
   9. **Team** in small type, and a **labelled QR to the feedback form** (optional second QR to the
      video pitch).
5. **Claims**: no numbers on the poster except the date. No yield, income or adoption figures.
   No sensor reading. Tito is named with the team's word that he consented to it.
6. **White space**: if a band needs a paragraph, cut words. A full frame is a failed frame.

## Conventions kept from the first banner (`banner.html`)

Outfit with tight tracking on bold lines; the sprout mark beside the wordmark; real simulator
screens in a near-black rounded phone; numbered rows separated by thin rules; a full-bleed green
band with the white wave on its top edge; one faint green ribbon as decoration.

## Placeholders (until the team sends them)

Member names and roles, the feedback-form link (and video link) are drawn as
dashed, labelled slots so they cannot print by accident unnoticed.

## Done when

At 25% zoom the concept title and the before/after still lead; every text box is inside the
safe area; no text under 10 mm except the team line; the PDF is 600 × 1500 mm and the PNG is
3543 × 8858 px.

## Horizontal variant: standard 6 × 3 ft banner (18 sq ft)

`banner-6x3ft.html`, 1828.8 × 914.4 mm, same blocks and system, read **left to right** in three
columns: (1) masthead, user, Point of View, How Might We; (2) the before-and-after on a
full-height green band with a white wave on its left edge, the visual centre; (3) prototype,
evidence, SDG, team and QR. Type is about 30% larger than the vertical poster (body 20 mm, steps
24 mm, title 82 mm). Grommets in the four corners; all text 60 mm in. Course mark reads
**besTrades · GE-FEL ESUR 2026**. The rubric's format is a 60 × 150 cm vertical banner, so use
this only if the instructor allows it.

Team: Alfer Mercado (Technical Lead and Developer), Eurissa Fuertes (Project Manager), Abraham
Rodriguez (Supply Coordinator), Jenina Bontilao (Content Writer), Pia Letran (Documentation),
Ashley Borgonia (Video Producer).
