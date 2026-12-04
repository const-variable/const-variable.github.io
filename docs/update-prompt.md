# Prompt: update const-variable.github.io

Paste everything below the line into a coding agent (Claude Code or similar) opened in the portfolio repo. Attach or paste `docs/case-studies.md` along with it. Fill in the [brackets] first.

---

You are a senior product designer and frontend engineer. Update my portfolio site (this repo, deployed to https://const-variable.github.io/ via GitHub Pages) using the brief below.

**The goal.** The site should turn a 30–60 second visit from a recruiter or client into a click on "View work", "Résumé" or "Email". Keep the current visual language: calm typography, lots of whitespace, a personal voice, light and dark themes. This is a restructure and content upgrade, not a rebrand.

## Ground rules

- Start by reading the codebase. Tell me the stack, how the site builds and deploys, and where the content lives. Then make a short plan and wait for my OK before editing.
- Work on a new branch. Commit in small logical steps. Don't push or deploy; I'll review locally.
- Don't invent facts, metrics, employers or testimonials. Use only the copy I give you. Where something is missing, leave a visible `TODO:` placeholder and list it at the end.
- Keep the site fast: no new heavy frameworks, no animation libraries. Optimise images (WebP/AVIF, `width`/`height` set, `loading="lazy"` below the fold).
- Write in plain English, without Oxford commas, to match my existing tone.

## 1. Positioning and hero (P0)

- Replace the hero sub-line with a sharp value statement:
  > "[Senior software engineer — 4 years shipping product at Tekion — now building applied AI: computer vision and 3D.]"
  Keep "Building things. Following curiosity." as the H1 if it still fits. Otherwise make the value statement the H1.
- Add an availability line under it, with a small status dot: "[Open to AI/ML engineering roles and freelance projects from Month YYYY · Location / remote]".
- CTAs:
  - Primary button: "View my work" (scrolls to #work).
  - Secondary: "Résumé" (opens the PDF).
  - Tertiary text link: "Email me".
  - Make the primary button visually stronger than the other two.
- Close the large empty gap between the intro paragraph and the CTAs on mobile (about 150 px at a 375 px width).
- The work section must be visible, or clearly hinted by peeking content, within the first viewport on a 1440×900 desktop.

## 2. Reorder the page (P1)

New order:
1. Hero
2. Selected work
3. Experience (Tekion)
4. About
5. Contact

- Move the "Right now" card and the hobby tabs into About.
- Remove "The notebook" from the nav and the page until there's at least one real post. Keep the code behind a flag or in a commented block so it's easy to restore.
- Update the sidebar/top nav labels to match: Work · Experience · About · Contact.
- Put a persistent "Résumé" link in the header or sidebar on every screen size.

## 3. Case studies (P0)

Rebuild the work section as case-study cards, in this order:
1. FloorPlan3D
2. Trends Store Digital Twin
3. EY tax intelligence feed
4. Tableau retail dashboard

The copy for 1 and 2 is in `docs/case-studies.md`. Use it as written.

**Collapsed card.** Shows:
- Category eyebrow (e.g. "01 · AI · Computer vision · Live demo")
- The plain project name first, then the tagline
- A one-to-two-line summary
- Tech tags
- A row of 2–3 metric highlights in a stronger weight
- A thumbnail
- Buttons: "Live demo ↗" (when there is one) and "Read case study"

**Expanded view.** Either an inline expansion or a dedicated page such as `/work/floorplan3d/`. Prefer dedicated pages if the stack allows: they can be linked to and indexed. Sections:
- Problem
- My role
- What I built
- How it works
- The hard part
- Results (metrics as a highlighted list)
- What's next
- What I learned
- Image slots

**Demo links:**
- FloorPlan3D: https://sliced-thwarting-wireless.ngrok-free.dev/. This link depends on a server that may be offline, so also embed a short muted looping video or GIF of the app as a fallback. Placeholder path: `assets/work/floorplan3d-demo.mp4`.
- Trends: https://trends-store-andheri.netlify.app/

**Images:**
- Create clearly named placeholder slots (e.g. `assets/work/floorplan3d-hero.webp`) with the captions from the copy. I'll drop in the real images.
- Every image needs useful alt text.
- Trends footage must have faces blurred. Add a code comment reminding me to confirm client approval.

**EY:**
- Rewrite the card so it doesn't open with "LIVE PROJECT" and then refuse details.
- Use the structure Problem → my role → approach → result, with `TODO:` for an approximate result range (e.g. "cut analyst triage time by ~X%").
- Add a line such as "Details are under NDA. Happy to walk through the architecture on a call."

**Tableau:** same card structure. Link to Tableau Public if one exists (`TODO:` otherwise).

Add the section intro from the copy file above the cards.

## 4. Experience: make Tekion visible (P0)

- Show the three Tekion items open by default as compact cards: appointments, component library, React Native app. No accordion.
- Give each one line of impact, with `TODO:` placeholders for numbers I'll supply. Examples:
  - "Component library adopted by [N] teams / [N] products"
  - "Mobile app shipped from zero to [N] users / [store rating]"
  - "Scheduling flow [metric]"
- Promote the "mentored junior engineers and interns, ran 200+ interviews" line to a visible seniority callout in this section.
- Add a small "Worked with" logo row: Tekion, EY, Jio Institute. Use simple monochrome text marks if logos aren't licensed; don't download brand assets without asking me.
- Add a slot for 1–2 short testimonials (`TODO:` quote, name, role). Hide it if empty.

## 5. Reduce novelty and noise (P1)

- **Logo:** keep the Sanskrit line तत् त्वम् असि as the one signature detail, but stop the endless typewriter cycling. Type the name once on load, then show the Sanskrit as a subtle tooltip/hover or a static footer line with its translation ("You are that").
- **Time-in-India joke:** remove it, or move it into About as a one-time line.
- **"Type hello" easter egg:** keep it, but don't mention it in visible UI.
- **Motion toggle:** respect `prefers-reduced-motion` automatically, and keep the toggle as an override.

## 6. Scroll reveal and perceived speed (P1)

- Content must never look blank. Reveal earlier: IntersectionObserver `rootMargin: "0px 0px -10% 0px"`, threshold ≤ 0.1, duration ≤ 300 ms, small translate (≤ 12 px).
- Never hide anything above the fold or the first item of each section.
- With reduced motion, show everything immediately.
- If JS fails, content must be visible: no `opacity:0` in CSS without a JS-added class.

## 7. Typography (P1)

**What's there now.** I measured the live site at 1440 px and 375 px:

- **Too many sizes.** 20+ different font sizes (9.5, 10, 11, 11.5, 12, 12.5, 13, 14, 15, 16, 17, 19, 20, 22, 23, 29, 43, 58 and 61 px) and no scale.
- **Body text is too small.** Most of it is 11–14 px: project descriptions 11–12 px, Tekion details 11 px, eyebrows and tags 9.5–10 px. On mobile, 59 text elements are under 12 px.
  - The norm is 16 px for body text, with 12 px as the floor for any readable text.
- **Headings are hairline.** The H1 and H2s are Roboto 100 (Thin). At 27 px on mobile and 29 px for section titles, that reads faint and fragile.
- **Weight jumps.** Weights go straight from 100 to 400 to 700, so hierarchy comes from size alone.
- **Unused tokens.** `--serif`, `--sans` and `--mono` all point to Roboto.
- **Font Awesome** loads in full from cdnjs for about 6 icons.

**Fix.** Replace this with a small type scale built from CSS custom properties, and use only these steps everywhere:

| Token | Desktop | Mobile | Weight | Line height | Use |
|---|---|---|---|---|---|
| `--fs-display` | 56px | 36px | 300 | 1.1 | H1 only |
| `--fs-h2` | 36px | 28px | 400 | 1.2 | Section titles |
| `--fs-h3` | 22px | 20px | 600 | 1.3 | Card/project titles |
| `--fs-lead` | 20px | 18px | 400 | 1.55 | Hero intro, case-study intros |
| `--fs-body` | 17px | 16px | 400 | 1.65 | All paragraphs |
| `--fs-small` | 14px | 14px | 400–500 | 1.5 | Meta, tags, captions, nav |
| `--fs-eyebrow` | 12px | 12px | 600, uppercase, +0.08em | 1.4 | Eyebrows ("01 · AI") only |

Use `clamp()` for fluid sizes between the two columns, e.g. `--fs-display: clamp(2.25rem, 1.4rem + 3.2vw, 3.5rem)`.

**Rules:**
- **Minimum weight is 300**, and only at display size. Never use 100.
- **Font:** switch to **Inter** (variable, self-hosted WOFF2, subset to Latin, `font-display: swap`, preload the one file). Roboto plus Material blue makes the site look like a default Android template.
  - Optional: one display face for the single italic word in the H1 ("*curiosity*"), e.g. Instrument Serif italic. That's the one expressive moment. Don't use it anywhere else.
  - Keep Tiro Devanagari only for the Sanskrit line, subset as it is today.
- **Numbers:** metric numbers use `font-variant-numeric: tabular-nums` and weight 600.
- **Line length:** paragraphs `max-width: 68ch`, eyebrow/meta text `max-width: 40ch`. Today some paragraphs are 313 px wide at 11 px, which is narrow and tiny.
- **Spacing:** use paragraph spacing (`margin-block: 0 1em`) instead of extra line height.
- **Icons:** remove Font Awesome. Inline the ~6 SVG icons, each with `aria-hidden="true"` and an accessible label on the control.
- **Clean up:** delete unused or misleading tokens (`--serif`, `--mono`, `--pink-ink`, `--orange-wash`, `--stone-ink`).

## 8. Layout and placement (P1)

**What's there now.** I measured these on the live site:

- **Desktop.** A 215 px sticky sidebar and a 725 px main column, centred as a 1032 px block with ~200 px of empty margin on each side.
  - The hero section alone is 800 px tall, so the work section starts at y≈800 and is just below the fold at 1440×900.
- **Mobile.**
  - The sticky header is 104 px (13% of the screen) and holds the wordmark, theme and motion toggles and a 4-link nav squeezed into one row.
  - Work starts at y≈890, below the first screen.
  - The skill chips leave a blank band (~150 px) until their entry animation runs.
- **Tap targets under 44×44 px on mobile:**
  - Nav links: 36 px tall, "Say hello" is 40 px wide.
  - Theme toggle 33×33 and motion toggle 50×32.
  - Hero CTAs 21–24 px tall.
  - "Jio Institute" link 13 px tall, résumé link 19 px.
  - Social icons 40×40.
- **Inconsistent spacing.** Section padding varies (82 / 61 / 58 px), and the H1 to CTA to "Right now" spacing varies.

**Fix.**

- **Grid and container:**
  - One container, `max-width: 1200px`, centred, side padding `clamp(20px, 5vw, 48px)`.
  - Sidebar 240 px plus a content column of `minmax(0, 760px)`, with a 64 px gap.
  - Case-study pages drop the sidebar and use a single 720 px reading column, with full-bleed images up to 1100 px.
- **Spacing scale** (4 px base): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
  - Sections: `padding-block: 96px` desktop, `64px` mobile, the same for every section.
  - Section title to content: 32 px. Card to card: 24 px. Card inner padding: 24 px desktop, 20 px mobile.
- **Hero height.** Content-driven, not a fixed 800 px. Hero top padding 96 px desktop, 32 px mobile.
  - Target: the first project card's top edge is visible at 1440×900 and 375×812.
- **Hero layout, desktop:**
  - Left: eyebrow → H1 → value line → availability → CTA row.
  - Right, or below at < 1024 px: a "Featured" mini-card of FloorPlan3D with its thumbnail.
  - Move the "Right now" card to About.
- **Mobile header:**
  - A slim 56 px sticky bar with the wordmark and one menu button.
  - The menu opens a full-height sheet with nav, theme and motion toggles and a Résumé button.
  - Hide the header on scroll down and show it on scroll up.
  - Keep `scroll-padding-top` equal to the header height.
- **Tap targets.** Every interactive element must be at least 44×44 px on touch: pad the hit area, not the text. Keep at least 8 px between neighbouring targets.
- **Reserved space.** No layout shift and no blank bands: skill chips, images and the hero must reserve their final space and fade in place. Target CLS < 0.05.
- **Project cards:**
  - Two-column card grid on desktop (≥ 1024 px), one column below that.
  - Thumbnails at a fixed 16:10 aspect ratio, with the image on top.
  - The whole card is clickable to the case study, with the demo link as a separate button inside it.
- **Sticky elements.** At most one sticky element per breakpoint. Remove the floating back-to-top button on mobile if the header reappears on scroll up.
- **Breakpoints:** 0–639, 640–1023, 1024–1279, 1280+. Test 320 px width too: no horizontal scroll and no clipped text.

## 9. Colour theme (P1)

**What's there now.** Stock Material Design: white `#FFFFFF`, ink `#212121`, greys `#424242` / `#616161`, and Material Blue (`#2196F3` / `#1565C0`) as the accent. Text contrast passes AA, but there are two problems:

- **It's generic.** Material Blue with Roboto reads as "default template" rather than a personal brand.
- **One accent fails contrast.** `#2196F3` on white is only **3.1:1**. That's fine for decorative stars, but it's also used on the email arrow and link icons. Keep it off text and icons that carry meaning.

**Fix.** Use a warm, editorial palette: near-monochrome with one terracotta/saffron accent. It's calmer and more distinctive, it suits the Indian/Sanskrit thread already on the site, and it makes the 3D project images (which are colourful) the stars. Every pair below is checked against WCAG AA:

```css
:root {
  --paper:        #FAFAF7;  /* warm off-white page */
  --surface:      #F2F1EC;  /* cards, "Right now" */
  --ink:          #161616;  /* headings        17.3:1 on paper */
  --body:         #3A3A3A;  /* paragraphs      10.9:1 */
  --muted:        #66645E;  /* meta, captions   5.7:1 */
  --line:         #E4E2DC;  /* borders, rules */
  --accent:       #B8430F;  /* links, primary button, eyebrows  5.2:1 on paper, 4.8:1 on surface */
  --accent-hover: #9A3409;
  --on-accent:    #FFFFFF;  /* text on the primary button  5.5:1 */
  --accent-wash:  #F6E7DD;  /* tag and status-dot backgrounds */
  color-scheme: light;
}
:root[data-theme="dark"] {
  --paper:        #121211;
  --surface:      #1C1C1A;
  --ink:          #F2F1EC;  /* 16.6:1 */
  --body:         #C9C7C0;  /* 11.1:1 */
  --muted:        #9C9A93;  /*  6.7:1 */
  --line:         #2E2D2A;
  --accent:       #F08A4B;  /*  7.5:1 on paper */
  --accent-hover: #F5A06B;
  --on-accent:    #121211;  /*  7.5:1 */
  --accent-wash:  #2A1D15;
  color-scheme: dark;
}
```

**Rules:**
- **Accent is rare.** Use it only for links, the primary button, eyebrows, the availability dot and the one decorative star. Everything else stays neutral.
- **Link states.** Links have a visible underline (`text-underline-offset: 3px`, 1px, `--line` colour) that turns `--accent` on hover and focus. Don't rely on colour alone.
- **Focus.** Focus ring: `2px solid var(--accent)`, `outline-offset: 3px`.
- **Default theme.** Follow `prefers-color-scheme` on first visit, then remember the user's toggle.
- **Avatar.** Don't invert the avatar in dark mode (`filter: invert`). Use a dark-mode version of the sketch, or a transparent PNG/SVG whose stroke uses `currentColor`.
- **Fallback.** If I'd rather stay cool-toned, use the same structure with accent `#3730A3` (indigo) and dark accent `#A5B4FC`. Don't keep Material Blue `#2196F3`.

## 10. Other UX patterns to check (P2)

- **One primary action per screen.** In each section, only one element gets the filled accent button.
- **Consistent labels.** "Résumé" everywhere. Use the same arrow convention everywhere: ↗ means it opens another site or a PDF, → means it goes to a page on this site. Links that open a new tab say so to screen readers.
- **Clickable cards.** Show a hover state (border to `--ink`, a 2 px lift, motion only when allowed) and a focus state matching hover.
- **Empty states.** No visible "coming soon" placeholders anywhere.
- **Copy email.** Show a toast/inline "Copied" confirmation that's announced with `aria-live="polite"`.
- **Scroll position.** Keep `scroll-margin-top` so headings aren't hidden under the sticky header when you jump to them.
- **Dates.** Write dates and ranges the same way everywhere ("2020–2024", "Oct–Nov 2026").

## 11. Accessibility and SEO (P2)

- Every expandable control gets a real `<button>` with `aria-expanded` and `aria-controls`.
- Visible focus styles. Logical heading order (one H1 per page).
- `alt` text on every image. Respect the colour-contrast rule above.
- Add `Person` JSON-LD:
  - name: Maulik Chaudhary
  - jobTitle: [ ]
  - url
  - sameAs: GitHub, LinkedIn, Behance
- Make the OG image show my name + role.
- Each case-study page gets its own title, description and OG tags.
- Update the meta description to match the new positioning.

## 12. Contact (P2)

- Repeat the availability line.
- Keep the email with its copy button.
- Add a "Book a 20-min call" link (`TODO:` Calendly/Cal.com URL; hide it if empty).
- Keep the GitHub, LinkedIn, Behance and résumé icons, each with an accessible label.

## Verification before you hand back

- Run the site locally and check desktop (1440×900), tablet (768×1024), mobile (375×812) and 320 px width, in both light and dark themes. Take screenshots.
- Check that only the type-scale sizes are used: list the distinct computed font sizes on the page, and confirm there's no text under 12 px and no font weight under 300.
- Check that every interactive element is at least 44×44 px on mobile, and that all text and meaningful icons meet AA contrast in both themes.
- Check the first desktop viewport shows the hero, the CTAs and the start of the work section.
- Check no section appears blank during a fast scroll, and that the site works with JS disabled.
- Run Lighthouse (or equivalent). Target ≥ 95 on Performance, Accessibility, Best Practices and SEO. Report the scores.
- Check every link and the keyboard navigation through the whole page.

**Hand back with:**
- What changed, per section
- Screenshots
- Lighthouse scores
- The list of every `TODO:` I need to fill in: images, metrics, testimonials, links
