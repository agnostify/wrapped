#!/usr/bin/env node
import { copyFile, mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { loadConfig, ConfigError } from "../src/config.js";
import { loadFontCss } from "../src/fonts.js";
import { renderHtml } from "../src/render.js";
import { exportPngs } from "../src/export.js";

const here = path.dirname(fileURLToPath(import.meta.url));

const HELP = `agnostify-wrapped: make a Wrapped style year-in-review carousel for your company.

Usage:
  npm run init                 Make a starter settings file (wrapped.json) in this folder
  npm run build -- [file]      Turn the settings file into slides (default: wrapped.json)

Options for build:
  --out <folder>       Where to put the slides (default: wrapped-out next to the settings file)
  --preview-only       Only make the swipeable preview page, no PNGs (faster)

Prompt for writing your slides with any AI chatbot: prompts/write-your-wrapped.md
`;

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function init() {
  const target = path.resolve("wrapped.json");
  if (await exists(target)) {
    console.error("There's already a wrapped.json here. I left it alone.");
    process.exitCode = 1;
    return;
  }
  await copyFile(path.join(here, "../starter/wrapped.json"), target);
  console.log(`Made ${target}

Next:
  1. Open wrapped.json and replace the example text with your own.
     (Or paste prompts/write-your-wrapped.md into a chatbot to draft it for you.)
  2. Put your logo next to it and set "logo" to its file name.
  3. Run: npm run build`);
}

async function build(configPath, options) {
  const config = await loadConfig(configPath);
  const outDir = path.resolve(options.out ?? path.join(path.dirname(path.resolve(configPath)), "wrapped-out"));
  await mkdir(outDir, { recursive: true });

  const fonts = await loadFontCss(config.fonts);
  fonts.warnings.forEach((w) => console.warn(`Warning: ${w}`));

  const previewPath = path.join(outDir, "index.html");
  await writeFile(previewPath, renderHtml(config, fonts.css, "preview"));
  console.log(`Preview: ${previewPath}`);

  if (options["preview-only"]) return;

  const { files, fits } = await exportPngs(renderHtml(config, fonts.css, "export"), config, outDir);
  files.forEach((f) => console.log(`Slide:   ${f}`));

  const tight = fits.filter((f) => !f.overflow && f.fit < 1);
  const cut = fits.filter((f) => f.overflow);
  if (tight.length) console.log(`Note: shrank the text a little to fit on slide ${tight.map((f) => f.index).join(", ")}.`);
  if (cut.length) {
    console.warn(`Warning: slide ${cut.map((f) => f.index).join(", ")} still has too much text and is cut off. Shorten it and build again.`);
    process.exitCode = 2;
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: "string" },
      "preview-only": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, file] = positionals;

  if (values.help || !command) return console.log(HELP);
  if (command === "init") return init();
  if (command === "build") return build(file ?? "wrapped.json", values);

  console.error(`Unknown command "${command}".\n\n${HELP}`);
  process.exitCode = 1;
}

main().catch((error) => {
  if (error instanceof ConfigError) {
    console.error(`Settings problem: ${error.message}`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
