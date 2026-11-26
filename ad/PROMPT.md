# Prompt: Uma video pitch (HyperFrames)

The prompt this video is built from. It rewrites the Uma explainer so it follows the
gallery-walk rubric in `_ref/UMAHAN_Video_Pitch.docx`.

---

Build a **90-second, 1920×1080, 30 fps** motion-graphics video pitch for **Uma**, rendered with
**HyperFrames**, in `ad/pitch/`. The output goes to `ad/out/uma-explainer.mp4` (H.264, 16:9).

## Hard rules (from the rubric)

1. **Run time about 100 s** (rubric target 90 s, hard stop 2:00). Every beat is as short as its words allow.
2. **Seven beats in this order and at these times**, each driven by one narrated line:
   | Time | Beat | Must show |
   |---|---|---|
   | 0:00–0:12 | Hook | One image and one line: Tito Roel's big plot and the zone that dries out. **No logo, no statistic.** |
   | 0:12–0:30 | Point of View | **Animated stick figure of Tito Roel** acting out User → Need → Insight (see below). The POV sentence runs as one short line at the bottom, one part at a time. |
   | 0:30–0:48 | Current routine | What the grower does today, in three steps, *shown* (not a list of course phases). |
   | 0:48–0:58 | Concept, part 1 | "Meet Uma", the phone rises, the worker scans the zone's QR, **the zone opens**. |
   | 0:58–1:06 | Sensor | **The moisture sensor that checks the soil by itself** (see below). Straight after "the zone opens". |
   | 1:06–1:20 | Concept, part 2 | One critical step operated: tap a status → saved → the owner's map. The tapped status must match the real Saved screenshot ("Okay"). |
   | 1:20–1:32 | Evidence | Tito's stick figure "says" one quotation from the test, in a speech bubble, with the speaker and **today's date** in a pill, and a small note "Translated from Cebuano". The quote: *It's easy and the three buttons are clear. But does 'Just right' mean it doesn't need water yet?* |
   | 1:32–1:44 | Close | First the revision, as one block of text: *In our test, the grower wasn't sure what 'Just right' means. We will revise the moisture labels to add a short hint under each one.* Then the ending: **"Uma. Your whole farm, in your pocket."** with the phone sliding into a pocket. No call to download or join. |
3. **Claims**: no percentages, peso figures, adoption claims or national statistics. "Intended to"
   is allowed. The user is **Tito Roel**, a grower from Barangay Yati (the team confirmed the name; the rubric defaults to a coded name in voiceover, so the team must hold Tito's consent to be named and quoted), never "the Carolinian community".
4. **Stick figure only, never a real person.** Tito Roel appears as a simple stick figure
   (round head, line body, straw hat) in the Point of View and Evidence beats only. No faces, no
   hands, no photos, no stock farmers. Everything else is motion graphics plus the prototype's
   real screenshots. A pointer dot stands in for a tap.
5. **On-screen text is one line at a time**, held long enough to read aloud. No paragraph cards.
5b. **Not a wall of text.** Every beat carries its idea in a picture first (a field, a figure, a
   thought bubble, a phone) and the words support it. Text is never more than one short line or
   one speech bubble on screen at a time.
6. **No voice and no music in this render.** The voiceover is recorded later in ElevenLabs to
   the script below (rubric: no music under speech). Deliver the script with timings and an `.srt`
   so captions can be added on YouTube or burned in after the voice exists.
7. The POV sentence, the evidence quote and date, and the revision line are **composition
   variables**, so the team can change the words without touching the animation. No brackets on
   screen: the POV lines are a draft from `product.md` and stay editable.
8. **No dead air at the seams, no pauses in motion.** Something is always moving on screen. A figure is already
   moving on the first frame of its scene (no empty stage while a character walks in from off
   screen: start the walk 0.15 s into the scene). Each seam is one smooth hand-over, a colour flood
   or iris that finishes right as the next scene's first element begins, never a small dot that
   grows from a corner, and never a blank white or green gap longer than 0.25 s.
9. **No label above a line of text** (no small uppercase eyebrows like "THE USER" or "NEXT, WE
   REVISE"). The picture and the progress dots carry that job.

## Stick figure: Tito Roel (Point of View, Evidence)

One reusable SVG figure: 7 px round-cap strokes, near-black on light grounds and white on
green, a green straw hat. Animated with GSAP: leg and arm swing while walking, a body bob, a
raised arm to wave or point. No face. A small "Tito Roel" name pill appears over him once, when
he first stops.

- **User (0:12–0:18)**: Tito walks in from the left along a long row of crop sprouts. One small
  figure, a big plot: that is "few hands".
- **Need (0:18–0:24)**: he stops, raises a hand against the sun (orange sun with slowly turning
  rays). A thought bubble opens with six mini zone tiles; one tile gets an orange ring and a "?".
- **Insight (0:24–0:29)**: he walks on, right past one sprout that slowly droops and turns
  yellow. An empty record card (blank lines, empty boxes) slides in. Nothing is written down.
- **Evidence (1:10–1:22)**: Tito stands on the green panel and gestures while a white speech
  bubble holds the quote, with a pill for the date.

## Moisture sensor (0:58–1:06)

Show the sensor from the product brief: a **capacitive soil-moisture probe** with a small
controller box (ESP32) on top, pushed into the soil. Draw it as a clean cross-section: mint sky,
brown soil with a green grass edge, a sprout above the ground.

1. The probe drives down into the soil; a green LED on the box lights.
2. A clock icon sweeps once (it reads **on a schedule, on its own**) while rings spread through the
   soil around the probe tip and the soil darkens where it is wet.
3. A reading card counts up to **54%**. **No "Sample data" label** (the team asked for it to be
   left off). The number is the app's seeded reading and the sensor link is not built yet, so the
   voiceover must say the sensor is *meant to* do this.
4. Small dots travel along a dotted line, labelled "Bluetooth", to a phone showing the real zone
   screen; a ring settles on the 54% there.
5. One short line: "Checks the soil by itself." No other text.
Enters from part 1's green flood and leaves into part 2's green iris.

## Style (from `inspo.mp4`, see `STYLE.md`)

- **Kinetic type**: words arrive one by one, about 4 frames apart, small and green, grow to about
  130%, then settle to full size in near-black. Exits mirror it: words go light grey, shrink and
  drift up-left.
- **"Meet [mark] Uma"**: letters type in, the sprout ring draws itself, slow push-in, then a
  whip-pan with directional blur into the next scene.
- **Phone rises** from below into a soft green glow, a short label either side.
- **Swoosh**: a thick green stroke sweeps across carrying a crop of the screen.
- **Focus pull**: one element lifts and sharpens, the rest blur; a pointer dot taps it.
- **CTA-style morph**: a pill collapses into its arrow circle, which grows to fill the frame.
- **End**: a dot draws into the logo ring, the ring moves up beside a typed-in "Uma", and
  "Your whole farm, in your pocket." pops word by word as the real map phone slides into a pocket.
- Easing: ease-out (`power3.out`) on entrances, ease-in on exits, ease-in-out on morphs. No
  overshoot or wobble. Cuts land when a motion finishes; no hard cuts mid-move.
- Mint wash (`#EAF6EE` → white) behind type scenes, white elsewhere, full green for panels.

## Theme (Uma tokens, same as `src/theme`)

Outfit (light 300 to bold 700, light and bold mixed in headlines). Green `#16923F`, orange
`#F7931E` only for active state and the one "stuck" highlight, text `#141414`, muted `#6E6E6A`,
panel `#F4F4F1`, white. Rounded pills and large rounded cards like the app.

## Assets

Real screenshots in `assets/screens/` (home, scan, zone, checkin, saved, map, qr) and crops in
`assets/crops/`; the sprout mark in `assets/brand/uma-logo.svg`; Outfit in `assets/fonts/`.
Zone tiles, paths and the field are drawn in SVG/CSS in the map's colours. No stock imagery.

## Narration script (for ElevenLabs; picture is timed to it)

About 2.4 words a second, so each line fits its slot with room to breathe.

| Time | Line |
|---|---|
| 0:01 | Tito Roel tends a big plot in Barangay Yati, with only a few hands. |
| 0:06 | Somewhere out there, a zone is drying out, and no one knows it yet. |
| 0:12 | Our point of view: |
| 0:14 | *(the POV sentence, in full, about 5 s per part: user, need, insight)* |
| 0:30 | Today, the routine looks like this. |
| 0:33 | One: walk every zone, in the afternoon heat. |
| 0:38 | Two: check each plant from memory. |
| 0:43 | Three: nothing is written down, so a missed zone stays missed. |
| 0:48 | So we made Uma. |
| 0:51 | At the zone, the worker scans its QR code, and that zone opens. |
| 0:58 | A sensor in the soil is meant to check the moisture by itself, and send it to the phone. |
| 1:07 | One tap says what they see: this one is okay. Saved, even with no signal. |
| 1:14 | Back home, the owner sees which zone needs a visit today. |
| 1:20 | When we tested it, here is what we heard. |
| 1:22 | *(the evidence quote, its speaker and date; say it is translated from Cebuano)* |
| 1:32 | In our test, the grower wasn't sure what 'Just right' means. We will revise the moisture labels to add a short hint under each one. |
| 1:41 | Uma. Your whole farm, in your pocket. |

## Done when

`hyperframes check` passes, a contact-sheet review finds no clipped text, overlapping lines or
empty frames, run time is 90.0 s, and every rule above holds.
