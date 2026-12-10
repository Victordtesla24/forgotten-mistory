/**
 * rev-w3-10 — independent sweep of https://forgotten-mistory.web.app on live 6d3310b7.
 * TC-IF-11..17, TC-IF-20, TC-IF-21 re-measured from scratch at 1440/834/390.
 * Read-only: navigates the live URL, measures, writes JSON + PNGs beside this file.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.dirname(new URL(import.meta.url).pathname);
const URL_LIVE = 'https://forgotten-mistory.web.app/';
const SECTIONS = ['#experience', '#skills', '#vitrine', '#listen'];
const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '834x1194', width: 834, height: 1194 },
  { name: '390x844', width: 390, height: 844 },
];

// Authoritative durations, read off app/data/portfolio/experience.ts (SPANS + NOW + TIMELINE_START).
const AXIS_YEARS = 2026 + 8 / 12 - 2010; // 16.6667
const EXPECTED = {
  ato: 0.5,
  independent: 2026 + 1 / 12 - (2025 + 5 / 12),
  anz: 2025 + 5 / 12 - (2017 + 8 / 12),
  nab: 2017 + 8 / 12 - (2016 + 10 / 12),
  microsoft: 2016 + 9 / 12 - (2015 + 9 / 12),
  telstra: 2015 + 9 / 12 - (2014 + 10 / 12),
  infocentric: 2014 + 10 / 12 - (2011 + 7 / 12),
  myob: 2011 + 7 / 12 - (2010 + 4 / 12),
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fullScroll(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 300));
  });
}

// ── instruments injected into the page ────────────────────────────────────
const PAGE_LIB = () => {
  const srgb = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lum = ([r, g, b]) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
  const parse = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (fg, bg) => {
    const a = fg.a;
    return [fg.r * a + bg[0] * (1 - a), fg.g * a + bg[1] * (1 - a), fg.b * a + bg[2] * (1 - a)];
  };
  // Effective painted background behind an element, INCLUDING its own background.
  const bgOf = (el) => {
    let stack = [];
    let n = el;
    while (n && n.nodeType === 1) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0) stack.push(c);
      n = n.parentElement;
    }
    let base = [10, 10, 10];
    const rootBg = parse(getComputedStyle(document.documentElement).backgroundColor);
    if (rootBg && rootBg.a > 0) base = [rootBg.r, rootBg.g, rootBg.b];
    for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base);
    return base;
  };
  const ratio = (a, b) => {
    const L1 = Math.max(a, b), L2 = Math.min(a, b);
    return (L1 + 0.05) / (L2 + 0.05);
  };
  const chroma = (s) => {
    const c = parse(s);
    if (!c) return null;
    return Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
  };
  window.__rev = { srgb, lum, parse, over, bgOf, ratio, chroma };
};

async function measureViewport(page, vp, results) {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.goto(URL_LIVE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 45000 }).catch(() => {});
  await sleep(800);
  await fullScroll(page);
  await sleep(1200);
  await page.addInitScript(PAGE_LIB);
  await page.evaluate(PAGE_LIB);

  const r = {};

  // TC-IF-11 — no canvas, no [data-scene] in the four tail sections (minivic-viseme excepted)
  r.if11 = await page.evaluate((sections) => {
    const out = {};
    for (const sel of sections) {
      const el = document.querySelector(sel);
      out[sel] = el
        ? {
            canvases: Array.from(el.querySelectorAll('canvas')).map((c) => ({
              w: c.width, h: c.height, cls: c.className, scene: c.closest('[data-scene]')?.dataset?.scene ?? null,
            })),
            scenes: Array.from(el.querySelectorAll('[data-scene]')).map((n) => n.dataset.scene),
            planes: el.querySelectorAll('[data-plane]').length,
          }
        : null;
    }
    out.__pageCanvases = Array.from(document.querySelectorAll('canvas')).map(
      (c) => c.closest('[data-scene]')?.dataset?.scene ?? c.className ?? 'unscoped',
    );
    out.__pageScenes = Array.from(document.querySelectorAll('[data-scene]')).map((n) => n.dataset.scene);
    return out;
  }, SECTIONS);

  // TC-IF-12 — eight role rows drawn to scale, three figures, five open brackets
  await page.locator('#experience').scrollIntoViewIfNeeded().catch(() => {});
  await sleep(1600);
  r.if12 = await page.evaluate((expected) => {
    const rows = Array.from(document.querySelectorAll('#experience [class*="trackRow"]'));
    const bars = rows.map((row) => {
      const bar = row.querySelector('[class*="trackBar"]');
      const line = row.querySelector('[class*="trackLine"]');
      const years = row.querySelector('[class*="trackYears"]');
      const label = (row.innerText || '').split('\n')[0] || '';
      return {
        label: label.slice(0, 60),
        years: (years?.textContent || '').trim(),
        width: bar ? bar.offsetWidth : null,
        track: line ? line.offsetWidth : null,
        rectW: bar ? Math.round(bar.getBoundingClientRect().width) : null,
      };
    });
    const axisTicks = Array.from(document.querySelectorAll('#experience [class*="axisTick"]')).map((t) =>
      (t.textContent || '').trim(),
    );
    const title = (document.querySelector('#experience-title')?.innerText || '').trim();
    const derivation = (document.querySelector('#experience')?.innerText || '').includes('May 2010');
    const lede = /Every bar below is drawn to its real duration/.test(
      document.querySelector('#experience')?.innerText || '',
    );
    const states = {};
    for (const n of document.querySelectorAll('#experience [data-state]')) {
      states[n.dataset.state] = (states[n.dataset.state] || 0) + 1;
    }
    // gold: any element inside #experience whose colour/border/background is gold-family
    const goldish = [];
    for (const n of document.querySelectorAll('#experience *')) {
      const cs = getComputedStyle(n);
      for (const prop of ['color', 'borderTopColor', 'borderLeftColor', 'backgroundColor', 'fill', 'stroke']) {
        const c = window.__rev.parse(cs[prop]);
        if (!c || c.a === 0) continue;
        const ch = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
        if (ch > 6 && c.r >= c.g && c.g > c.b) {
          goldish.push({
            tag: n.tagName,
            cls: String(n.className).slice(0, 60),
            state: n.closest('[data-state]')?.dataset?.state ?? null,
            prop,
            value: cs[prop],
            chroma: ch,
          });
          break;
        }
      }
    }
    return { rows: rows.length, bars, axisTicks, title, derivationPrinted: derivation, ledePrinted: lede, states, goldNodes: goldish.length, goldSample: goldish.slice(0, 12), expected };
  }, EXPECTED);

  // score the bars against the data-file durations
  if (r.if12.bars) {
    const keys = ['ato', 'independent', 'anz', 'nab', 'microsoft', 'telstra', 'infocentric', 'myob'];
    r.if12.scale = r.if12.bars.map((b, i) => {
      const yrs = EXPECTED[keys[i]];
      const expectedFrac = yrs / AXIS_YEARS;
      const actualFrac = b.track > 0 ? b.width / b.track : 0;
      return {
        role: keys[i],
        printed: b.years,
        months: Math.round(yrs * 12),
        expectedPct: +(expectedFrac * 100).toFixed(2),
        actualPct: +(actualFrac * 100).toFixed(2),
        driftPP: +((actualFrac - expectedFrac) * 100).toFixed(2),
        relErrPct: expectedFrac > 0 ? +(((actualFrac - expectedFrac) / expectedFrac) * 100).toFixed(2) : null,
      };
    });
    r.if12.maxDriftPP = Math.max(...r.if12.scale.map((s) => Math.abs(s.driftPP)));
    r.if12.maxRelErrPct = Math.max(...r.if12.scale.map((s) => Math.abs(s.relErrPct ?? 0)));
  }

  // TC-IF-13 — calibration card
  await page.locator('#skills').scrollIntoViewIfNeeded().catch(() => {});
  await sleep(700);
  r.if13 = await page.evaluate(() => {
    const s = document.querySelector('#skills');
    if (!s) return null;
    const text = s.innerText || '';
    const bars = Array.from(s.querySelectorAll('*')).filter((n) => {
      const cn = String(n.className);
      return /bar|meter|progress|proficien/i.test(cn);
    }).map((n) => String(n.className).slice(0, 60));
    return {
      textLen: text.trim().length,
      hasTested: /tested/i.test(text),
      hasUntested: /not tested|untested|was not/i.test(text),
      headingVisible: !!s.querySelector('h2') && s.querySelector('h2').getBoundingClientRect().height > 0,
      heading: (s.querySelector('h2')?.innerText || '').trim(),
      canvases: s.querySelectorAll('canvas').length,
      scenes: Array.from(s.querySelectorAll('[data-scene]')).map((n) => n.dataset.scene),
      barLikeNodes: bars,
      role: (progressBars => progressBars)(s.querySelectorAll('[role="progressbar"],meter,progress').length),
    };
  });

  // TC-IF-14 — six cards, limits + source, keyboard-reachable rail
  await page.locator('#vitrine').scrollIntoViewIfNeeded().catch(() => {});
  await sleep(700);
  r.if14 = await page.evaluate(() => {
    const v = document.querySelector('#vitrine');
    if (!v) return null;
    const cards = Array.from(v.querySelectorAll('article, li[class*="card"], [class*="Card"]')).filter(
      (n) => (n.innerText || '').trim().length > 40 && n.getBoundingClientRect().width > 100,
    );
    const uniq = cards.filter((c) => !cards.some((o) => o !== c && o.contains(c)));
    const detail = uniq.map((c) => {
      const t = (c.innerText || '');
      return {
        title: t.split('\n')[0].slice(0, 48),
        hasLimit: /limit|not |no |only |does not|isn't|cannot|untested|bounded/i.test(t),
        links: Array.from(c.querySelectorAll('a[href]')).map((a) => a.getAttribute('href')),
        focusables: c.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])').length,
      };
    });
    return {
      cardCount: uniq.length,
      cards: detail,
      canvases: v.querySelectorAll('canvas').length,
      scenes: Array.from(v.querySelectorAll('[data-scene]')).map((n) => n.dataset.scene),
      svgDrawings: v.querySelectorAll('svg[role="img"]').length,
      images: v.querySelectorAll('img').length,
      railFocusables: v.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])').length,
    };
  });

  // TC-IF-15 — four routes + synthetic-introduction label
  await page.locator('#listen').scrollIntoViewIfNeeded().catch(() => {});
  await sleep(700);
  r.if15 = await page.evaluate(() => {
    const l = document.querySelector('#listen');
    if (!l) return null;
    const text = l.innerText || '';
    const links = Array.from(l.querySelectorAll('a[href]')).map((a) => ({
      href: a.getAttribute('href'),
      text: (a.innerText || '').trim().slice(0, 40),
    }));
    const routeKinds = new Set(
      links.map((x) =>
        x.href.startsWith('mailto:') ? 'mailto' :
        /linkedin/.test(x.href) ? 'linkedin' :
        /github/.test(x.href) ? 'github' :
        /youtube|youtu\.be/.test(x.href) ? 'youtube' :
        /tel:/.test(x.href) ? 'tel' :
        /calendly|cal\.com|book/.test(x.href) ? 'booking' : 'other',
      ),
    );
    return {
      text: text.slice(0, 600),
      links,
      routeKinds: Array.from(routeKinds),
      syntheticLabel: /synthetic|synthesi|generated voice|not a recording/i.test(text),
      canvases: l.querySelectorAll('canvas').length,
      scenes: Array.from(l.querySelectorAll('[data-scene]')).map((n) => n.dataset.scene),
      audio: l.querySelectorAll('audio,video').length,
    };
  });

  // TC-IF-16 — ground luminance at nine points per section (computed + rendered pixel)
  r.if16 = {};
  for (const sel of SECTIONS) {
    const box = await page.evaluate((s) => {
      const el = document.querySelector(s);
      if (!el) return null;
      el.scrollIntoView({ block: 'start' });
      return true;
    }, sel);
    if (!box) continue;
    await sleep(500);
    const pts = await page.evaluate((s) => {
      const el = document.querySelector(s);
      const rect = el.getBoundingClientRect();
      const xs = [0.1, 0.5, 0.9], ys = [0.15, 0.5, 0.85];
      const out = [];
      for (const fy of ys) for (const fx of xs) {
        const x = Math.round(Math.max(2, Math.min(window.innerWidth - 2, rect.left + rect.width * fx)));
        const y = Math.round(Math.max(2, Math.min(window.innerHeight - 2, rect.top + rect.height * fy)));
        const hit = document.elementFromPoint(x, y);
        const bg = hit ? window.__rev.bgOf(hit) : [0, 0, 0];
        out.push({ x, y, tag: hit?.tagName ?? null, cls: String(hit?.className ?? '').slice(0, 40), bg, luma: +window.__rev.lum(bg).toFixed(5) });
      }
      return out;
    }, sel);
    r.if16[sel] = { points: pts, maxLuma: Math.max(...pts.map((p) => p.luma)) };
  }

  // TC-IF-17 — contrast of every text node in the four sections
  r.if17 = await page.evaluate((sections) => {
    const fails = [];
    let counted = 0;
    let min = Infinity;
    let minNode = null;
    for (const sel of sections) {
      const root = document.querySelector(sel);
      if (!root) continue;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      let n;
      while ((n = walker.nextNode())) {
        const t = (n.textContent || '').trim();
        if (!t) continue;
        const el = n.parentElement;
        if (!el || seen.has(el)) continue;
        seen.add(el);
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) continue;
        const fg = window.__rev.parse(cs.color);
        if (!fg || fg.a === 0) continue;
        const bg = window.__rev.bgOf(el);
        const fgc = window.__rev.over(fg, bg);
        const ratio = window.__rev.ratio(window.__rev.lum(fgc), window.__rev.lum(bg));
        counted++;
        if (ratio < min) { min = ratio; minNode = { sel, tag: el.tagName, cls: String(el.className).slice(0, 50), color: cs.color, bg, text: t.slice(0, 40), ratio: +ratio.toFixed(2) }; }
        if (ratio < 4.5) fails.push({ sel, tag: el.tagName, cls: String(el.className).slice(0, 50), color: cs.color, bg, text: t.slice(0, 60), ratio: +ratio.toFixed(2), fontPx: cs.fontSize, weight: cs.fontWeight });
      }
    }
    return { counted, min: +min.toFixed(2), minNode, failures: fails };
  }, SECTIONS);

  // TC-IF-20 — chroma outside gold
  r.if20 = await page.evaluate((sections) => {
    const chromatic = [];
    const gold = [];
    let scanned = 0;
    const goldFill = [];
    for (const sel of sections) {
      const root = document.querySelector(sel);
      if (!root) continue;
      for (const el of root.querySelectorAll('*')) {
        scanned++;
        const cs = getComputedStyle(el);
        for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'outlineColor', 'fill', 'stroke', 'textDecorationColor']) {
          const v = cs[prop];
          const c = window.__rev.parse(v);
          if (!c || c.a === 0) continue;
          const ch = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
          if (ch <= 6) continue;
          const isGold = c.r >= c.g && c.g > c.b;
          const row = { sel, tag: el.tagName, cls: String(el.className).slice(0, 46), prop, value: v, chroma: ch, state: el.closest('[data-state]')?.dataset?.state ?? null };
          if (isGold) {
            gold.push(row);
            if (prop === 'backgroundColor') goldFill.push(row);
          } else chromatic.push(row);
        }
        const bi = cs.backgroundImage;
        if (bi && bi !== 'none') {
          const cols = bi.match(/rgba?\([^)]+\)/g) || [];
          for (const cstr of cols) {
            const c = window.__rev.parse(cstr);
            if (!c || c.a === 0) continue;
            const ch = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
            if (ch > 6 && !(c.r >= c.g && c.g > c.b)) chromatic.push({ sel, tag: el.tagName, cls: String(el.className).slice(0, 46), prop: 'backgroundImage', value: cstr, chroma: ch });
          }
        }
      }
    }
    return { scanned, chromaticCount: chromatic.length, chromatic: chromatic.slice(0, 20), goldCount: gold.length, goldAsFill: goldFill.length, goldSample: gold.slice(0, 8) };
  }, SECTIONS);

  // keyboard: Tab reaches every vitrine card link and every listen route
  r.keyboard = await page.evaluate(() => {
    const focusables = Array.from(
      document.querySelectorAll('#vitrine a[href], #vitrine button, #listen a[href], #listen button'),
    );
    return focusables.map((el) => {
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        where: el.closest('#vitrine') ? 'vitrine' : 'listen',
        text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 36),
        href: el.getAttribute('href'),
        tabIndex: el.tabIndex,
        visible: cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0 && rect.width > 0,
        w: Math.round(rect.width), h: Math.round(rect.height),
      };
    });
  });
  // real Tab walk
  await page.evaluate(() => { document.body.scrollTop = 0; window.scrollTo(0, 0); });
  const tabOrder = [];
  await page.keyboard.press('Tab');
  for (let i = 0; i < 120; i++) {
    const cur = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const sec = el.closest('section')?.id ?? el.closest('#vitrine,#listen')?.id ?? null;
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        tag: el.tagName, sec, text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30),
        href: el.getAttribute?.('href') ?? null,
        visible: cs.visibility !== 'hidden' && Number(cs.opacity) > 0 && rect.width > 0 && rect.height > 0,
      };
    });
    if (cur) tabOrder.push(cur);
    await page.keyboard.press('Tab');
  }
  r.tabOrder = {
    total: tabOrder.length,
    vitrine: tabOrder.filter((t) => t.sec === 'vitrine'),
    listen: tabOrder.filter((t) => t.sec === 'listen'),
  };

  // TC-IF-21 — MiniVic launcher
  r.if21 = await page.evaluate(() => {
    const btn = document.querySelector('[data-minivic-toggle], button[class*="minivic"], .minivic-launcher button, #minivic-toggle');
    if (!btn) return { found: false };
    const rect = btn.getBoundingClientRect();
    let eff = 1, n = btn, chain = [];
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      eff *= Number(cs.opacity);
      chain.push({ tag: n.tagName, cls: String(n.className).slice(0, 40), opacity: cs.opacity, pe: cs.pointerEvents, vis: cs.visibility });
      n = n.parentElement;
    }
    const hit = document.elementFromPoint(Math.round(rect.left + rect.width / 2), Math.round(rect.top + rect.height / 2));
    return {
      found: true,
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) },
      effectiveOpacity: +eff.toFixed(3),
      chain: chain.slice(0, 5),
      hitIsToggle: !!(hit && (hit === btn || btn.contains(hit))),
      text: (btn.innerText || '').trim(),
    };
  });

  // screenshots, per section
  for (const sel of SECTIONS) {
    try {
      const el = await page.$(sel);
      if (el) {
        await el.scrollIntoViewIfNeeded();
        await sleep(400);
        await el.screenshot({ path: path.join(OUT, `${sel.slice(1)}-${vp.name}.png`) });
      }
    } catch (e) { /* section screenshot best-effort */ }
  }

  results[vp.name] = r;
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  });
  const results = { url: URL_LIVE, measuredAt: new Date().toISOString(), reviewer: 'rev-w3-10', viewports: {} };
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push({ type: 'pageerror', msg: String(e).slice(0, 200) }));
  page.on('console', (m) => { if (m.type() === 'error') errors.push({ type: 'console', msg: m.text().slice(0, 200) }); });

  for (const vp of VIEWPORTS) {
    const before = errors.length;
    await measureViewport(page, vp, results.viewports);
    results.viewports[vp.name].pageErrors = errors.slice(before);
  }
  results.allErrors = errors;
  await ctx.close();
  await browser.close();
  fs.writeFileSync(path.join(OUT, '01-sweep.json'), JSON.stringify(results, null, 2));
  console.log('WROTE 01-sweep.json; errors=', errors.length);
})();
