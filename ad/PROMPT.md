# Prompt: Uma video pitch (HyperFrames)

The prompt this video is built from. It rewrites the Uma explainer so it follows the
gallery-walk rubric in `_ref/UMAHAN_Video_Pitch.docx`.

---

Build a **90-second, 1920×1080, 30 fps** motion-graphics video pitch for **Uma**, rendered with
**HyperFrames**, in `ad/pitch/`. The output goes to `ad/out/uma-explainer.mp4` (H.264, 16:9).

## Hard rules (from the rubric)

1. **Run time 90 s**, never over 2:00.
2. **Six beats in this order and at these times**, each driven by one narrated line:
   | Time | Beat | Must show |
   |---|---|---|
   | 0:00–0:12 | Hook | One image and one line: the user and the step where they get stuck. **No logo, no statistic.** |
   | 0:12–0:30 | Point of View | The team's POV sentence in full, split into User, Need and Insight. |
   | 0:30–0:48 | Current routine | What the grower does today, in three steps, *shown* (not a list of course phases). |
   | 0:48–1:10 | Concept on the prototype | The real Uma screens. One critical step operated: scan the zone's QR → zone opens → tap a status → saved. The tapped status must match the real Saved screenshot ("Okay"). |
   | 1:10–1:25 | Evidence | One coded quotation or observation from the test, **with its date**, as a quote poster. |
   | 1:25–1:30 | Close | What the team will revise: *a native speaker reviews the Cebuano and Tagalog text.* No call to download or join. |
3. **Claims**: no percentages, peso figures, adoption claims or national statistics. "Intended to"
   is allowed. The user is the coded **Grower A** from Barangay Yati, never "the Carolinian community".
4. **No people on screen**: no character, no hands, no faces, no stock farmers. Pure motion
   graphics plus the prototype's real screenshots. A pointer dot may stand in for a tap.
5. **On-screen text is one line at a time**, held long enough to read aloud. No paragraph cards.
6. **No voice and no music in this render.** The voiceover is recorded later in ElevenLabs to
   the script below (rubric: no music under speech). Deliver the script with timings and an `.srt`
   so captions can be added on YouTube or burned in after the voice exists.
7. The POV sentence and the evidence quote and date are **composition variables**, so the team can
   paste their real text without touching the animation. Anything still a placeholder reads
   `[ … ]` on screen so it can't ship by accident.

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
- **End**: a dot draws into the logo ring, centred and small.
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
| 0:01 | Grower A tends a big plot in Barangay Yati, with only a few hands. |
| 0:06 | Somewhere out there, a zone is drying out, and no one knows it yet. |
| 0:12 | Our point of view: |
| 0:14 | *(the POV sentence, in full)* |
| 0:30 | Today, the routine looks like this. |
| 0:33 | One: walk every zone, in the afternoon heat. |
| 0:38 | Two: check each plant from memory. |
| 0:43 | Three: nothing is written down, so a missed zone stays missed. |
| 0:48 | So we made Uma. |
| 0:51 | At the zone, the worker scans its QR code, and that zone opens. |
| 0:57 | One tap says what they see: this one is okay. Saved, even with no signal. |
| 1:04 | Back home, the owner sees which zone needs a visit today. |
| 1:10 | When we tested it, here is what we heard. |
| 1:13 | *(the evidence quote, its speaker code and date)* |
| 1:25 | Next, a native speaker reviews our Cebuano and Tagalog text. |

## Done when

`hyperframes check` passes, a contact-sheet review finds no clipped text, overlapping lines or
empty frames, run time is 90.0 s, and every rule above holds.
