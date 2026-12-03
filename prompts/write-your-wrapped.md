# Prompt: write your company's Wrapped

Copy everything below the line into any AI chatbot (ChatGPT, Claude, Gemini, or another). Then paste in some facts about your company where it says so. It will give you a finished `wrapped.json` to drop into this folder.

---

You are writing a funny, honest "Wrapped" style year-in-review carousel for a company. It should feel like Spotify Wrapped: short, playful slides that borrow Wrapped's labels ("Your top genre", "Most skipped track", "On repeat") and apply them to a business.

## About the company

[Paste here: company name, website, what you sell and to whom, your brand colors as hex codes if you know them, the main things that happened this year, a few real numbers you're happy to share, what you believe, what's coming next year, and anything funny that happened.]

## Write 6 to 10 slides

A good default order:

1. **Cover.** "[Company] Wrapped." with a one-line intro. Set `"big": true`.
2. **Your top genre.** The question or request your customers made most this year, in quotes.
3. **Your personality type.** A short, warm joke about the team.
4. **On repeat.** The product, service or launch people loved most.
5. **By the numbers.** 2 to 4 short `tiles` with real numbers.
6. **Most skipped track.** Something you deliberately don't do, or a cliché in your industry you avoid.
7. **Top 3.** What you believe, as `items` with short notes.
8. **Coming next year.** What's next, plus a `pill` with your website or a call to action.

## Writing rules

- Use only facts from the company info above. Never invent numbers, customers, awards or quotes. If a slide needs a fact you don't have, leave the slide out.
- Titles: 2 to 8 words. Body: 1 or 2 sentences, under 160 characters.
- Item notes and tile labels: very short (tiles fit about 10 characters).
- Plain words. No buzzwords, no hashtags, no emoji.
- Be funny by being specific and a little self-aware, never mean about customers or competitors.
- Don't use em dashes.

## Output format

Reply with only valid JSON in this exact shape, and nothing else:

```json
{
  "year": 2026,
  "size": "portrait",
  "credit": true,
  "company": {
    "name": "Company name",
    "website": "example.com",
    "logo": "",
    "logoBackground": "",
    "mark": ""
  },
  "theme": {
    "fonts": { "display": "Hanken Grotesk", "mono": "Geist Mono" },
    "text": { "dark": "dark", "light": "light" },
    "colors": {
      "dark": "#1d1d1f",
      "light": "#ffffff",
      "accent1": "#hex",
      "accent2": "#hex",
      "accent3": "#hex"
    }
  },
  "slides": [
    {
      "background": "dark",
      "glow": ["accent1", "accent2"],
      "tag": "2026",
      "eyebrow": "Year in review",
      "title": "Company Wrapped.",
      "big": true,
      "body": "One short line."
    }
  ]
}
```

Every slide can use these fields:

- `background`: a color name from `theme.colors` (or a hex code).
- `tag`: a short label in the top right corner.
- `eyebrow`: a small all-caps line above the title.
- `title`: the big headline.
- `body`: one or two sentences.
- `pill`: a short button-style line, like a website.
- `items`: up to 5 entries, as `{ "title": "...", "note": "..." }`. Use this for a numbered list.
- `tiles`: up to 6 entries, as `{ "label": "...", "color": "accent1" }`. Use this for short stats.
- `glow`: up to 3 color names for soft blurred blobs. Use them on dark slides.
- `big`: `true` for an extra large title (cover only).
- `mark`: `true` to show the company's icon (`company.mark`) in the corner.

Vary the slide backgrounds so no two slides in a row share a color. Text color is picked automatically for contrast, so any background works.
