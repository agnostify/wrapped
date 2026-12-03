export const CREDIT_TEXT = "Made with Agnostify Wrapped";

const GLOW_SPOTS = [
  "width:62%;aspect-ratio:1;top:-14%;right:-18%",
  "width:56%;aspect-ratio:1;bottom:-12%;left:-15%",
  "width:48%;aspect-ratio:1;bottom:-14%;right:-12%",
];

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function channel(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pick whichever of the two text colors reads better on this background. */
export function textColorFor(background, text) {
  return contrast(background, text.dark) >= contrast(background, text.light) ? text.dark : text.light;
}

function slideHtml(slide, index, config) {
  const total = config.slides.length;
  const isLast = index === total - 1;
  const color = textColorFor(slide.background, config.text);
  const logoStyle = config.company.logoBackground ? ` style="background:${config.company.logoBackground}" class="logo boxed"` : ' class="logo"';
  const parts = [];

  slide.glow.forEach((glow, i) => {
    parts.push(`<div class="glow" style="${GLOW_SPOTS[i]};background:${glow}"></div>`);
  });
  if (slide.mark && config.company.mark) parts.push(`<img class="mark" src="${config.company.mark}" alt="">`);

  const logo = config.company.logo
    ? `<img${logoStyle} src="${config.company.logo}" alt="${escapeHtml(config.company.name)}">`
    : `<span class="wordmark">${escapeHtml(config.company.name)}</span>`;
  parts.push(`<header class="head">${logo}${slide.tag ? `<span class="tag">${escapeHtml(slide.tag)}</span>` : ""}</header>`);

  const content = [];
  if (slide.eyebrow) content.push(`<div class="eyebrow">${escapeHtml(slide.eyebrow)}</div>`);
  if (slide.title) content.push(`<h2 class="title${slide.big ? " big" : ""}">${escapeHtml(slide.title)}</h2>`);
  if (slide.tiles) {
    const tiles = slide.tiles
      .map((t) => `<div class="tile" style="background:${t.color};color:${textColorFor(t.color, config.text)}">${escapeHtml(t.label)}</div>`)
      .join("");
    content.push(`<div class="tiles">${tiles}</div>`);
  }
  if (slide.items) {
    const items = slide.items
      .map((item) => `<li><span>${escapeHtml(item.title)}${item.note ? `<small>${escapeHtml(item.note)}</small>` : ""}</span></li>`)
      .join("");
    content.push(`<ol class="items">${items}</ol>`);
  }
  if (slide.body) content.push(`<p class="body">${escapeHtml(slide.body)}</p>`);
  if (slide.pill) {
    const pillBg = color;
    const pillFg = slide.background;
    content.push(`<div class="pill" style="background:${pillBg};color:${pillFg}">${escapeHtml(slide.pill)}</div>`);
  }
  parts.push(`<main class="content"><div class="stack">${content.join("")}</div></main>`);

  const credit = isLast && config.credit ? `<div class="credit">${CREDIT_TEXT}</div>` : "";
  parts.push(
    `<footer class="foot">${credit}<div class="foot-row"><span>${escapeHtml(config.company.website ?? "")}</span><span>${index + 1} / ${total}</span></div></footer>`,
  );

  return `<section class="slide" data-index="${index + 1}" style="background:${slide.background};color:${color}">${parts.join("")}</section>`;
}

const SLIDE_CSS = `
.slide{width:var(--w);height:var(--h);box-sizing:border-box;padding:88px 88px 72px;display:flex;flex-direction:column;
  font-family:var(--display);position:relative;overflow:hidden;--fit:1}
.slide > *:not(.glow):not(.mark){position:relative}
.head{display:flex;justify-content:space-between;align-items:center;gap:24px;min-height:84px}
.logo{height:84px;max-width:520px;object-fit:contain;object-position:left center}
.logo.boxed{box-sizing:border-box;padding:12px 24px;border-radius:999px}
.wordmark{font-size:44px;font-weight:900;letter-spacing:-.02em}
.tag{font-family:var(--mono);font-size:26px;letter-spacing:.1em;text-transform:uppercase;opacity:.85;text-align:right}
.title,.body,.eyebrow,.items li,.pill,.tag,.tile{overflow-wrap:anywhere}
.content{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0;overflow:hidden}
.stack{display:flex;flex-direction:column;gap:calc(40px * var(--fit))}
.eyebrow{font-family:var(--mono);font-size:calc(30px * var(--fit));letter-spacing:.1em;text-transform:uppercase;opacity:.85}
.title{margin:0;font-weight:900;letter-spacing:-.02em;line-height:.96;font-size:calc(108px * var(--fit));text-wrap:balance}
.title.big{font-size:calc(150px * var(--fit));line-height:.92;letter-spacing:-.025em}
.body{margin:0;font-size:calc(46px * var(--fit));line-height:1.3;font-weight:500;max-width:880px;text-wrap:pretty}
.pill{align-self:flex-start;font-size:calc(40px * var(--fit));font-weight:700;padding:16px 32px;border-radius:999px}
.items{list-style:none;margin:0;padding:0;display:grid;gap:calc(32px * var(--fit));counter-reset:n}
.items li{counter-increment:n;display:grid;grid-template-columns:calc(90px * var(--fit)) 1fr;align-items:baseline;
  font-size:calc(50px * var(--fit));font-weight:700;letter-spacing:-.02em;line-height:1.1}
.items li::before{content:counter(n);font-size:calc(76px * var(--fit));font-weight:900}
.items small{display:block;font-size:calc(34px * var(--fit));font-weight:500;opacity:.8;margin-top:8px;letter-spacing:0;line-height:1.3}
.tiles{display:flex;gap:calc(24px * var(--fit));flex-wrap:wrap}
.tile{width:calc(150px * var(--fit));height:calc(150px * var(--fit));border-radius:calc(32px * var(--fit));display:grid;place-items:center;
  font-size:calc(42px * var(--fit));font-weight:900;text-align:center;padding:8px;box-sizing:border-box;line-height:1}
.foot{display:flex;flex-direction:column;gap:16px;font-family:var(--mono);font-size:26px;letter-spacing:.08em;opacity:.8}
.foot-row{display:flex;justify-content:space-between;align-items:center}
.credit{font-size:22px;letter-spacing:.06em;opacity:.85}
.glow{position:absolute;border-radius:50%;filter:blur(60px);opacity:.5;pointer-events:none}
.mark{width:24%;position:absolute;right:-3%;bottom:12%;opacity:.95;transform:rotate(-12deg);pointer-events:none}
`;

const PREVIEW_CSS = `
html,body{margin:0;height:100%;background:#0e0f12;color:#f4f5f7;font-family:system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
.deck{height:100%;display:flex;flex-direction:column;align-items:center;gap:16px;padding:16px;box-sizing:border-box}
.stage{position:relative;flex:1;width:100%;min-height:0;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.frame{position:absolute;left:50%;top:50%;width:var(--w);height:var(--h);transform-origin:center;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,.4)}
.frame .slide{display:none}.frame .slide.on{display:flex}
.bars{display:flex;gap:4px;width:min(480px,100%)}
.bars i{flex:1;height:4px;border-radius:999px;background:rgba(255,255,255,.22);transition:background-color .2s cubic-bezier(.2,.8,.2,1)}.bars i.on{background:#f4f5f7}
.nav{display:flex;gap:8px;align-items:center}
.nav button{font:inherit;font-size:17px;height:44px;padding:0 24px;border-radius:999px;border:0;cursor:pointer;transition:opacity .2s cubic-bezier(.2,.8,.2,1),transform .2s cubic-bezier(.2,.8,.2,1)}
.nav button:active{transform:scale(.98)}
.nav #prev{background:rgba(255,255,255,.1);color:#f4f5f7}
.nav #next{background:#f4f5f7;color:#0e0f12}
.nav button:disabled{opacity:.35;cursor:default}
.nav button:focus-visible{outline:2px solid #f4f5f7;outline-offset:2px}
.warn{font-size:15px;line-height:24px;color:#ffb4b4;min-height:24px;text-align:center;margin:0}
.warn:empty{display:none}
`;

const FIT_SCRIPT = `
window.fitSlides = function () {
  const results = [];
  for (const slide of document.querySelectorAll('.slide')) {
    const wasHidden = getComputedStyle(slide).display === 'none';
    if (wasHidden) slide.style.display = 'flex';
    const content = slide.querySelector('.content');
    const stack = slide.querySelector('.stack');
    let fit = 1;
    slide.style.setProperty('--fit', fit);
    const tooBig = () => stack.scrollHeight > content.clientHeight + 1 || stack.scrollWidth > content.clientWidth + 1;
    while (tooBig() && fit > 0.6) {
      fit = Math.round((fit - 0.04) * 100) / 100;
      slide.style.setProperty('--fit', fit);
    }
    const overflow = tooBig();
    slide.dataset.fit = String(fit);
    slide.dataset.overflow = String(overflow);
    if (wasHidden) slide.style.display = '';
    results.push({ index: Number(slide.dataset.index), fit, overflow });
  }
  return results;
};
`;

const PREVIEW_SCRIPT = `
(async () => {
  await document.fonts.ready;
  const results = window.fitSlides();
  const slides = [...document.querySelectorAll('.frame .slide')];
  const bars = document.querySelector('.bars');
  slides.forEach(() => bars.appendChild(document.createElement('i')));
  const frame = document.querySelector('.frame');
  const stage = document.querySelector('.stage');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const warn = document.querySelector('.warn');
  let at = 0;
  try { at = Math.min(slides.length - 1, Math.max(0, Math.floor(Number(location.hash.slice(1)) - 1) || 0)); } catch {}
  function scale() {
    const s = Math.min(stage.clientWidth / frame.offsetWidth, stage.clientHeight / frame.offsetHeight, 1);
    frame.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
    frame.style.borderRadius = Math.round(16 / s) + 'px';
  }
  function show(i) {
    at = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, j) => s.classList.toggle('on', j === at));
    [...bars.children].forEach((b, j) => b.classList.toggle('on', j <= at));
    prev.disabled = at === 0;
    next.disabled = at === slides.length - 1;
    const r = results[at];
    warn.textContent = r.overflow ? 'This slide has too much text and is cut off. Shorten it.' : '';
    history.replaceState(null, '', '#' + (at + 1));
  }
  prev.onclick = () => show(at - 1);
  next.onclick = () => show(at + 1);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  let startX = null;
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX; startX = null;
    if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
    else show(at + (e.clientX > innerWidth / 2 ? 1 : -1));
  });
  addEventListener('resize', scale);
  scale(); show(at);
})();
`;

/**
 * Build the page. mode "export" stacks every slide at full size for screenshots;
 * mode "preview" wraps them in a swipeable deck.
 */
export function renderHtml(config, fontCss, mode) {
  const title = `${escapeHtml(config.company.name)} Wrapped ${escapeHtml(config.year)}`;
  const vars = `:root{--w:${config.width}px;--h:${config.height}px;--display:"${config.fonts.display}",system-ui,-apple-system,Arial,sans-serif;--mono:"${config.fonts.mono}",ui-monospace,Menlo,monospace}`;
  const slides = config.slides.map((slide, i) => slideHtml(slide, i, config)).join("\n");
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${fontCss}\n${vars}\n${SLIDE_CSS}`;

  if (mode === "export") {
    return `${head}\nhtml,body{margin:0;background:#000}.slide{margin:0}</style></head><body>\n${slides}\n<script>${FIT_SCRIPT}</script></body></html>`;
  }
  return `${head}\n${PREVIEW_CSS}</style></head><body><div class="deck"><div class="bars"></div><div class="stage"><div class="frame">\n${slides}\n</div></div><div class="warn" role="status"></div><div class="nav"><button id="prev">Back</button><button id="next">Next</button></div></div><script>${FIT_SCRIPT}${PREVIEW_SCRIPT}</script></body></html>`;
}
