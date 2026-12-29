# Maulik Chaudhary's portfolio

A static portfolio at [const-variable.github.io](https://const-variable.github.io/), built with plain HTML, CSS and JavaScript. There is no build step, package install or server-side dependency.

## Preview locally

Run this from the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). The local server also serves the case-study directories at their normal URLs.

## Content and files

- `index.html`: hero, four projects, a one-line-per-job history, hobbies and contact. Keep it to about 150 words: detail belongs in the case studies and the résumé.
- `work/floorplan3d/index.html`: FloorPlan3D case study.
- `work/trends-store-digital-twin/index.html`: Trends Store Digital Twin case study.
- `work/ey-tax-intelligence/index.html`: EY tax intelligence case study.
- `work/tableau-retail-dashboard/index.html`: Tableau retail dashboard case study.
- `styles.css`: the dotted paper, pencil type, layout and light/dark colours.
- `script.js`: theme and motion preferences, doodle drawing, email copying and the portrait greeting.
- `avatar-sketch.js`: draws the pencil portrait stroke by stroke and adds its reactions (eyes follow the cursor, blinks, eyebrows lift near the email links). The portrait itself is the inline SVG in `index.html`.
- `card-scenes.js`: plays the project card drawings on hover or keyboard focus, and once on arrival on touch screens. The parts are marked with `art-*` classes in `index.html`; their timing is the inline `--d` delay and the keyframes sit at the end of `styles.css`.
- `paper-life.js`: adds the homepage's small moments: the dog, the falling leaves, drawing on the paper and the paper plane. It respects the motion setting, and the page is complete without it.
- `assets/work/`: optimised project images and future recordings. Homepage cards use inline SVG illustrations themed by the CSS colour tokens; real screenshots appear on the case-study pages.
- `resume/index.html`: the résumé page at `/resume/`, which every Résumé link opens in a new tab. It shares `styles.css` with the rest of the site and has a Download PDF link under the name. It is a one-page résumé targeted at AI engineer and applied ML roles; every point follows verb + what + scale + how + result.
- `assets/maulik-chaudhary-resume.pdf`: the downloadable résumé, generated from the print styles in `resume/index.html` as a plain one-column A4 page. After editing the HTML, run `node resume/build-pdf.js` (needs Playwright) so the PDF matches the page. Keep it general: no institute logos, no photo and no phone number.
- `sitemap.xml` and `robots.txt`: search indexing metadata.
- `docs/`: the case-study copy and the two design-review prompts used for the redesign (not linked from the site; excluded in `robots.txt`).

Architects Daughter (headings), Patrick Hand (text) and the Sanskrit subset of Tiro Devanagari are self-hosted in `assets/fonts/` with their licence files. The résumé PDF uses Arial, or Liberation Sans where Arial is not installed. The pencil grain on headings and drawings is the inline `#pencil` SVG filter at the top of each page, so a new page needs a copy of it. Every project picture also has its own inline `.frame` SVG, a sketched pencil frame whose viewBox matches the picture's proportions.

## Content maintenance

See [CONTENT-TODO.md](CONTENT-TODO.md) for unresolved facts, metrics, media and links. Missing facts are kept as HTML comments starting with `TODO`, never as visible text. Testimonials and a call-booking link can be added once there is real content.

FloorPlan3D's demo uses a temporary ngrok address. Update the case-study link if that address changes. Add a real recording at `assets/work/floorplan3d-demo.mp4` before enabling the muted looping video fallback.

Only publish Trends CCTV images or footage with faces blurred and client approval confirmed. The current portfolio uses the store-layout image rather than CCTV footage. The reminder also appears in the case-study source.

Keep copy free of Oxford commas and em dashes. Keep metric sample sizes and the store replay's pilot status visible when editing. Update page titles, descriptions and social metadata alongside content changes.

## Deployment

GitHub Pages serves the repository root from `master`. Pushing changes to `master` updates the live site after the Pages deployment completes. Keep `.nojekyll`, the case-study directories and local assets in the published root. No separate build command is required.

Theme follows the operating system on the first visit, then remembers an explicit choice. Reduced motion is automatic unless the visitor overrides it. Core content and links remain available without JavaScript.

The hobby doodles are inline outline SVGs that draw once on arrival and again on hover. The long case studies show the essentials and fold the rest into "The full story".

Confirmed project roles: Maulik was the sole engineer for FloorPlan3D. Trends Store Digital Twin was a team project, with his work covering calibration, tracking, 3D reconstruction and the replay viewer.
