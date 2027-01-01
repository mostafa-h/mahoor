# NEXUS / ID: screenshots and portfolio showcase

Pictures of the app on the branch `nexus`. All data in them is invented.

| Folder | What is in it |
|---|---|
| `screenshots/desktop` | Every page in English and Persian, 2880 x 1800 |
| `screenshots/phone` | The same pages on a phone, 780 x 1688 |
| `screenshots/cutouts` | Stages 01 to 08 with only the panels, on a transparent ground |
| `components`, `public/nexus` | The scrolling showcase: five slanted slices with a page in each, ready for a Next.js site |
| `preview/index.html` | The showcase on its own. Open it in a browser |
| `preview/colour.html` | A second look: links in a column, a colour over every slice but the open one |
| `preview/slices.html` | A still picture: all eight stages as short scattered slices with different ends. Component: `<NexusSlices />`. Position, cuts, width and number of slices: `components/nexus-slices.settings.js`, no build needed |

## Put it in the portfolio

1. Copy `components/nexus-showcase.tsx` and `components/nexus-showcase.css` into `components`.
2. Copy `public/nexus` into `public`.
3. Use it on a page:

```tsx
import { NexusShowcase } from "@/components/nexus-showcase";

<NexusShowcase />
```

For the second look: `<NexusShowcase look="colour" />`. It needs no other package. Titles, texts, colours and order are in the list `SCREENS` at the top of the component. `public/nexus` has pictures for all eight stages. No parent may have `overflow: hidden`, or the strips will not stay in place while scrolling (`overflow: clip` is fine).

## Make the pictures again

Needs Node with Playwright, and Python with Pillow. Start the demo build of the app on port 4191, then:

```bash
mkdir raw && node tools/shoot.mjs raw && python3 tools/images.py raw
```
