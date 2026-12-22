# Emmanuel Oso’s portfolio

A hiring manager can see what Emmanuel builds and reach his work in one click, while a curious engineer can explore his desk.

## Local development

Run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). Check changes with `npx tsc --noEmit -p .`, `npx eslint src` and `npm run build`. Use `npm start` for the production build.

Set `SITE_URL` to the public origin before building for a custom domain. On Vercel the production URL is used automatically when available. The share image lives at [src/app/opengraph-image.png](src/app/opengraph-image.png).

## Content and navigation

- Edit [portfolio data](src/data/portfolio.ts) for projects, employment and contact information. Replace [the résumé](public/resume.pdf) when experience changes.
- Recruiters can open `#work` for payment systems, `#record` for outcomes and `#resume` for experience and the PDF.
- Engineers can browse repositories at `#built` and background at `#about`.
- `#contact` lists ways to reach Emmanuel. `#book` opens an email draft with a suggested weekday and time in Lagos. No appointment is reserved automatically.
- `#room` loads the Three.js workspace on demand. Drag the room or use the arrow keys to look across a 180° arc. Click or tap either curtain to draw both panels. The toolbar offers the same control. Select an object or its marker to move closer. Reduced motion skips camera transitions. Escape closes a section or close-up. The same content is available without WebGL.

## Visual system

Newsreader’s italic follows the pen strokes of the desk drawing. Commissioner’s open counters and tabular digits keep navigation, dates and the Lagos clock easy to scan. Both fonts are served locally with their licenses in [src/app/fonts](src/app/fonts).

The [style sheet](src/app/globals.css) defines the two palettes. Ratios below use WCAG relative luminance and sRGB values, rounded to two decimals. Each pair lists the ratio on the page followed by the ratio on a panel.

| Token | Light | On page / panel | Dark | On page / panel |
| --- | --- | --- | --- | --- |
| `--bg` | #F6F8FC | | #101A2D | |
| `--surface` | #FFFFFF | | #1E2D46 | |
| `--text` and focus | #101F3B | 15.42 / 16.39 | #EDF3FF | 15.62 / 12.42 |
| `--text-muted` | #43536D | 7.32 / 7.79 | #B7C5DD | 9.97 / 7.93 |
| `--line` for controls | #697993 | 4.15 / 4.41 | #8094B5 | 5.65 / 4.49 |
| `--accent` | #2854C5 | 6.24 / 6.64 | #9BBAFF | 8.99 / 7.15 |

The primary action and selected text use `--on-accent` against `--accent`. White on blue measures 6.64:1 in daylight. Navy on pale blue measures 8.99:1 at night. Hover states use the text and page colours in reverse. Room controls and marker labels use opaque surfaces so camera position cannot change their contrast.

<details>
<summary>Desk illustration source and prompt</summary>

The built-in image generation tool produced the drawing, encoded as [public/desk.webp](public/desk.webp). The skyline is an illustration of Lagos, not a photograph of the view from Emmanuel’s room.

Create a standalone editorial pen and ink spot illustration, for a personal portfolio. Landscape 5:4 aspect ratio. ONLY very dark midnight navy blue ink printed on pure white background. Fine, lively architectural pen sketch, confident variably weighted contours, loose expressive hand-done short pen hatching, stipple, sparing rich dark navy ink fills and plenty of white negative space. Richly observed and charming like a drawing for a literary magazine. A three-quarter view from slightly above of a Lagos software engineer's personal workspace, an inviting, distinctly lived-in compact wooden writing desk on simple trestle legs, wide monitor in center showing a dark code editor with tiny broken white lines of code, open laptop on the left, white coffee mug, notebook, keyboard, jointed anglepoise task lamp angled in from the left. A handsome cushioned swivel office chair slightly pulled out in right foreground, rotated toward the screen. To the far right a big leafy tropical houseplant in a pot on floor. Above and behind desk an airy open casement window with a delicate distant view over the Lagos lagoon, an iconic single-pylon cable-stayed Lekki bridge and a few city buildings and birds, loosely sketched with much finer lighter lines than the desk. A small cluster of taped notes next to the window. Bright daylight. No walls, no floor apart from short hatching for contact shadows. Isolate this vignette as a silhouette floating on pure flat white, seamless margins, no rectangular framing, no cropping, entire illustration including chair wheels, plant and table legs must be in frame. Fill the frame with minimal white margin. No text, no lettering, no logos, no people, no gradients, no grey washes, no other colors, no vector graphics or photorealism.

</details>
