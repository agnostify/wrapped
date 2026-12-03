// Fetch Google Fonts CSS at build time so the preview page and the PNGs use the same fonts.
// Not every family has every weight, and Google rejects the whole request if one weight is
// missing, so try the weights we want first and fall back to fewer.

const DISPLAY_WEIGHTS = ["500;700;900", "400;700;900", "400;700", ""];
const MONO_WEIGHTS = ["500", "400", ""];

async function fetchFamily(name, weightOptions) {
  for (const weights of weightOptions) {
    const family = encodeURIComponent(name).replaceAll("%20", "+") + (weights ? `:wght@${weights}` : "");
    const url = `https://fonts.googleapis.com/css2?family=${family}&display=block`;
    try {
      const response = await fetch(url, {
        // A modern browser user agent makes Google return woff2 files.
        headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" },
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return { css: await response.text() };
      if (response.status !== 400) return { error: `Google Fonts answered ${response.status}` };
    } catch (error) {
      return { error: error.message };
    }
  }
  return { error: `"${name}" isn't on Google Fonts` };
}

export async function loadFontCss(fonts) {
  const warnings = [];
  const parts = [];
  for (const [name, weights] of [
    [fonts.display, DISPLAY_WEIGHTS],
    [fonts.mono, MONO_WEIGHTS],
  ]) {
    const result = await fetchFamily(name, weights);
    if (result.css) parts.push(result.css);
    else warnings.push(`Couldn't load the font "${name}" (${result.error}). Using a system font instead.`);
  }
  return { css: parts.join("\n"), warnings };
}
