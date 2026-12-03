import { readFile } from "node:fs/promises";
import path from "node:path";

export const SIZES = {
  portrait: { width: 1080, height: 1350 },
  square: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
};

const IMAGE_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export class ConfigError extends Error {}

function fail(message) {
  throw new ConfigError(message);
}

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function optionalText(value, where) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") fail(`${where} should be text in quotes.`);
  return value;
}

function fontName(value, where) {
  const name = optionalText(value, where);
  if (name === undefined) return undefined;
  if (!/^[A-Za-z0-9 ]{1,60}$/.test(name)) fail(`${where} should be a Google Fonts name like "Inter", using only letters, numbers and spaces.`);
  return name;
}

function resolveColor(value, palette, where) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") fail(`${where} should be a color name from theme.colors or a hex code like "#20242b".`);
  if (HEX.test(value)) return value;
  if (Object.hasOwn(palette, value)) return palette[value];
  const names = Object.keys(palette).join(", ");
  fail(`${where} is "${value}", which isn't a color in theme.colors (${names}) or a hex code like "#20242b".`);
}

async function loadImage(file, baseDir, where) {
  if (file === undefined || file === null || file === "") return undefined;
  if (typeof file !== "string") fail(`${where} should be a file path in quotes.`);
  const fullPath = path.resolve(baseDir, file);
  const inside = path.relative(baseDir, fullPath);
  if (inside.startsWith("..") || path.isAbsolute(inside)) {
    fail(`${where} is "${file}". Put the image in the same folder as your settings file (or a folder inside it) and use its file name.`);
  }
  const type = IMAGE_TYPES[path.extname(fullPath).toLowerCase()];
  if (!type) fail(`${where} must be a .png, .jpg, .webp or .svg file. Got "${file}".`);
  let bytes;
  try {
    bytes = await readFile(fullPath);
  } catch {
    fail(`${where} points to "${file}", but there's no file there. Paths are relative to your settings file.`);
  }
  return `data:${type};base64,${bytes.toString("base64")}`;
}

function normalizeSlide(slide, index, palette, defaults) {
  const where = `Slide ${index + 1}`;
  if (!slide || typeof slide !== "object" || Array.isArray(slide)) fail(`${where} should be an object in curly braces.`);

  const items = slide.items;
  if (items !== undefined) {
    if (!Array.isArray(items) || items.length === 0) fail(`${where}: "items" should be a list like [{ "title": "..." }].`);
    if (items.length > 5) fail(`${where}: "items" can have at most 5 entries. It has ${items.length}.`);
    items.forEach((item, i) => {
      if (!item || !isText(item.title)) fail(`${where}: item ${i + 1} needs a "title".`);
    });
  }

  const tiles = slide.tiles;
  if (tiles !== undefined) {
    if (!Array.isArray(tiles) || tiles.length === 0) fail(`${where}: "tiles" should be a list like [{ "label": "ads" }].`);
    if (tiles.length > 6) fail(`${where}: "tiles" can have at most 6 entries. It has ${tiles.length}.`);
    tiles.forEach((tile, i) => {
      if (!tile || !isText(tile.label)) fail(`${where}: tile ${i + 1} needs a "label".`);
    });
  }

  if (slide.glow !== undefined && !Array.isArray(slide.glow)) fail(`${where}: "glow" should be a list of color names, like ["pink", "blue"].`);

  const normalized = {
    background: resolveColor(slide.background || defaults.background, palette, `${where} "background"`),
    tag: optionalText(slide.tag, `${where} "tag"`),
    eyebrow: optionalText(slide.eyebrow, `${where} "eyebrow"`),
    title: optionalText(slide.title, `${where} "title"`),
    body: optionalText(slide.body, `${where} "body"`),
    pill: optionalText(slide.pill, `${where} "pill"`),
    big: slide.big === true,
    mark: slide.mark === true,
    glow: (slide.glow ?? []).map((c, i) => resolveColor(c, palette, `${where} glow color ${i + 1}`)),
    items: items?.map((item) => ({ title: item.title, note: optionalText(item.note, `${where} item note`) })),
    tiles: tiles?.map((tile, i) => ({
      label: tile.label,
      color: resolveColor(tile.color ?? defaults.tileColors[i % defaults.tileColors.length], palette, `${where} tile ${i + 1} color`),
    })),
  };

  if (!normalized.title && !normalized.items) fail(`${where} needs a "title" or a list of "items".`);
  if (normalized.glow.length > 3) fail(`${where}: "glow" can have at most 3 colors.`);
  return normalized;
}

export async function loadConfig(configPath) {
  let raw;
  try {
    raw = (await readFile(configPath, "utf8")).replace(/^\uFEFF/, "");
  } catch {
    fail(`Couldn't find a settings file at "${configPath}". Run "npm run init" to make one.`);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    fail(`Your settings file isn't valid JSON: ${error.message}. Check for a missing comma or quote.`);
  }

  return normalizeConfig(data, path.dirname(path.resolve(configPath)));
}

export async function normalizeConfig(data, baseDir) {
  if (!data || typeof data !== "object") fail("Your settings file should be one object in curly braces.");

  const company = data.company ?? {};
  if (!isText(company.name)) fail('Add your company name: "company": { "name": "Acme" }.');

  const theme = data.theme ?? {};
  const palette = { ...(theme.colors ?? {}) };
  for (const [name, value] of Object.entries(palette)) {
    if (typeof value !== "string" || !HEX.test(value)) fail(`theme.colors.${name} should be a hex code like "#20242b".`);
  }

  const dark = resolveColor(theme.text?.dark ?? "#111111", palette, 'theme.text.dark');
  const light = resolveColor(theme.text?.light ?? "#ffffff", palette, 'theme.text.light');

  const paletteValues = Object.values(palette);
  const defaults = {
    background: paletteValues[0] ?? dark,
    tileColors: paletteValues.length ? paletteValues : [dark, light],
  };

  const size = data.size ?? "portrait";
  if (!SIZES[size]) fail(`"size" should be one of ${Object.keys(SIZES).join(", ")}. Got "${size}".`);

  if (!Array.isArray(data.slides) || data.slides.length === 0) fail('Add your slides: "slides": [ { "title": "..." } ].');
  if (data.slides.length > 10) fail(`Instagram and TikTok allow 10 images or fewer. You have ${data.slides.length} slides.`);

  return {
    year: data.year ?? new Date().getFullYear(),
    company: {
      name: company.name,
      website: optionalText(company.website, "company.website"),
      logo: await loadImage(company.logo, baseDir, "company.logo"),
      logoBackground: resolveColor(company.logoBackground, palette, "company.logoBackground"),
      mark: await loadImage(company.mark, baseDir, "company.mark"),
    },
    fonts: {
      display: fontName(theme.fonts?.display, "theme.fonts.display") ?? "Hanken Grotesk",
      mono: fontName(theme.fonts?.mono, "theme.fonts.mono") ?? "Geist Mono",
    },
    text: { dark, light },
    size,
    ...SIZES[size],
    credit: data.credit !== false,
    slides: data.slides.map((slide, i) => normalizeSlide(slide, i, palette, defaults)),
  };
}
