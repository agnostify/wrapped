# What could break later

Each entry lists the risk, what would set it off, and how to check.

## Google Fonts changes or goes down
- Trigger: Google changes its font CSS format or blocks requests with our user agent.
- Check: run `npm run example` and look for "falling back to system fonts" in the output.

## Chrome download fails on install
- Trigger: puppeteer's Chrome download is blocked by a company network, or a new Node version breaks puppeteer 25.
- Check: fresh clone, `npm install`, `npm run build` in the starter folder. `--preview-only` still works without Chrome.

## Platform image rules change
- Trigger: Instagram, TikTok or LinkedIn change their carousel size or the 10-image limit.
- Check: compare `SIZES` and the 10-slide limit in `src/config.js` with each platform's current help page.

## Fonts with missing weights look off
- Trigger: a user picks a Google Font without weights 500, 700 and 900, so the browser fakes bold.
- Check: build the starter with a thin font such as "Lora" and look at the titles.
