#!/usr/bin/env node
/**
 * baili-taste — Static Token, WCAG Contrast, Dark-Mode Safety & Browser Audit Gate
 * Zero external dependencies (Node 18+).
 *
 * Examples:
 *   node audit-taste.mjs --css tokens.css
 *   node audit-taste.mjs --css tokens.css --html index.html --shots ./shots
 *   node audit-taste.mjs --url http://127.0.0.1:4321/ --viewports 1440x900,390x844,320x640
 *   node audit-taste.mjs --css slop.css --json
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

/* ---------- 1. Color Math & Helpers ---------- */

function normalizeHex(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let h = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return `#${h.toUpperCase()}`;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function relLuminance(hex) {
  const lin = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function mixHex(c1, c2, ratioC1) {
  const [r1, g1, b1] = hexToRgb(c1);
  const [r2, g2, b2] = hexToRgb(c2);
  const t = Math.max(0, Math.min(1, ratioC1));
  return rgbToHex([
    r1 * t + r2 * (1 - t),
    g1 * t + g2 * (1 - t),
    b1 * t + b2 * (1 - t),
  ]);
}

function resolveColorValue(expr, vars) {
  if (!expr) return null;
  const trimmed = expr.trim();
  const hex = normalizeHex(trimmed);
  if (hex) return hex;

  const varMatch = /^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)$/.exec(trimmed);
  if (varMatch) {
    return resolveColorValue(vars[varMatch[1]] || varMatch[2], vars);
  }

  const mixMatch = /^color-mix\(\s*in\s+srgb\s*,\s*([^,]+)\s+(\d+(?:\.\d+)?)%\s*,\s*([^)]+)\s*\)$/i.exec(trimmed);
  if (mixMatch) {
    const c1 = resolveColorValue(mixMatch[1], vars);
    const pct = Number(mixMatch[2]) / 100;
    const c2 = resolveColorValue(mixMatch[3], vars);
    if (c1 && c2) return mixHex(c1, c2, pct);
  }

  return null;
}

/* ---------- 2. Static CSS & Token Auditor ---------- */

const FORBIDDEN_AI_BLUES = ['#2563EB', '#3B82F6', '#6366F1', '#4F46E5'];
const FORBIDDEN_COLD_DARK = ['#0F172A'];
const SEMANTIC_PURE_BW_TOKENS = new Set(['bg', 'surface', 'ink', 'flip-bg', 'flip-ink']);
const OVERUSED_FONTS = new Set(['inter', 'roboto', 'arial']);

function stripCommentsKeepLines(css) {
  const lines = css.split(/\r?\n/);
  let inBlock = false;
  return lines.map((line) => {
    const ignored = /\/\*\s*taste-ignore\s*\*\//i.test(line);
    let out = '';
    let i = 0;
    while (i < line.length) {
      if (!inBlock && line[i] === '/' && line[i + 1] === '*') {
        inBlock = true;
        i += 2;
      } else if (inBlock && line[i] === '*' && line[i + 1] === '/') {
        inBlock = false;
        i += 2;
      } else {
        if (!inBlock) out += line[i];
        i += 1;
      }
    }
    return { text: out, raw: line, ignored };
  });
}

function parseTokenBlocks(cleanCss) {
  const blocks = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(cleanCss)) !== null) {
    const selector = m[1].trim().replace(/\s+/g, ' ');
    if (
      !/(^|,)\s*(:root|\[data-world(?:=[^\]]+)?\]|\[data-theme(?:=[^\]]+)?\])(\s|,|$)/.test(
        selector,
      )
    ) {
      continue;
    }
    const body = m[2];
    const vars = {};
    const rawVars = {};
    const declRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
    let dm;
    while ((dm = declRe.exec(body)) !== null) {
      const name = dm[1];
      const val = dm[2].trim();
      rawVars[name] = val;
      const hx = normalizeHex(val);
      if (hx) vars[name] = hx;
    }
    blocks.push({ selector, body, vars, rawVars });
  }
  return blocks;
}

function parseFirstFont(val) {
  if (!val) return null;
  const first = val.split(',')[0].trim().replace(/^["']|["']$/g, '');
  return first.toLowerCase();
}

function auditCssFile(filePath, { allowBrandBlue, findings }) {
  const abs = path.resolve(filePath);
  const content = fs.readFileSync(abs, 'utf8');
  const lines = stripCommentsKeepLines(content);
  const cleanCss = lines.map((l) => l.text).join('\n');
  const label = path.basename(abs);

  const push = (severity, rule, message, line = null) => {
    findings.push({ severity, rule, file: abs, line, message });
  };

  // Line-by-line slop hex & pattern scan
  lines.forEach(({ text, ignored }, idx) => {
    if (ignored || !text.trim()) return;
    const lineNo = idx + 1;
    const upper = text.toUpperCase();

    for (const hex of FORBIDDEN_AI_BLUES) {
      const shortHex = hex[1] === hex[2] && hex[3] === hex[4] && hex[5] === hex[6]
        ? `#${hex[1]}${hex[3]}${hex[5]}`
        : null;
      const hit =
        new RegExp(`${hex}(?![0-9A-F])`, 'i').test(upper) ||
        (shortHex && new RegExp(`${shortHex}(?![0-9A-F])`, 'i').test(upper));
      if (hit) {
        push(
          allowBrandBlue ? 'warning' : 'error',
          'no-ai-blue',
          `[${label}:${lineNo}] Forbidden AI-slop blue/indigo ${hex} detected (pass --allow-brand-blue or add /* taste-ignore */ if intentional).`,
          lineNo,
        );
      }
    }

    for (const hex of FORBIDDEN_COLD_DARK) {
      if (new RegExp(`${hex}(?![0-9A-F])`, 'i').test(upper)) {
        push(
          'error',
          'no-cold-slate',
          `[${label}:${lineNo}] Cold AI slate background ${hex} detected; use warm plum/espresso darkroom ground instead.`,
          lineNo,
        );
      }
    }

    if (/border-left\s*:\s*[3-6](?:\.\d+)?px\s+solid\b/i.test(text)) {
      push(
        'warning',
        'no-left-accent-bar',
        `[${label}:${lineNo}] Thick left-border accent card pattern detected ("border-left: 3-6px solid").`,
        lineNo,
      );
    }

    const fontProp = /^\s*(--font-display|font-family)\s*:\s*([^;]+);/i.exec(text);
    if (fontProp) {
      const first = parseFirstFont(fontProp[2]);
      if (first && OVERUSED_FONTS.has(first)) {
        push(
          'warning',
          'overused-font',
          `[${label}:${lineNo}] Generic primary font "${first}" detected in ${fontProp[1]}; pair a distinctive display/editorial font.`,
          lineNo,
        );
      }
    }
  });

  // Token blocks: pure B/W, WCAG contrast, dark-mode optical safety
  const blocks = parseTokenBlocks(cleanCss);
  let hasDarkWorld = false;
  let globalDerivedVars = {};
  const namedBlocks = [];

  for (const b of blocks) {
    if (b.selector === ':root, [data-world]' || b.selector === '[data-world]') {
      globalDerivedVars = { ...globalDerivedVars, ...b.rawVars };
    }
    if (Object.keys(b.vars).length > 0) {
      namedBlocks.push(b);
    }
    const isDarkBlock =
      /dark/i.test(b.rawVars['--color-scheme'] || '') ||
      (b.vars['--bg'] && relLuminance(b.vars['--bg']) < 0.2);
    if (isDarkBlock) hasDarkWorld = true;

    // Dark-mode shadow / backdrop milky-white glow check
    if (isDarkBlock) {
      for (const [k, v] of Object.entries(b.rawVars)) {
        if ((k.startsWith('--shadow') || k === '--backdrop') && /var\(\s*--ink\s*\)/i.test(v)) {
          push(
            'error',
            'dark-ink-shadow-or-backdrop',
            `[${label}] In dark block "${b.selector}", ${k} uses light var(--ink) (${v}) — this creates milky-white fog/glow. Anchor dark shadows & backdrop to deep obsidian rgba().`,
          );
        }
      }
    }

    // Pure #000000 / #FFFFFF in semantic tokens
    for (const key of SEMANTIC_PURE_BW_TOKENS) {
      const fullKey = `--${key}`;
      const val = b.vars[fullKey];
      if (val === '#000000' || val === '#FFFFFF') {
        push(
          'error',
          'no-pure-bw-token',
          `[${label}] Semantic token ${fullKey}: ${val} in "${b.selector}" is stark pure B/W; use warm paper or tinted ink.`,
        );
      }
    }
  }

  // Contrast checks on each named world/root block
  let contrastChecks = 0;
  let contrastPassed = 0;
  for (const b of namedBlocks) {
    const mergedRaw = { ...globalDerivedVars, ...b.rawVars };
    const v = b.vars;
    const isDark =
      /dark/i.test(b.rawVars['--color-scheme'] || '') ||
      (v['--bg'] && relLuminance(v['--bg']) < 0.2);

    const resolve = (name) => v[name] || resolveColorValue(mergedRaw[name], mergedRaw);

    const pairs = [
      ['ink / bg', resolve('--ink'), resolve('--bg'), 7.0],
      ['ink / surface', resolve('--ink'), resolve('--surface'), 7.0],
      ['ink / raised', resolve('--ink'), resolve('--raised'), 7.0],
      ['muted / bg', resolve('--muted'), resolve('--bg'), 4.5],
      ['muted / raised', resolve('--muted'), resolve('--raised'), 4.5],
      ['accent / bg', resolve('--accent'), resolve('--bg'), 4.5],
      ['accent-ink / accent', resolve('--accent-ink'), resolve('--accent'), 4.5],
      ['secondary / bg', resolve('--secondary'), resolve('--bg'), 4.5],
      ['warn / bg', resolve('--warn'), resolve('--bg'), 4.5],
      ['danger / bg', resolve('--danger'), resolve('--bg'), 4.5],
      ['flip-ink / flip-bg', resolve('--flip-ink'), resolve('--flip-bg'), 7.0],
      ['flip-muted / flip-bg', resolve('--flip-muted'), resolve('--flip-bg'), 4.5],
      ['flip-accent / flip-bg', resolve('--flip-accent'), resolve('--flip-bg'), 4.5],
      ['flip-accent-ink / flip-accent', resolve('--flip-accent-ink'), resolve('--flip-accent'), 4.5],
      // Derived soft surfaces
      ['accent / accent-soft', resolve('--accent'), resolve('--accent-soft') || (v['--accent'] && v['--surface'] ? mixHex(v['--accent'], v['--surface'], isDark ? 0.13 : 0.1) : null), 4.5],
      ['secondary / secondary-soft', resolve('--secondary'), resolve('--secondary-soft') || (v['--secondary'] && v['--surface'] ? mixHex(v['--secondary'], v['--surface'], isDark ? 0.14 : 0.11) : null), 4.5],
      ['warn / warn-soft', resolve('--warn'), resolve('--warn-soft') || (v['--warn'] && v['--surface'] ? mixHex(v['--warn'], v['--surface'], isDark ? 0.14 : 0.11) : null), 4.5],
      ['danger / danger-soft', resolve('--danger'), resolve('--danger-soft') || (v['--danger'] && v['--surface'] ? mixHex(v['--danger'], v['--surface'], isDark ? 0.14 : 0.11) : null), 4.5],
    ];

    for (const [pairLabel, fg, bg, min] of pairs) {
      if (!fg || !bg) continue;
      contrastChecks += 1;
      const r = contrastRatio(fg, bg);
      if (r < min) {
        push(
          'error',
          'wcag-contrast',
          `[${label}] "${b.selector}" ${pairLabel} (${fg} on ${bg}) = ${r.toFixed(2)}:1 < ${min}:1.`,
        );
      } else {
        contrastPassed += 1;
      }
    }
  }

  // Flag modal backdrops using var(--ink) when dark theme exists in same file
  if (hasDarkWorld) {
    const backdropRe = /(\.[a-zA-Z0-9_-]*backdrop[a-zA-Z0-9_-]*)\s*\{([^{}]*)\}/g;
    let bm;
    while ((bm = backdropRe.exec(cleanCss)) !== null) {
      if (/var\(\s*--ink\s*\)/i.test(bm[2])) {
        push(
          'warning',
          'modal-backdrop-ink',
          `[${label}] Selector "${bm[1]}" uses var(--ink) directly with a dark theme present; prefer var(--backdrop) anchored to obsidian in dark mode.`,
        );
      }
    }
  }

  return { file: abs, tokenBlocks: namedBlocks.length, contrastChecks, contrastPassed };
}

function discoverTokenCssFromHtml(htmlPath, rootDir) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const htmlDir = path.dirname(htmlPath);
  const linkRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
  const altRe = /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']stylesheet["'][^>]*>/gi;
  const hrefs = new Set();
  for (const re of [linkRe, altRe]) {
    let m;
    while ((m = re.exec(html)) !== null) {
      const href = m[1].trim();
      if (/^(https?:)?\/\//i.test(href) || href.startsWith('data:')) continue;
      hrefs.add(href.split(/[?#]/)[0]);
    }
  }
  const found = [];
  for (const href of hrefs) {
    const candidate = href.startsWith('/')
      ? path.resolve(rootDir, '.' + href)
      : path.resolve(htmlDir, href);
    if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) continue;
    const css = fs.readFileSync(candidate, 'utf8');
    if (/(^|[\s,}])(:root|\[data-world|\[data-theme)/m.test(css)) {
      found.push(candidate);
    }
  }
  return found;
}

/* ---------- 3. Hardened Ephemeral Loopback HTTP Server ---------- */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function createStaticServer(rootDir) {
  const absRoot = path.resolve(rootDir);
  const rootPrefix = absRoot.endsWith(path.sep) ? absRoot : absRoot + path.sep;
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }
    let relPath;
    try {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      relPath = decodeURIComponent(reqUrl.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }
    if (relPath.includes('\0')) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }
    if (relPath === '/') relPath = '/index.html';
    const target = path.resolve(absRoot, '.' + relPath);
    if (target !== absRoot && !target.startsWith(rootPrefix)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    fs.stat(target, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(target).pipe(res);
    });
  });
}

/* ---------- 4. Headless Chrome/Edge CDP Driver ---------- */

function findBrowser() {
  const env = [process.env.CHROME_PATH, process.env.CHROME].find((p) => p && fs.existsSync(p));
  if (env) return env;
  const pf = process.env.PROGRAMFILES || 'C:\\Program Files';
  const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
  const local = process.env.LOCALAPPDATA || '';
  const candidates = [
    path.join(pf, 'Google/Chrome/Application/chrome.exe'),
    path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'),
    path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

async function launchBrowser() {
  const exe = findBrowser();
  if (!exe) throw new Error('No Chrome/Edge/Chromium binary found. Set CHROME_PATH and re-run.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'baili-taste-cdp-'));
  const child = spawn(
    exe,
    [
      '--headless=new',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--window-size=1440,900',
      `--user-data-dir=${profile}`,
      '--remote-debugging-pipe',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  );

  const toChrome = child.stdio[3];
  const fromChrome = child.stdio[4];
  const pending = new Map();
  const listeners = new Set();
  let seq = 0;
  let buf = '';

  fromChrome.setEncoding('utf8');
  fromChrome.on('data', (chunk) => {
    const parts = (buf + chunk).split('\0');
    buf = parts.pop();
    for (const raw of parts) {
      if (!raw) continue;
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        continue;
      }
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        clearTimeout(p.t);
        p.resolve(msg);
      } else if (msg.method) {
        for (const fn of listeners) fn(msg);
      }
    }
  });

  const call = (method, params = {}, sessionId, timeoutMs = 25000) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      const t = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, timeoutMs);
      pending.set(id, {
        resolve: (m) => {
          if (m.error) reject(new Error(`${method}: ${m.error.message}`));
          else resolve(m.result);
        },
        t,
      });
      const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
      toChrome.write(JSON.stringify(payload) + '\0');
    });

  await call('Browser.getVersion');
  const { targetId } = await call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
  const tabCall = (method, params = {}) => call(method, params, sessionId);

  const evaluate = async (fn, arg) => {
    const expr = `(${fn.toString()})(${arg === undefined ? '' : JSON.stringify(arg)})`;
    const res = await tabCall('Runtime.evaluate', {
      expression: expr,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Page eval error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  };

  const close = async () => {
    try {
      await call('Browser.close', {}, undefined, 3000);
    } catch {
      // ignore
    }
    try {
      child.kill();
    } catch {
      // ignore
    }
    setTimeout(() => {
      try {
        fs.rmSync(profile, { recursive: true, force: true });
      } catch {
        // ignore
      }
    }, 300);
  };

  return { tabCall, evaluate, onEvent: (fn) => listeners.add(fn), close };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function isLoopbackUrl(rawUrl) {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    return false;
  }
  return (
    (u.protocol === 'http:' || u.protocol === 'https:') &&
    (u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '::1')
  );
}

async function runBrowserAudit({ htmlPath, rootDir, url, viewports, shotsDir, findings }) {
  let server = null;
  let targetUrl = url;
  let origin;
  let shotBase = 'page';

  if (htmlPath) {
    const absHtml = path.resolve(htmlPath);
    const absRoot = path.resolve(rootDir || path.dirname(absHtml));
    const rootPrefix = absRoot.endsWith(path.sep) ? absRoot : absRoot + path.sep;
    if (absHtml !== absRoot && !absHtml.startsWith(rootPrefix)) {
      throw new Error(`--html "${absHtml}" must reside inside --root "${absRoot}"`);
    }
    const rel = path.relative(absRoot, absHtml).split(path.sep).map(encodeURIComponent).join('/');
    shotBase = path.basename(absHtml, path.extname(absHtml));
    server = createStaticServer(absRoot);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    origin = `http://127.0.0.1:${port}`;
    targetUrl = `${origin}/${rel}`;
  } else if (url) {
    if (!isLoopbackUrl(url)) {
      throw new Error(`--url only permits loopback hosts (127.0.0.1 / localhost): ${url}`);
    }
    origin = new URL(url).origin;
    shotBase = 'live';
  }

  const browser = await launchBrowser();
  const pageErrors = [];
  const failedRequests = [];
  const requestUrls = new Map();
  const viewportReports = [];

  browser.onEvent((msg) => {
    if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(msg.params?.exceptionDetails?.text || 'Uncaught exception');
    }
    if (msg.method === 'Network.requestWillBeSent') {
      requestUrls.set(msg.params.requestId, msg.params.request.url);
    }
    if (msg.method === 'Network.responseReceived') {
      const rUrl = msg.params?.response?.url || '';
      const status = msg.params?.response?.status || 0;
      if (rUrl.startsWith(origin) && status >= 400) {
        failedRequests.push(`HTTP ${status}: ${rUrl}`);
      }
    }
    if (msg.method === 'Network.loadingFailed') {
      const rUrl = requestUrls.get(msg.params?.requestId) || '';
      const isExtFont = rUrl.includes('fonts.googleapis.com') || rUrl.includes('fonts.gstatic.com');
      if (rUrl.startsWith(origin) || !isExtFont) {
        failedRequests.push(`${msg.params?.type} (${rUrl}): ${msg.params?.errorText || 'failed'}`);
      }
    }
  });

  try {
    await browser.tabCall('Page.enable');
    await browser.tabCall('Runtime.enable');
    await browser.tabCall('Network.enable');

    for (let i = 0; i < viewports.length; i += 1) {
      const { width, height } = viewports[i];
      await browser.tabCall('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: width <= 480 ? 2 : 1,
        mobile: width <= 480,
      });

      if (i === 0) {
        await browser.tabCall('Page.navigate', { url: targetUrl });
        await wait(900);
      } else {
        await wait(300);
      }

      const info = await browser.evaluate(async () => {
        await document.fonts.ready;
        const imgs = [...document.querySelectorAll('img')];
        const broken = imgs
          .filter((img) => {
            const st = getComputedStyle(img);
            return st.display !== 'none' && (!img.complete || img.naturalWidth === 0);
          })
          .map((img) => img.getAttribute('src'));
        const loadedFonts = [...document.fonts]
          .filter((f) => f.status === 'loaded')
          .map((f) => f.family);
        return {
          overflowX: document.documentElement.scrollWidth - window.innerWidth,
          imgCount: imgs.length,
          broken,
          loadedFonts: [...new Set(loadedFonts)],
        };
      });

      let shotPath = null;
      if (shotsDir) {
        fs.mkdirSync(shotsDir, { recursive: true });
        const { data } = await browser.tabCall('Page.captureScreenshot', { format: 'png' });
        shotPath = path.join(shotsDir, `${shotBase}-${width}x${height}.png`);
        fs.writeFileSync(shotPath, Buffer.from(data, 'base64'));
      }

      if (info.overflowX > 0) {
        findings.push({
          severity: 'error',
          rule: 'horizontal-overflow',
          file: targetUrl,
          line: null,
          message: `Horizontal overflow of ${info.overflowX}px at ${width}x${height}.`,
        });
      }
      if (info.broken.length > 0) {
        findings.push({
          severity: 'error',
          rule: 'broken-image',
          file: targetUrl,
          line: null,
          message: `Broken image(s) at ${width}x${height}: ${info.broken.join(', ')}`,
        });
      }

      viewportReports.push({
        viewport: `${width}x${height}`,
        overflowX: info.overflowX,
        imgCount: info.imgCount,
        brokenImages: info.broken,
        loadedFonts: info.loadedFonts,
        screenshot: shotPath,
      });
    }

    for (const err of pageErrors) {
      findings.push({ severity: 'error', rule: 'runtime-exception', file: targetUrl, line: null, message: err });
    }
    for (const req of failedRequests) {
      findings.push({ severity: 'error', rule: 'failed-request', file: targetUrl, line: null, message: req });
    }

    return { url: targetUrl, viewports: viewportReports, pageErrors, failedRequests };
  } finally {
    await browser.close();
    if (server) server.close();
  }
}

/* ---------- 5. CLI Parser & Entrypoint ---------- */

function printHelp() {
  console.log(`Usage: node audit-taste.mjs [options]

Options:
  --css <path>            Audit CSS file (repeatable)
  --html <path>           Audit local HTML file via ephemeral loopback HTTP server
                          (auto-discovers linked token CSS if --css is omitted)
  --root <dir>            Optional static root for --html (default: HTML directory)
  --url <loopback-url>    Audit live loopback URL (127.0.0.1 / localhost only)
  --viewports <list>      Comma-separated WxH list (default: 1440x900,390x844,320x640)
  --shots <dir>           Save PNG screenshots per viewport to directory
  --allow-brand-blue      Downgrade forbidden AI-blue hex errors to warnings
  --strict                Exit non-zero on warnings as well as errors
  --json                  Output structured JSON report
  --help                  Show this help message`);
}

function parseViewports(raw) {
  return raw.split(',').map((item) => {
    const m = /^(\d+)x(\d+)$/i.exec(item.trim());
    if (!m) throw new Error(`Invalid viewport "${item}" (expected WxH, e.g. 390x844)`);
    return { width: Number(m[1]), height: Number(m[2]) };
  });
}

function parseArgs(argv) {
  const opts = {
    css: [],
    html: null,
    root: null,
    url: null,
    viewports: '1440x900,390x844,320x640',
    shots: null,
    allowBrandBlue: false,
    strict: false,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--css') opts.css.push(argv[++i]);
    else if (a === '--html') opts.html = argv[++i];
    else if (a === '--root') opts.root = argv[++i];
    else if (a === '--url') opts.url = argv[++i];
    else if (a === '--viewports') opts.viewports = argv[++i];
    else if (a === '--shots') opts.shots = path.resolve(argv[++i]);
    else if (a === '--allow-brand-blue') opts.allowBrandBlue = true;
    else if (a === '--strict') opts.strict = true;
    else if (a === '--json') opts.json = true;
    else throw new Error(`Unknown option: ${a} (use --help for usage)`);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (opts.css.length === 0 && !opts.html && !opts.url) {
    printHelp();
    process.exit(1);
  }

  const findings = [];
  const cssReports = [];

  const cssTargets = [...opts.css];
  if (cssTargets.length === 0 && opts.html) {
    const absHtml = path.resolve(opts.html);
    const absRoot = path.resolve(opts.root || path.dirname(absHtml));
    cssTargets.push(...discoverTokenCssFromHtml(absHtml, absRoot));
  }

  for (const cssFile of cssTargets) {
    cssReports.push(auditCssFile(cssFile, { allowBrandBlue: opts.allowBrandBlue, findings }));
  }

  let browserReport = null;
  if (opts.html || opts.url) {
    browserReport = await runBrowserAudit({
      htmlPath: opts.html,
      rootDir: opts.root,
      url: opts.url,
      viewports: parseViewports(opts.viewports),
      shotsDir: opts.shots,
      findings,
    });
  }

  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warning');
  const failed = errors.length > 0 || (opts.strict && warnings.length > 0);

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          ok: !failed,
          errors: errors.length,
          warnings: warnings.length,
          css: cssReports,
          browser: browserReport,
          findings,
        },
        null,
        2,
      ),
    );
  } else {
    for (const r of cssReports) {
      console.log(
        `• Static CSS: ${path.basename(r.file)} — ${r.tokenBlocks} token block(s), ${r.contrastPassed}/${r.contrastChecks} WCAG checks passed`,
      );
    }
    if (browserReport) {
      for (const vp of browserReport.viewports) {
        const shotNote = vp.screenshot ? ` | shot: ${vp.screenshot}` : '';
        console.log(
          `• Browser ${vp.viewport}: overflowX=${vp.overflowX}px, images=${vp.imgCount} (broken=${vp.brokenImages.length}), fonts=[${vp.loadedFonts.join(', ')}]${shotNote}`,
        );
      }
    }
    for (const f of findings) {
      const icon = f.severity === 'error' ? '✘' : '▲';
      console.log(`${icon} [${f.rule}] ${f.message}`);
    }
    console.log(
      failed
        ? `\nAUDIT FAILED (${errors.length} error(s), ${warnings.length} warning(s)).`
        : `\nAUDIT PASSED (${errors.length} error(s), ${warnings.length} warning(s)).`,
    );
  }

  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
