import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, normalizeConfig, ConfigError } from "../src/config.js";
import { renderHtml, textColorFor, escapeHtml } from "../src/render.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const minimal = () => ({
  company: { name: "Acme" },
  theme: { colors: { ink: "#111111", paper: "#ffffff" } },
  slides: [{ background: "ink", title: "Hello" }],
});

test("starter and example settings files load", async () => {
  const starter = await loadConfig(path.join(root, "starter/wrapped.json"));
  assert.equal(starter.slides.length, 8);
  const example = await loadConfig(path.join(root, "examples/agnostify/wrapped.json"));
  assert.match(example.company.logo, /^data:image\/png;base64,/);
});

test("color names resolve and bad colors explain themselves", async () => {
  const config = await normalizeConfig(minimal(), root);
  assert.equal(config.slides[0].background, "#111111");

  const bad = minimal();
  bad.slides[0].background = "purple";
  await assert.rejects(normalizeConfig(bad, root), (e) => e instanceof ConfigError && /isn't a color/.test(e.message));
});

test("text color picks the readable option", () => {
  const text = { dark: "#111111", light: "#ffffff" };
  assert.equal(textColorFor("#000000", text), "#ffffff");
  assert.equal(textColorFor("#fff8e7", text), "#111111");
});

test("slide text is escaped", async () => {
  const data = minimal();
  data.slides[0].title = '<script>alert("x")</script>';
  const html = renderHtml(await normalizeConfig(data, root), "", "export");
  assert.ok(!html.includes('<script>alert("x")'));
  assert.ok(html.includes(escapeHtml('<script>alert("x")</script>')));
});

test("font names can't break out of the stylesheet", async () => {
  const data = minimal();
  data.theme.fonts = { display: 'Inter"}</style><script>' };
  await assert.rejects(normalizeConfig(data, root), ConfigError);
});

test("too many slides, items or tiles are refused", async () => {
  const many = minimal();
  many.slides = Array.from({ length: 11 }, () => ({ title: "x" }));
  await assert.rejects(normalizeConfig(many, root), /10 images or fewer/);

  const items = minimal();
  items.slides[0].items = Array.from({ length: 6 }, () => ({ title: "x" }));
  await assert.rejects(normalizeConfig(items, root), /at most 5/);
});

test("credit shows on the last slide only, and can be turned off", async () => {
  const data = minimal();
  data.slides.push({ title: "Bye" });
  const on = renderHtml(await normalizeConfig(data, root), "", "export");
  assert.equal(on.split("Made with Agnostify Wrapped").length - 1, 1);

  data.credit = false;
  const off = renderHtml(await normalizeConfig(data, root), "", "export");
  assert.ok(!off.includes("Made with Agnostify Wrapped"));
});

test("missing logo file gives a plain message", async () => {
  const data = minimal();
  data.company.logo = "nope.png";
  await assert.rejects(normalizeConfig(data, root), /no file there/);
});

test("logo paths can't leave the settings folder", async () => {
  const data = minimal();
  data.company.logo = "../../etc/secret.png";
  await assert.rejects(normalizeConfig(data, root), /same folder/);
});

test("odd but valid values give plain errors, not crashes", async () => {
  const glow = minimal();
  glow.slides[0].glow = "pink";
  await assert.rejects(normalizeConfig(glow, root), ConfigError);

  const proto = minimal();
  proto.slides[0].background = "constructor";
  await assert.rejects(normalizeConfig(proto, root), ConfigError);

  const empty = minimal();
  empty.slides[0].background = "";
  assert.equal((await normalizeConfig(empty, root)).slides[0].background, "#111111");
});
