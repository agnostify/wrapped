import { readdir, unlink } from "node:fs/promises";
import path from "node:path";

/** Open the export page in headless Chrome and save each slide as a PNG. */
export async function exportPngs(html, config, outDir) {
  const { default: puppeteer } = await import("puppeteer");
  const browser = await puppeteer.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: config.width, height: config.height, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: "networkidle0", timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready);
    const fits = await page.evaluate(() => window.fitSlides());

    // Remove slides from an earlier, longer build so they can't be posted by mistake.
    for (const name of await readdir(outDir)) {
      if (/^slide-\d+\.png$/.test(name)) await unlink(path.join(outDir, name));
    }

    const files = [];
    const slides = await page.$$(".slide");
    for (const [i, slide] of slides.entries()) {
      const file = path.join(outDir, `slide-${i + 1}.png`);
      await slide.screenshot({ path: file });
      files.push(file);
    }
    return { files, fits };
  } finally {
    await browser.close();
  }
}
