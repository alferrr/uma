# Uma roll-up banner

- **Print file:** `uma-rollup-850x2000.pdf`, one page, **860 × 2010 mm** = 850 × 2000 mm trim
  plus **5 mm bleed** on every side. Fonts (Outfit) are embedded.
- **Previews:** `preview.png` (small), `preview-large.png` (40 dpi).
- **Source:** `banner.html`. Edit it, then re-export from this folder:
  ```
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
    --allow-file-access-from-files --virtual-time-budget=8000 \
    --print-to-pdf="$PWD/uma-rollup-850x2000.pdf" "file://$PWD/banner.html"
  ```

## Layout and print notes

- All text sits at least 45 mm inside the trim. The lowest text ends about 1817 mm from the
  top, clear of the bottom ~160 mm that disappears into the stand's base.
- App screens are real simulator captures (1260 px wide) printed 190 mm wide: about 170 dpi,
  sharp at booth viewing distance.
- Colours are RGB (Uma green `#16923F`). Ask the printer to convert to their CMYK profile
  and send a proof; bright green can print slightly duller in CMYK.
- If your stand is 80 × 200 cm or 100 × 200 cm, change the sizes in `@page` and `.banner`
  and re-export; the layout is centred.

Content follows the second explainer (`../CLAIMS2.md`); the moisture value shown in a
screen is labelled "Sample data".

# Uma solution poster (Gallery Walk)

- **Print file:** `poster-600x1500.pdf`, one page, **600 × 1500 mm**, Outfit Regular and Bold embedded.
  Grommets in all four corners (faint guide circles 20 mm in); all text sits 50 mm inside the edge.
- **Digital copy:** `poster-600x1500.png`, 3544 × 8859 px (150 dpi at print size).
- **Source:** `poster.html`; the prompt it follows is `POSTER_PROMPT.md` (rubric:
  `../_ref/UMAHAN_Solution_Poster.docx`). Re-export from this folder:
  ```
  C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  "$C" --headless=new --no-pdf-header-footer --allow-file-access-from-files --virtual-time-budget=8000 \
    --print-to-pdf="$PWD/poster-600x1500.pdf" "file://$PWD/poster.html"
  "$C" --headless=new --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=8000 \
    --force-device-scale-factor=1.5625 --window-size=2268,5670 \
    --screenshot="$PWD/poster-600x1500.png" "file://$PWD/poster.html"
  ```
- **Still to fill before print:** the feedback-form QR and the
  official SDG 2 icon (download it from the UN; do not redraw it). Each is a dashed slot.

# Uma solution banner, vertical 3 × 6 ft (18 sq ft)

- **Print file:** `banner-3x6ft.pdf`, one page, **914.4 × 1828.8 mm** (36 × 72 in). Grommets in the
  four corners; all text 65 mm inside the edge.
- **Digital copy:** `banner-3x6ft.png`, 5400 × 10800 px (150 dpi at print size).
- **Source:** `banner-3x6ft.html`, the poster layout zoomed 1.3×. Export like the poster, with
  `--window-size=3456,6912`.
- **Still to fill before print:** the feedback-form QR and the official SDG 2 icon (dashed slots).
