# Agnostify Wrapped

**Make a Spotify Wrapped style year-in-review carousel for your company.** Edit one file, run one command, and get post-ready slides for Instagram, TikTok, LinkedIn and X.

![Eight example slides from Agnostify's own Wrapped](docs/agnostify-example.png)

We made one for ourselves at [Agnostify](https://agnostify.com), people liked it, so here's the kit. It's free and open source (MIT).

## What you get

- **8 or so slides as PNG images** (1080x1350 by default), ready to post as a carousel.
- **A swipeable preview page** you can open in any browser to check them.
- **Your brand:** your logo, your colors and any Google Font.
- **Text that fits:** long lines shrink a little to fit, and the build warns you if a slide is still too full.
- **Readable text on any color:** dark or light text is picked automatically for each background.

## Quick start (about 10 minutes)

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/agnostify/wrapped.git
cd wrapped
npm install
npm run init
npm run build
```

`npm run init` makes a `wrapped.json` filled with an example coffee shop. Open it, swap in your own words, colors and logo, and run `npm run build` again. Your slides land in `wrapped-out/`.

![The starter example, a made-up coffee shop](docs/starter-example.png)

## Let a chatbot write it

Don't want to write eight jokes about your own company? Open [prompts/write-your-wrapped.md](prompts/write-your-wrapped.md), copy the prompt into ChatGPT, Claude or Gemini, add a few facts about your year, and paste the answer into `wrapped.json`.

The prompt tells the chatbot to use only the facts you give it. Still read every slide before you post: you know your company, and it doesn't.

## The settings file

```json
{
  "year": 2026,
  "size": "portrait",
  "credit": true,
  "company": {
    "name": "Brightside Coffee",
    "website": "brightside.example",
    "logo": "",
    "logoBackground": "",
    "mark": ""
  },
  "theme": {
    "fonts": { "display": "Hanken Grotesk", "mono": "Geist Mono" },
    "text": { "dark": "espresso", "light": "foam" },
    "colors": { "espresso": "#2b1d16", "foam": "#fffaf3", "caramel": "#d9944a" }
  },
  "slides": [
    { "background": "espresso", "eyebrow": "Year in review", "title": "Brightside Wrapped.", "big": true }
  ]
}
```

| Setting | What it does |
|---|---|
| `size` | `portrait` (1080x1350, best for Instagram and LinkedIn), `square` (1080x1080) or `story` (1080x1920, TikTok and Stories). |
| `credit` | Adds a small "Made with Agnostify Wrapped" line to the last slide. Set it to `false` to turn it off. |
| `company.logo` | Your logo file (PNG, JPG, WebP or SVG), like `"logo.png"`. It must sit in the same folder as the settings file or a folder inside it. Leave it empty to show your name in text. |
| `company.logoBackground` | A color to put behind the logo as a rounded pill, if your logo needs one to stand out. |
| `company.mark` | An icon shown in the corner of any slide with `"mark": true`. |
| `theme.fonts` | Any two [Google Fonts](https://fonts.google.com): one for headlines and text, one monospaced font for the small labels. |
| `theme.text` | Your dark and light text colors. Each slide uses whichever reads better on its background. |
| `theme.colors` | Name your brand colors here, then use the names anywhere a color goes. |

### Slide fields

Every field is optional, but each slide needs a `title` or a list of `items`.

| Field | What it shows |
|---|---|
| `background` | Slide color: a name from `theme.colors` or a hex code. |
| `tag` | Small label in the top right corner. |
| `eyebrow` | Small all-caps line above the title, like "Your top genre of 2026". |
| `title` | The big headline. Add `"big": true` for an extra large one on the cover. |
| `body` | A sentence or two under the title. |
| `pill` | A button-style line, like your website. |
| `items` | A numbered list of up to 5, each `{ "title": "...", "note": "..." }`. |
| `tiles` | Up to 6 colored squares for short stats, each `{ "label": "48k cups", "color": "caramel" }`. |
| `glow` | Up to 3 color names for soft blurred blobs in the background. |
| `mark` | `true` to show `company.mark` in the corner. |

Instagram and TikTok allow up to 10 images per carousel, so the kit allows up to 10 slides.

## Commands

```bash
npm run init                                  # make a starter wrapped.json here
npm run build                                 # build slides from wrapped.json
npm run build -- path/to/wrapped.json         # build from another settings file
npm run build -- wrapped.json --out my-slides # choose the output folder
npm run build -- --preview-only               # only the preview page (faster)
npm run example                               # rebuild Agnostify's own Wrapped
```

## Ideas for slides

Borrow Wrapped's labels and point them at your business:

- **Your top genre:** the question customers asked most.
- **Your personality type:** a warm joke about the team.
- **On repeat:** your most loved product or launch.
- **Most skipped track:** something you deliberately don't do.
- **Top 3:** what you believe.
- **Coming next year:** what's next, with your website in a pill.

## Good to know

- Fonts load from Google Fonts while building, so you need an internet connection. Without one, the slides fall back to a system font and the build says so.
- Each build replaces the `slide-N.png` files in the output folder, so old slides never mix with new ones. Other files there are left alone.
- The first `npm install` downloads a copy of Chrome (about 150 MB) that the kit uses to take the screenshots.
- "Wrapped" is Spotify's name for its own year-in-review. This project isn't made by or connected to Spotify.

## License

Code: [MIT](LICENSE). The Agnostify name and logos in `examples/agnostify` are Agnostify's trademarks and aren't covered by the license, so please don't reuse them.

Made by [Agnostify](https://agnostify.com). We build AI agents that take the boring work off a business's plate.
