# Prompt: styling pass 2 for const-variable.github.io

This is a follow-up to `docs/update-prompt.md`, which has already been applied to the live site. Paste everything below the line into a coding agent opened in the portfolio repo.

---

You are a senior product designer and frontend engineer. The site's structure, type scale (Inter: 12/14/17/20/22/36/56 px) and warm palette (`--paper #FAFAF7`, `--accent #B8430F`, dark accent `#F08A4B`) are already in place. Keep them. This pass is about **styling and polish only**: no new sections and no copy rewrites, except where noted.

## Ground rules

- Read the code first. Make a short plan and wait for my OK before editing.
- Work on a new branch. Commit in small steps. Don't push or deploy.
- Use the existing CSS tokens only. If you need a new token, add it to `:root` and the dark theme together, and check its contrast (AA, 4.5:1 for text).
- Don't add fonts or libraries unless a step says so.
- Never show `TODO` text to visitors. If content is missing, hide the element.

## P0: Fix before anything else

1. **Remove all visible TODOs.** There are 5 live on the site now:
   - 2 "TODO" metric rows in the EY and Tableau cards
   - 3 "TODO: …" lines under the Tekion items
   - **Fix:** render a metric row or impact line only when it has content. Keep the TODOs as HTML comments or in a content file.
2. **Replace the placeholder art.** The EY and Tableau cards show grey boxes with "Information → relevance" and "Data → decisions".
   - Until real images exist, make a simple typographic cover in the site's style:
     - `--surface` background
     - The project's initial or a small abstract line drawing in `--line`/`--muted`
     - The category eyebrow
   - Give it the same 16:10 ratio as the image cards, so it looks deliberate rather than missing.
3. **Fix the misaligned card actions.** "Read case study →" and "Live demo ↗" sit on different baselines and use different sizes and colours, on both desktop and mobile.
   - Put them in one flex row with `align-items: center; gap: 16px`.
   - Make "Read case study →" a text link in `--ink` at 600 weight.
   - Make "Live demo ↗" a small secondary button: 14px, 1px `--line` border, 4px radius, 36px tall, with a 44px hit area on touch.

## P1: Tech stack and library styling

Right now every stack is plain grey text:
- **Card tags** (`ul.tags`) are 14px `--muted` text separated only by spaces. They read like a sentence and wrap awkwardly ("PyTorch Computer vision Three.js / FastAPI").
- **About section:** "I build with" and "Exploring now" are lists separated by middle dots.
- The old site used small chips, which scanned better.

Bring the chips back in the new style. Use one consistent component everywhere.

**Chip component (`.chip`):**
- Inter 12px, weight 500, line height 1, `padding: 6px 10px`, `border-radius: 999px`, `white-space: nowrap`.
- Default: `background: var(--surface)`, `color: var(--body)`, no border.
  - Filled and borderless means "label, not clickable". This keeps chips visually separate from the outlined buttons (the hobby buttons and "Résumé").
- Layout: `display: flex; flex-wrap: wrap; gap: 6px`. Mark up as `<ul class="chips" aria-label="Tech stack">`.
- Dark theme: the same tokens. Check `--body` on `--surface` stays above 4.5:1 (it's ~10:1 now).

**Variants (use sparingly):**
- `.chip--primary`: `background: var(--accent-wash)`, `color: var(--accent)`. Only for the first, defining technology of each project (PyTorch for FloorPlan3D, for example). One per card, at most.
- `.chip--learning`: transparent background, `1px dashed var(--line)`, `color: var(--muted)`. Only for "Exploring now" in About, so "things I use" and "things I'm learning" look different at a glance.

**Where to use them:**
- **Project cards:** at most 4 chips per card, the most important first. Place them directly under the description, 16px above the metrics. Show any extra as "+2" in a muted chip that links to the case study.
- **Case-study pages:** a "Stack" block in the sidebar or after "How it works". Group by role, one row each, with a 12px uppercase eyebrow label on the left (120px column on desktop, stacked on mobile):
  - FloorPlan3D:
    - **Models:** PyTorch, Faster R-CNN, U-Net, ResNet-18
    - **Vision:** OpenCV, scikit-image, RapidOCR
    - **3D and web:** Three.js, FastAPI
  - Trends:
    - **Models:** Grounding DINO, ByteTrack, ViTPose+
    - **Geometry:** OpenCV, RoMa, LightGlue, COLMAP, Open3D
    - **3D:** Gaussian splatting (gsplat)
- **About:** keep the two labelled rows, "I build with" (default chips) and "Exploring now" (`.chip--learning`).
  - Put labels in a 120px left column on desktop and above the chips on mobile.
- **Optional, ask me first:**
  - **Monospace font:** chips in a monospace font (JetBrains Mono 500, Latin subset, about 20 KB WOFF2, self-hosted) for a "code" feel. Only for chips, nowhere else.
  - **Logos:** small monochrome logos (Simple Icons, CC0, 14px, `currentColor`) on the About chips only, never on cards.

## P1: Card and section polish

4. **Card density.** The work section is about 2,100px tall on desktop, because each card carries the full summary, tags and a metrics table.
   - Clamp the card description to 3 lines (`-webkit-line-clamp: 3`). The full text lives in the case study.
   - Replace the metrics table with a row of 3 compact stat tiles:
     - Number: 22px, weight 600, `tabular-nums`, `--ink`
     - Label: 12px, `--muted`, max 2 lines
     - Tiles divided by 1px `--line` rules
   - On mobile keep 3 across if they fit at 320px. Otherwise stack them 1 per row.
   - Target: every card in a row is the same height, with actions pinned to the bottom (`display: flex; flex-direction: column`, actions `margin-top: auto`).
5. **Image framing.**
   - Every card and case-study image gets the same frame: 8px radius, 1px `--line` border, `object-fit: cover` at 16:10.
   - Set `object-position` per image so the meaningful part shows. The FloorPlan3D screenshot is currently cropped through the UI chrome.
   - In dark mode, add `filter: brightness(.92)` to light screenshots, so the cards don't glare against `#121211`.
6. **Hover and focus on cards.**
   - Whole-card link: border goes from `--line` to `--ink`, a 2px lift, and the image scales to 1.02 inside the frame (only when motion is allowed).
   - Focus-visible looks the same as hover, plus the accent outline.
   - Transitions 150–200ms ease-out.
7. **Eyebrow colour discipline.** The accent is on every section eyebrow and every card eyebrow, which dilutes it.
   - Keep the accent on **section** eyebrows ("SELECTED WORK", "KEEP IN TOUCH").
   - Card eyebrows ("AI · COMPUTER VISION · LIVE DEMO") go to `--muted`. If you want, show the "LIVE DEMO" / "PILOT" / "NDA" status as a small chip.
8. **Experience section.**
   - Give the three Tekion items a left timeline rule: a 1px `--line` vertical line with a 7px dot per item, and the date or role in 12px `--muted`.
   - "Worked with" (Tekion · EY · Jio Institute) is tiny plain text. Either show the names as 17px weight 600 `--muted` wordmarks separated by 24px, or remove the row. As it is, it reads as a footnote.
9. **About section rhythm.**
   - "Away from the keyboard" sits too close to the stack rows above it. Give it the standard 48px gap before an H3.
   - The hobby buttons have a 1px **ink** border, which is heavier than anything else on the page. Restyle them as a segmented control:
     - `--line` borders and a `--surface` background
     - Selected item: `--ink` background, `--paper` text, `aria-pressed="true"`
     - 44px tall
10. **Hero availability line.** It's missing from the live hero. Add it under the value line: a 8px `--accent` status dot, then "[Open to … from Month YYYY · Location / remote]" in 14px `--muted`. If I haven't given you the text, add the component hidden and tell me.

## P2: Small refinements

- **Section dividers:** use one style everywhere, a full-width 1px `--line` rule with 96px above and below on desktop. Right now some sections have rules and some don't.
- **Links in body text:** `text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-color: var(--line)`, turning `--accent` on hover. Arrows (↗ →) are part of the link, not separate spans.
- **Featured mini-card in the hero:** use a sharper 2x thumbnail (`srcset`). Its border and radius must match the project cards.
- **Sidebar:** the active nav item uses an underline. Make it a 2px `--accent` bar on the left instead, so it doesn't look like a link. Align the avatar and name to the same left edge as the nav.
- **Selection colour:** `::selection { background: var(--accent-wash); color: var(--ink); }`.
- **Print stylesheet (optional):** hide nav and buttons, black on white, show link URLs after case-study links. This helps recruiters who print.

## Verification before you hand back

- Screenshots at 1440×900, 768×1024, 375×812 and 320 px, in light and dark. Include close-ups of: a project card, the About stack rows, the Tekion timeline, and the case-study Stack block.
- Search the rendered HTML for visible "TODO". There must be none.
- Every card in a row is the same height. Card actions share one baseline.
- Contrast: chips, eyebrows, stat labels and the segmented control meet AA in both themes. List the ratios.
- Keyboard: tab through every card and the segmented control. Focus must always be visible.
- Lighthouse scores no worse than before this pass. CLS < 0.05.
- Hand back with what changed, the screenshots, and anything you hid because content was missing.
