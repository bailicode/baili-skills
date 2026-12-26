import {
  AGENTS,
  ARCHIVE_FILES,
  DAG_INITIAL_TASKS,
  ENTRY_HOOKS,
  GUARDRAILS,
  PROOF_CHECKS,
  REPO_INFO,
  ROUTES,
  SKILLS,
  UX_INITIAL_TASKS,
  UX_TIERS,
} from './data.js';

// ---------- Utilities: CJK IME guard, safe copy, sliding indicator ----------
function isImeComposing(event) {
  return Boolean(event && (event.isComposing || event.keyCode === 229));
}

function isPlainEnter(event) {
  if (!event || event.key !== 'Enter') return false;
  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
  return !isImeComposing(event);
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'style') node.setAttribute('style', v);
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, '');
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) continue;
    node.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function svgEl(markup, cls = 'ico ico-sm') {
  const tpl = document.createElement('template');
  tpl.innerHTML = `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${markup}</svg>`;
  return tpl.content.firstElementChild;
}

const COPY_ICON = '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>';
const CHECK_ICON = '<path d="M5.5 12.5 10 17l8.5-8.5"/>';
const CHEV_ICON = '<path d="M6 9l6 6 6-6"/>';
const PLUS_ICON = '<path d="M12 5v14M5 12h14"/>';

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

const copyTimers = new WeakMap();
async function triggerCopyButton(btn, text, { textMode = false, idleLabel = '复制命令', copiedLabel = '已复制' } = {}) {
  try {
    await copyText(text);
  } catch {
    return;
  }
  const prev = copyTimers.get(btn);
  if (prev) clearTimeout(prev);

  btn.classList.add('is-copied');
  if (textMode) {
    btn.textContent = copiedLabel;
  } else {
    btn.replaceChildren(svgEl(CHECK_ICON));
  }

  const timer = setTimeout(() => {
    btn.classList.remove('is-copied');
    if (textMode) {
      btn.textContent = idleLabel;
    } else {
      btn.replaceChildren(svgEl(COPY_ICON));
    }
    copyTimers.delete(btn);
  }, 1400);
  copyTimers.set(btn, timer);
}

function attachSlidingIndicator(container) {
  const indicator = container.querySelector('.sliding-indicator');
  if (!indicator) return { update() {} };

  const measure = () => {
    const active = container.querySelector('[aria-selected="true"]');
    if (!active) return;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    indicator.style.width = `${active.offsetWidth}px`;
  };

  const init = () => {
    measure();
    requestAnimationFrame(() => indicator.classList.add('is-ready'));
  };

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(measure);
    ro.observe(container);
  }
  window.addEventListener('resize', measure, { passive: true });
  requestAnimationFrame(init);
  return { update: measure };
}

// ---------- 45° Diagonal View Transitions Theme Wipe ----------
const THEME_KEY = 'baili-skill-theme';
const WIPE_MS = 620;
const WIPE_VARS = ['--wipe-ms', '--wipe-x', '--wipe-y', '--wipe-ax', '--wipe-ay', '--wipe-bx', '--wipe-by'];
let wipeGen = 0;

function syncThemeIcons() {
  const dark = document.documentElement.classList.contains('dark');
  const moon = document.getElementById('theme-icon-moon');
  const sun = document.getElementById('theme-icon-sun');
  if (moon) moon.classList.toggle('is-hidden', dark);
  if (sun) sun.classList.toggle('is-hidden', !dark);
}

function applyThemeSync(nextDark) {
  const root = document.documentElement;
  root.classList.toggle('dark', nextDark);
  root.style.colorScheme = nextDark ? 'dark' : 'light';
  root.style.backgroundColor = nextDark ? '#0d1114' : '#f7f8f6';
  try {
    localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
  } catch {
    /* ignore */
  }
  syncThemeIcons();
}

function centerOf(node) {
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function wipeTheme(nextDark, origin, { animate = true } = {}) {
  const root = document.documentElement;
  const wasDark = root.classList.contains('dark');
  if (nextDark === wasDark) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animate || reduced || typeof document.startViewTransition !== 'function') {
    applyThemeSync(nextDark);
    return;
  }

  let pt = { x: window.innerWidth, y: 0 };
  if (origin instanceof MouseEvent && origin.currentTarget instanceof Element) {
    pt = centerOf(origin.currentTarget);
  } else if (origin instanceof Element) {
    pt = centerOf(origin);
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const x = pt.x < w / 2 ? 0 : w;
  const y = pt.y < h / 2 ? 0 : h;
  const leg = (w + h) * 1.02;

  root.style.setProperty('--wipe-ms', `${WIPE_MS}ms`);
  root.style.setProperty('--wipe-x', `${x}px`);
  root.style.setProperty('--wipe-y', `${y}px`);
  root.style.setProperty('--wipe-ax', `${x === 0 ? leg : -leg}px`);
  root.style.setProperty('--wipe-ay', '0px');
  root.style.setProperty('--wipe-bx', '0px');
  root.style.setProperty('--wipe-by', `${y === 0 ? leg : -leg}px`);

  const clear = () => WIPE_VARS.forEach((v) => root.style.removeProperty(v));
  const mine = ++wipeGen;
  try {
    const vt = document.startViewTransition(() => applyThemeSync(nextDark));
    vt.finished.catch(() => {}).finally(() => {
      if (mine === wipeGen) clear();
    });
  } catch {
    clear();
    applyThemeSync(nextDark);
  }
}

function toggleTheme(origin, animate = true) {
  const nextDark = !document.documentElement.classList.contains('dark');
  wipeTheme(nextDark, origin, { animate });
}

// ---------- Mobile Menu ----------
function initMobileMenu() {
  const btn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!btn || !drawer) return;

  const setOpen = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    drawer.hidden = !open;
  };

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    setOpen(!open);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      setOpen(false);
      btn.focus();
    }
  });
}

// ---------- Section 1 & 2: Hero Intent Router -> Lifecycle Playhead ----------
let activeRouteId = ROUTES[0].id;
let activeStepIdx = 0;
let pickedChoiceIdx = 0;
let routeSlider = null;

function matchRouteByText(raw) {
  const q = String(raw || '').toLowerCase();
  if (!q.trim()) return ROUTES[0];
  if (/乱码|bug|报错|修|错位|异常|崩|fix|error/.test(q)) return ROUTES.find((r) => r.id === 'fix-bug');
  if (/文档|规则|冲突|杂乱|去噪|clean/.test(q)) return ROUTES.find((r) => r.id === 'clean-docs');
  if (/老项目|二开|接手|摸底|scan|重构/.test(q)) return ROUTES.find((r) => r.id === 'legacy-scan');
  if (/加|新增|临时|插单|暗色|导出|add/.test(q)) return ROUTES.find((r) => r.id === 'add-feature');
  return ROUTES[0];
}

function renderHeroRouter() {
  const chipsEl = document.getElementById('hero-intent-chips');
  const replyEl = document.getElementById('hero-router-reply');
  const route = ROUTES.find((r) => r.id === activeRouteId) || ROUTES[0];

  chipsEl.replaceChildren(
    ...ROUTES.map((r) =>
      el('button', {
        type: 'button',
        class: `intent-chip${r.id === activeRouteId ? ' is-active' : ''}`,
        text: r.label,
        onclick: () => {
          document.getElementById('hero-intent-input').value = r.prompt;
          selectRoute(r.id);
        },
      }),
    ),
  );

  const seqNodes = [];
  route.sequence.forEach((id, i) => {
    if (i > 0) seqNodes.push(el('span', { class: 'seq-arrow', text: '→' }));
    seqNodes.push(el('span', { text: `/${id}` }));
  });

  replyEl.replaceChildren(
    el('div', { class: 'router-reply-head' }, [
      el('span', { class: 'router-route-cmd', text: `/${route.sequence[0]}` }),
      el('span', { style: 'font-size: 0.8rem; color: var(--c-muted);', text: route.label }),
    ]),
    el('p', { text: route.routeReply }),
    el('div', { class: 'router-seq' }, seqNodes),
    el('button', {
      type: 'button',
      class: 'router-jump',
      text: '带着这条动线去下方体验步骤',
      onclick: () => {
        document.getElementById('workflow').scrollIntoView({ behavior: 'smooth' });
        const firstStep = document.querySelector('#playhead-track .playhead-step');
        if (firstStep) firstStep.focus({ preventScroll: true });
      },
    }),
  );
}

function renderRouteTabs() {
  const tabsEl = document.getElementById('route-tabs');
  const ind = tabsEl.querySelector('.sliding-indicator');
  const buttons = ROUTES.map((r) =>
    el('button', {
      type: 'button',
      role: 'tab',
      class: 'sliding-tab',
      'aria-selected': String(r.id === activeRouteId),
      text: r.label,
      onclick: () => selectRoute(r.id),
    }),
  );
  tabsEl.replaceChildren(ind, ...buttons);
  routeSlider?.update();
}

function renderPlayhead() {
  const route = ROUTES.find((r) => r.id === activeRouteId) || ROUTES[0];
  const step = route.steps[activeStepIdx] || route.steps[0];
  const trackEl = document.getElementById('playhead-track');
  const stageEl = document.getElementById('playhead-stage');
  const filesEl = document.getElementById('playhead-file-list');

  const trackNodes = [];
  route.steps.forEach((s, i) => {
    if (i > 0) trackNodes.push(el('span', { class: 'seq-arrow', text: '→' }));
    trackNodes.push(
      el('button', {
        type: 'button',
        class: `playhead-step${i === activeStepIdx ? ' is-active' : ''}`,
        'aria-pressed': String(i === activeStepIdx),
        text: s.cmd,
        onclick: () => {
          activeStepIdx = i;
          pickedChoiceIdx = 0;
          renderPlayhead();
        },
      }),
    );
  });
  trackEl.replaceChildren(...trackNodes);

  const picked = step.choices[pickedChoiceIdx] || step.choices[0];
  const copyStepBtn = el('button', {
    type: 'button',
    class: 'btn-sm',
    text: '复制命令',
    onclick: () => triggerCopyButton(copyStepBtn, step.cmd, { textMode: true, idleLabel: '复制命令' }),
  });

  stageEl.replaceChildren(
    el('div', { class: 'playhead-cmd-row' }, [
      el('h3', { class: 'playhead-cmd', text: step.cmd }),
      copyStepBtn,
    ]),
    el('p', { class: 'playhead-summary', text: step.summary }),
    el('div', { class: 'consensus-box' }, [
      el('p', { class: 'consensus-q', text: step.question }),
      el(
        'div',
        { class: 'consensus-list' },
        step.choices.map((c, i) =>
          el('button', {
            type: 'button',
            class: `consensus-choice${i === pickedChoiceIdx ? ' is-picked' : ''}`,
            onclick: () => {
              pickedChoiceIdx = i;
              renderPlayhead();
            },
          }, [
            el('span', { class: 'choice-num', text: `${i + 1}.` }),
            el('span', { text: c.rec ? `${c.text}（推荐）` : c.text }),
          ]),
        ),
      ),
      el('p', { class: 'consensus-outcome', text: `回复 ${pickedChoiceIdx + 1} 后：${picked.outcome}` }),
    ]),
  );

  const allArchiveNames = ['PROJECT.md', 'MAP.md', 'TODO.md', 'DECISIONS.md'];
  filesEl.replaceChildren(
    ...allArchiveNames.map((name) => {
      const lit = step.writes.includes(name);
      return el('div', { class: `file-dot-item${lit ? ' is-lit' : ''}` }, [
        el('span', { text: `.baili/${name}` }),
        el('span', { class: 'file-status', text: lit ? '本步更新' : '未改动' }),
      ]);
    }),
  );
}

function selectRoute(id) {
  activeRouteId = id;
  activeStepIdx = 0;
  pickedChoiceIdx = 0;
  renderHeroRouter();
  renderRouteTabs();
  renderPlayhead();
}

function initRouterAndPlayhead() {
  const input = document.getElementById('hero-intent-input');
  const send = document.getElementById('hero-intent-send');
  const runIntent = () => {
    const matched = matchRouteByText(input.value);
    selectRoute(matched.id);
  };
  send.addEventListener('click', runIntent);
  input.addEventListener('keydown', (e) => {
    if (isPlainEnter(e)) {
      e.preventDefault();
      runIntent();
    }
  });

  renderRouteTabs();
  routeSlider = attachSlidingIndicator(document.getElementById('route-tabs'));
  selectRoute(ROUTES[0].id);
}

// ---------- Section 3: 10-Command Explorer ----------
const CMD_FILTERS = [
  { key: 'all', label: '全部 10' },
  { key: 'workflow', label: '主流程 8' },
  { key: 'helper', label: '辅助 1' },
  { key: 'optional', label: '交互扩展 1' },
];

let cmdFilter = 'all';
let cmdQuery = '';
let selectedCmdId = 'baili';
let cmdSlider = null;

function renderCmdTabs() {
  const tabsEl = document.getElementById('cmd-filter-tabs');
  const ind = tabsEl.querySelector('.sliding-indicator');
  tabsEl.replaceChildren(
    ind,
    ...CMD_FILTERS.map((f) =>
      el('button', {
        type: 'button',
        role: 'tab',
        class: 'sliding-tab',
        'aria-selected': String(cmdFilter === f.key),
        text: f.label,
        onclick: () => {
          cmdFilter = f.key;
          renderCmdTabs();
          renderCommands();
        },
      }),
    ),
  );
  cmdSlider?.update();
}

function getFilteredCommands() {
  const q = cmdQuery.trim().toLowerCase();
  return SKILLS.filter((s) => {
    if (cmdFilter !== 'all' && s.group !== cmdFilter) return false;
    if (!q) return true;
    const hay = `${s.id} ${s.title} ${s.summary} ${s.detail} ${s.groupLabel}`.toLowerCase();
    return hay.includes(q);
  });
}

function renderCommands() {
  const list = getFilteredCommands();
  const listEl = document.getElementById('cmd-list');
  const countEl = document.getElementById('cmd-count');
  countEl.textContent = `${list.length}/${SKILLS.length}`;

  if (!list.length) {
    listEl.replaceChildren(
      el('div', { class: 'empty-state' }, [
        el('p', { style: 'margin: 0 0 10px;', text: '没有匹配的命令，试试清空关键词或切回“全部 10”。' }),
        el('button', {
          type: 'button',
          class: 'btn-sm',
          text: '重置筛选',
          onclick: () => {
            cmdFilter = 'all';
            cmdQuery = '';
            document.getElementById('cmd-search').value = '';
            renderCmdTabs();
            renderCommands();
          },
        }),
      ]),
    );
    return;
  }

  if (!list.some((s) => s.id === selectedCmdId)) {
    selectedCmdId = list[0].id;
  }

  listEl.replaceChildren(
    ...list.map((s) => {
      const copyBtn = el('button', {
        type: 'button',
        class: 'row-copy',
        'aria-label': `复制 /${s.id} 示例`,
        title: `复制 ${s.example}`,
        onclick: (e) => {
          e.stopPropagation();
          triggerCopyButton(copyBtn, s.example);
        },
      }, [svgEl(COPY_ICON)]);

      return el('div', { class: `cmd-row${s.id === selectedCmdId ? ' is-selected' : ''}`, role: 'listitem' }, [
        el('span', { class: 'ux-rail', 'aria-hidden': 'true' }),
        el('button', {
          type: 'button',
          class: 'cmd-row-main',
          onclick: () => {
            selectedCmdId = s.id;
            renderCommands();
          },
        }, [
          el('div', { class: 'cmd-row-top' }, [
            el('span', { class: 'cmd-id', text: `/${s.id}` }),
            el('span', { class: 'cmd-title', text: s.title }),
            el('span', { class: 'cmd-group-text', text: s.groupLabel }),
          ]),
          el('p', { class: 'cmd-desc', text: s.summary }),
        ]),
        copyBtn,
      ]);
    }),
  );

  renderSpecimen(list.find((s) => s.id === selectedCmdId) || list[0]);
}

function renderSpecimen(skill) {
  const box = document.getElementById('cmd-specimen');
  const copyBtn = el('button', {
    type: 'button',
    class: 'btn-sm is-primary',
    text: '复制示例',
    onclick: () => triggerCopyButton(copyBtn, skill.example, { textMode: true, idleLabel: '复制示例' }),
  });

  const writesText = skill.writes.length ? skill.writes.map((w) => `.baili/${w}`).join('、') : '只读 / 不强依赖 .baili/';
  box.replaceChildren(
    el('h3', { class: 'specimen-cmd', text: `/${skill.id}` }),
    el('p', { class: 'specimen-sub', text: `${skill.title} · ${skill.rhythm}` }),
    el('p', { class: 'specimen-detail', text: skill.detail }),
    el('div', { class: 'code-block' }, [el('code', { text: skill.example }), copyBtn]),
    el('div', { class: 'specimen-meta' }, [
      el('span', { class: 'tabular', text: `SKILL.md：${skill.lines} 行` }),
      el('span', { text: `归属：${skill.tier === 'optional' ? '可选扩展（按需安装）' : '核心套件（默认安装）'}` }),
      el('span', { text: `档案：${writesText}` }),
    ]),
  );
}

function initCommandExplorer() {
  renderCmdTabs();
  cmdSlider = attachSlidingIndicator(document.getElementById('cmd-filter-tabs'));
  const search = document.getElementById('cmd-search');
  search.addEventListener('input', () => {
    cmdQuery = search.value;
    renderCommands();
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !isImeComposing(e) && search.value) {
      e.preventDefault();
      search.value = '';
      cmdQuery = '';
      renderCommands();
    }
  });
  renderCommands();
}

// ---------- Section 4: .baili/ Archive Inspector & Hook Simulator ----------
let activeArchive = 'PROJECT.md';
let activeHookId = 'claude';
let archiveSlider = null;

function renderArchive() {
  const tabsEl = document.getElementById('archive-tabs');
  const ind = tabsEl.querySelector('.sliding-indicator');
  tabsEl.replaceChildren(
    ind,
    ...Object.keys(ARCHIVE_FILES).map((name) =>
      el('button', {
        type: 'button',
        role: 'tab',
        class: 'sliding-tab mono',
        'aria-selected': String(name === activeArchive),
        text: name,
        onclick: () => {
          activeArchive = name;
          renderArchive();
        },
      }),
    ),
  );
  archiveSlider?.update();

  const file = ARCHIVE_FILES[activeArchive];
  document.getElementById('archive-role').textContent = file.role;
  document.getElementById('archive-content').textContent = file.sample;
}

function renderHooks() {
  const optsEl = document.getElementById('hook-options');
  optsEl.replaceChildren(
    ...ENTRY_HOOKS.map((h) =>
      el('button', {
        type: 'button',
        class: `hook-btn${h.id === activeHookId ? ' is-active' : ''}`,
        'aria-pressed': String(h.id === activeHookId),
        onclick: () => {
          activeHookId = h.id;
          renderHooks();
        },
      }, [el('span', { text: h.label }), el('span', { style: 'font-size: 0.8rem; color: var(--c-brand);', text: h.result })]),
    ),
  );
  const current = ENTRY_HOOKS.find((h) => h.id === activeHookId) || ENTRY_HOOKS[0];
  document.getElementById('hook-result-label').textContent = `处理方式：${current.result}`;
  document.getElementById('hook-result-detail').textContent = current.detail;
  document.getElementById('hook-snippet').textContent = current.snippet;
}

function initArchiveSection() {
  renderArchive();
  archiveSlider = attachSlidingIndicator(document.getElementById('archive-tabs'));
  renderHooks();

  const archiveCopyBtn = document.getElementById('archive-copy-btn');
  archiveCopyBtn?.addEventListener('click', () => {
    const file = ARCHIVE_FILES[activeArchive];
    if (file) triggerCopyButton(archiveCopyBtn, file.sample, { textMode: true, idleLabel: '复制示例' });
  });

  const hookCopyBtn = document.getElementById('hook-copy-btn');
  hookCopyBtn?.addEventListener('click', () => {
    const current = ENTRY_HOOKS.find((h) => h.id === activeHookId) || ENTRY_HOOKS[0];
    triggerCopyButton(hookCopyBtn, current.snippet, { textMode: true, idleLabel: '复制挂载片段' });
  });
}

// ---------- Section 5: Guardrails & 30s Proof Checklist ----------
let activeGuardrail = 'strict';
let guardrailSlider = null;
const proofChecked = new Set();

function renderGuardrails() {
  const tabsEl = document.getElementById('guardrail-tabs');
  const ind = tabsEl.querySelector('.sliding-indicator');
  tabsEl.replaceChildren(
    ind,
    ...['light', 'strict'].map((key) =>
      el('button', {
        type: 'button',
        role: 'tab',
        class: 'sliding-tab',
        'aria-selected': String(activeGuardrail === key),
        text: GUARDRAILS[key].name,
        onclick: () => {
          activeGuardrail = key;
          renderGuardrails();
        },
      }),
    ),
  );
  guardrailSlider?.update();

  const spec = GUARDRAILS[activeGuardrail];
  document.getElementById('guardrail-fit').textContent = `适用：${spec.fit}`;
  document.getElementById('guardrail-list').replaceChildren(
    ...spec.items.map((txt) => el('li', {}, [el('span', { class: 'bullet-dot', 'aria-hidden': 'true' }), el('span', { text: txt })])),
  );
}

function renderProofChecklist() {
  const listEl = document.getElementById('proof-list');
  listEl.replaceChildren(
    ...PROOF_CHECKS.map((item) => {
      const done = proofChecked.has(item.id);
      return el('button', {
        type: 'button',
        class: `proof-item${done ? ' is-done' : ''}`,
        'aria-pressed': String(done),
        onclick: () => {
          if (done) proofChecked.delete(item.id);
          else proofChecked.add(item.id);
          renderProofChecklist();
        },
      }, [
        el('span', { class: `ux-check${done ? ' is-done' : ''}`, 'aria-hidden': 'true' }, [svgEl(CHECK_ICON, '')]),
        el('span', {}, [
          el('span', { class: 'proof-item-title', text: item.title }),
          el('span', { class: 'proof-item-note', text: item.note }),
        ]),
      ]);
    }),
  );

  const count = proofChecked.size;
  document.getElementById('proof-count').textContent = `${count}/${PROOF_CHECKS.length}`;
  document.getElementById('proof-status').textContent =
    count === PROOF_CHECKS.length
      ? '三项全绿，可以安心放行本次交付。'
      : '点选三项体验 SVG 描边画勾与状态回执。';
}

function initGuardrails() {
  renderGuardrails();
  guardrailSlider = attachSlidingIndicator(document.getElementById('guardrail-tabs'));
  renderProofChecklist();
}

// ---------- Section 6: /baili-dodo DAG Simulation ----------
let dagStepIndex = 0;
let dagTimer = null;
let dagConfirmT3 = true;

function computeDagStates() {
  const tasks = DAG_INITIAL_TASKS.map((t) => ({
    ...t,
    effectiveKind: t.id === 'T3' ? (dagConfirmT3 ? 'confirm' : 'auto') : t.kind,
    state: 'pending',
    label: '[ ] 待执行',
  }));
  const map = new Map(tasks.map((t) => [t.id, t]));
  const executed = tasks.slice(0, dagStepIndex);

  for (const task of executed) {
    const hasBlockedDep = task.deps.some((d) => ['blocked', 'skipped'].includes(map.get(d).state));
    if (hasBlockedDep) {
      task.state = 'skipped';
      task.label = '— 跳过（上游阻塞）';
    } else if (task.effectiveKind === 'confirm') {
      task.state = 'blocked';
      task.label = '[!] 隔离待确认';
    } else {
      task.state = 'done';
      task.label = '[x] 已完成';
    }
  }
  return tasks;
}

function renderDag() {
  const tasks = computeDagStates();
  const listEl = document.getElementById('dag-list');
  listEl.replaceChildren(
    ...tasks.map((t) =>
      el('div', { class: `dag-row is-${t.state}` }, [
        el('span', { class: 'dag-id', text: t.id }),
        el('span', { class: 'dag-title', text: `${t.title}（${t.effectiveKind === 'confirm' ? '需确认' : '自动'}）` }),
        el('span', { class: 'dag-dep', text: t.deps.length ? `依赖：${t.deps.join(', ')}` : '无依赖' }),
        el('span', { class: 'dag-state', text: t.label }),
      ]),
    ),
  );

  const done = tasks.filter((t) => t.state === 'done').length;
  const blocked = tasks.filter((t) => t.state === 'blocked').length;
  const skipped = tasks.filter((t) => t.state === 'skipped').length;
  const brief = document.getElementById('morning-brief');

  if (dagStepIndex === 0) {
    brief.replaceChildren(el('span', { text: '模拟晨报：点击“运行演示”或“单步推进”，观察 DAG 调度如何处理依赖与阻塞。' }));
  } else if (dagStepIndex < tasks.length) {
    brief.replaceChildren(
      el('strong', { text: `进行中（${dagStepIndex}/${tasks.length}）：` }),
      el('span', { class: 'tabular', text: ` 完成 ${done} · 隔离 ${blocked} · 跳过 ${skipped}` }),
    );
  } else {
    brief.replaceChildren(
      el('strong', { text: '模拟晨报已生成：' }),
      el('span', {
        class: 'tabular',
        text: ` 完成 ${done} 项、隔离待确认 ${blocked} 项、跳过下游 ${skipped} 项。独立分支任务（T5）不受 T3 阻塞影响。`,
      }),
    );
  }
}

function stopDagTimer() {
  if (dagTimer) {
    clearInterval(dagTimer);
    dagTimer = null;
  }
}

function initDagSimulator() {
  document.getElementById('dag-play').addEventListener('click', () => {
    stopDagTimer();
    if (dagStepIndex >= DAG_INITIAL_TASKS.length) dagStepIndex = 0;
    dagTimer = setInterval(() => {
      dagStepIndex += 1;
      renderDag();
      if (dagStepIndex >= DAG_INITIAL_TASKS.length) stopDagTimer();
    }, 580);
  });

  document.getElementById('dag-step').addEventListener('click', () => {
    stopDagTimer();
    if (dagStepIndex < DAG_INITIAL_TASKS.length) {
      dagStepIndex += 1;
      renderDag();
    }
  });

  document.getElementById('dag-reset').addEventListener('click', () => {
    stopDagTimer();
    dagStepIndex = 0;
    renderDag();
  });

  document.getElementById('dag-t3-confirm').addEventListener('change', (e) => {
    dagConfirmT3 = e.target.checked;
    stopDagTimer();
    renderDag();
  });

  renderDag();
}

// ---------- Section 7: baili-ux Live Playground ----------
let uxTasks = cloneTasks(UX_INITIAL_TASKS);
let uxCollapsedIds = new Set(); // persisted preference simulation
let uxFilterOverrides = new Map(); // non-destructive during search/tag filter
let uxTierExpanded = { recent: true, d3: true, d7: true, m1: false };
let uxTagFilter = null;
let uxSearchQuery = '';
let uxAddingParentId = null;
let uxNextId = 900;

function cloneTasks(list) {
  return list.map((t) => ({
    ...t,
    tags: [...t.tags],
    children: t.children.map((c) => ({ ...c })),
  }));
}

function isUxFiltering() {
  return uxSearchQuery.trim().length > 0 || uxTagFilter !== null;
}

function isTaskMatches(task, kw) {
  const selfMatch = task.title.toLowerCase().includes(kw);
  const childMatch = task.children.some((c) => c.title.toLowerCase().includes(kw));
  return selfMatch || childMatch;
}

function getVisibleUxTasks() {
  const kw = uxSearchQuery.trim().toLowerCase();
  return uxTasks.filter((t) => {
    if (uxTagFilter && !t.tags.includes(uxTagFilter)) return false;
    if (kw && !isTaskMatches(t, kw)) return false;
    return true;
  });
}

function isParentCollapsed(task, kw) {
  if (isUxFiltering()) {
    if (uxFilterOverrides.has(task.id)) return uxFilterOverrides.get(task.id);
    if (kw && task.children.some((c) => c.title.toLowerCase().includes(kw))) {
      return false; // non-destructive auto-expand matching child
    }
  }
  return uxCollapsedIds.has(task.id);
}

function renderUxPlayground() {
  const visible = getVisibleUxTasks();
  const kw = uxSearchQuery.trim().toLowerCase();

  // All tags from full list
  const tagCounts = new Map();
  for (const t of uxTasks) {
    for (const tag of t.tags) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
  }

  document.getElementById('ux-tag-row').replaceChildren(
    ...Array.from(tagCounts.entries()).map(([tag, count]) =>
      el('button', {
        type: 'button',
        class: `tag-chip${uxTagFilter === tag ? ' is-active' : ''}`,
        'aria-pressed': String(uxTagFilter === tag),
        text: `#${tag} ${count}`,
        onclick: () => {
          uxTagFilter = uxTagFilter === tag ? null : tag; // toggle-to-reset
          uxFilterOverrides.clear();
          renderUxPlayground();
        },
      }),
    ),
  );

  // Freshness bar (filter out null before native replaceChildren!)
  const total = Math.max(visible.length, 1);
  document.getElementById('ux-fresh-bar').replaceChildren(
    ...UX_TIERS.map((tier) => {
      const cnt = visible.filter((t) => t.tier === tier.key).length;
      if (!cnt) return null;
      return el('span', {
        class: `fresh-seg is-${tier.key}`,
        style: `width: ${Math.max((cnt / total) * 100, 8)}%`,
        title: `${tier.label}：${cnt} 项`,
      });
    }).filter(Boolean),
  );

  // Toggle-all label
  const expandableIds = visible.filter((t) => t.children.length > 0).map((t) => t.id);
  const allCollapsed = expandableIds.length > 0 && expandableIds.every((id) => uxCollapsedIds.has(id));
  document.getElementById('ux-toggle-all').textContent = allCollapsed ? '展开全部子任务' : '收起全部子任务';

  // Empty-screen safeguard: if only m1 has items, auto-expand m1
  const fresherCount = visible.filter((t) => t.tier !== 'm1').length;
  const tierListEl = document.getElementById('ux-tier-list');

  if (!visible.length) {
    tierListEl.replaceChildren(
      el('div', { class: 'empty-state', text: '没有匹配的任务，清空搜索或再点一次激活的标签即可恢复。' }),
    );
    return;
  }

  tierListEl.replaceChildren(
    ...UX_TIERS.map((tier) => {
      const items = visible.filter((t) => t.tier === tier.key);
      if (!items.length) return null;
      const expanded =
        isUxFiltering() || (tier.key === 'm1' && fresherCount === 0)
          ? true
          : Boolean(uxTierExpanded[tier.key]);

      return el('div', { class: `tier-block is-${tier.key}` }, [
        el('button', {
          type: 'button',
          class: 'tier-head',
          'aria-expanded': String(expanded),
          onclick: () => {
            uxTierExpanded[tier.key] = !expanded;
            renderUxPlayground();
          },
        }, [
          el('span', { class: 'tier-head-left' }, [
            el('span', { class: `fold-chev${expanded ? '' : ' is-folded'}` }, [svgEl(CHEV_ICON)]),
            el('span', { class: `tier-dot is-${tier.key}` }),
            el('span', { text: tier.label }),
            el('span', { style: 'font-size: 0.78rem; color: var(--c-muted); font-weight: 400;', text: tier.range }),
          ]),
          el('span', { class: 'mono tabular', style: 'font-size: 0.8rem; color: var(--c-muted);', text: String(items.length) }),
        ]),
        !expanded ? el('p', { class: 'tier-hint', text: tier.hint }) : null,
        expanded
          ? el(
              'div',
              { class: 'tier-items' },
              items.map((task) => renderUxTask(task, kw)),
            )
          : null,
      ]);
    }).filter(Boolean),
  );
}

function renderUxTask(task, kw) {
  const hasChildren = task.children.length > 0;
  const collapsed = hasChildren && isParentCollapsed(task, kw);
  const activeSub = task.children.filter((c) => !c.done).length;
  const doneSub = task.children.filter((c) => c.done).length;
  const pillText =
    activeSub && doneSub ? `${activeSub} 待办 · ${doneSub} 已完成` : activeSub ? `${activeSub} 项未完成` : `${doneSub} 项已完成`;

  const wrap = el('div', { class: 'demo-task-wrap' });
  const row = el('div', { class: 'demo-row' }, [
    el('span', { class: 'ux-rail', 'aria-hidden': 'true' }),
    el('div', { class: 'demo-row-main' }, [
      hasChildren
        ? el('button', {
            type: 'button',
            class: 'tree-toggle',
            'aria-expanded': String(!collapsed),
            'aria-label': collapsed ? `展开 ${task.title} 的子任务` : `收起 ${task.title} 的子任务`,
            onclick: () => {
              if (isUxFiltering()) {
                uxFilterOverrides.set(task.id, !collapsed);
              } else if (uxCollapsedIds.has(task.id)) {
                uxCollapsedIds.delete(task.id);
              } else {
                uxCollapsedIds.add(task.id);
              }
              renderUxPlayground();
            },
          }, [el('span', { class: `fold-chev${collapsed ? ' is-folded' : ''}` }, [svgEl(CHEV_ICON)])])
        : el('span', { class: 'tree-spacer', 'aria-hidden': 'true' }),
      el('button', {
        type: 'button',
        class: `ux-check${task.done ? ' is-done' : ''}`,
        'aria-pressed': String(task.done),
        'aria-label': `切换 ${task.title} 完成态`,
        onclick: () => {
          task.done = !task.done;
          renderUxPlayground();
        },
      }, [svgEl(CHECK_ICON, '')]),
      el('span', { class: `ux-title${task.done ? ' is-done' : ''}`, style: 'flex: 1;', text: task.title }),
    ]),
    el('div', { class: 'demo-row-meta' }, [
      collapsed
        ? el('button', {
            type: 'button',
            class: 'collapsed-pill',
            text: pillText,
            onclick: () => {
              uxCollapsedIds.delete(task.id);
              uxFilterOverrides.delete(task.id);
              renderUxPlayground();
            },
          })
        : null,
      el('button', {
        type: 'button',
        class: 'row-copy',
        title: '添加子任务',
        'aria-label': `给 ${task.title} 添加子任务`,
        onclick: () => {
          uxCollapsedIds.delete(task.id);
          uxFilterOverrides.set(task.id, false);
          uxAddingParentId = task.id;
          renderUxPlayground();
          const inp = document.getElementById('ux-add-sub-input');
          inp?.focus();
        },
      }, [svgEl(PLUS_ICON)]),
    ]),
  ]);

  wrap.append(row);

  if (hasChildren && !collapsed) {
    wrap.append(
      el(
        'div',
        { class: 'demo-children' },
        task.children.map((sub) =>
          el('div', { class: 'demo-row', style: 'padding-left: 10px;' }, [
            el('button', {
              type: 'button',
              class: `ux-check${sub.done ? ' is-done' : ''}`,
              'aria-pressed': String(sub.done),
              'aria-label': `切换 ${sub.title} 完成态`,
              onclick: () => {
                sub.done = !sub.done;
                renderUxPlayground();
              },
            }, [svgEl(CHECK_ICON, '')]),
            el('span', { class: `ux-title${sub.done ? ' is-done' : ''}`, text: sub.title }),
          ]),
        ),
      ),
    );
  }

  if (uxAddingParentId === task.id) {
    const inp = el('input', {
      id: 'ux-add-sub-input',
      type: 'text',
      placeholder: '输入子任务回车添加（IME 安全）',
      'aria-label': '新子任务名称',
      onkeydown: (e) => {
        if (isPlainEnter(e)) {
          e.preventDefault();
          const title = inp.value.trim();
          if (title) {
            task.children.push({ id: uxNextId++, title, done: false });
          }
          uxAddingParentId = null;
          renderUxPlayground();
        } else if (e.key === 'Escape' && !isImeComposing(e)) {
          uxAddingParentId = null;
          renderUxPlayground();
        }
      },
    });
    const addBtn = el('button', {
      type: 'button',
      class: 'btn-sm is-primary',
      text: '添加',
      onclick: () => {
        const title = inp.value.trim();
        if (title) task.children.push({ id: uxNextId++, title, done: false });
        uxAddingParentId = null;
        renderUxPlayground();
      },
    });
    wrap.append(el('div', { class: 'add-sub-row' }, [inp, addBtn]));
  }

  return wrap;
}

function initUxPlayground() {
  document.getElementById('ux-search').addEventListener('input', (e) => {
    uxSearchQuery = e.target.value;
    uxFilterOverrides.clear();
    renderUxPlayground();
  });

  document.getElementById('ux-search').addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !isImeComposing(e) && uxSearchQuery) {
      e.preventDefault();
      uxSearchQuery = '';
      e.target.value = '';
      uxFilterOverrides.clear();
      renderUxPlayground();
    }
  });

  document.getElementById('ux-toggle-all').addEventListener('click', () => {
    const ids = getVisibleUxTasks().filter((t) => t.children.length > 0).map((t) => t.id);
    const allCollapsed = ids.length > 0 && ids.every((id) => uxCollapsedIds.has(id));
    if (allCollapsed) ids.forEach((id) => uxCollapsedIds.delete(id));
    else ids.forEach((id) => uxCollapsedIds.add(id));
    renderUxPlayground();
  });

  document.getElementById('ux-reset-tree').addEventListener('click', () => {
    uxTasks = cloneTasks(UX_INITIAL_TASKS);
    uxCollapsedIds.clear();
    uxFilterOverrides.clear();
    uxTierExpanded = { recent: true, d3: true, d7: true, m1: false };
    uxTagFilter = null;
    uxSearchQuery = '';
    uxAddingParentId = null;
    document.getElementById('ux-search').value = '';
    renderUxPlayground();
  });

  document.getElementById('ux-wipe-btn').addEventListener('click', (e) => toggleTheme(e, true));
  document.getElementById('ux-instant-btn').addEventListener('click', (e) => toggleTheme(e, false));

  const demoCopy = document.getElementById('ux-demo-copy');
  demoCopy.addEventListener('click', () => triggerCopyButton(demoCopy, demoCopy.dataset.copy));

  const touchBtn = document.getElementById('ux-touch-toggle');
  const touchCard = document.getElementById('touch-preview-card');
  const touchLabel = document.getElementById('ux-touch-label');
  touchBtn.addEventListener('click', () => {
    const active = touchCard.classList.toggle('is-touch-preview');
    touchBtn.setAttribute('aria-pressed', String(active));
    touchLabel.textContent = active ? '当前：模拟触屏态（常显 + 44px 外扩框）' : '当前：桌面指针态';
  });

  renderUxPlayground();
}

// ---------- Section 8: Tiered Install Flow (Natural Language -> Online Commands) ----------
const instState = {
  nlPromptId: 'all',
  mode: 'npx-gh',
  agentId: 'universal',
  scope: '-g',
  subset: 'core',
  force: true,
  dryRun: false,
  link: false,
};

function currentNaturalPrompt() {
  return REPO_INFO.naturalPrompts.find((p) => p.id === instState.nlPromptId) || REPO_INFO.naturalPrompts[0];
}

function renderNaturalInstall() {
  const group = document.getElementById('nl-prompt-variants');
  const textEl = document.getElementById('nl-prompt-text');
  if (!group || !textEl) return;

  group.replaceChildren(
    ...REPO_INFO.naturalPrompts.map((p) =>
      el('button', {
        type: 'button',
        class: `seg-btn${p.id === instState.nlPromptId ? ' is-active' : ''}`,
        'aria-pressed': String(p.id === instState.nlPromptId),
        text: p.label,
        onclick: () => {
          instState.nlPromptId = p.id;
          renderNaturalInstall();
        },
      }),
    ),
  );
  textEl.textContent = currentNaturalPrompt().text;
}

function buildInstallCommand() {
  const base = instState.mode === 'cli' ? `${REPO_INFO.localCliBase} add` : `${REPO_INFO.npxGitHubBase} add`;
  const parts = [base, `-a ${instState.agentId}`, instState.scope];
  if (instState.force) parts.push('-f');
  if (instState.link) parts.push('--link');
  if (instState.dryRun) parts.push('--dry-run');
  if (instState.subset === 'baili-ux') parts.push('-s baili-ux');
  if (instState.subset === 'all') parts.push('-s "*"');
  return parts.join(' ');
}

function renderInstallBuilder() {
  renderNaturalInstall();

  const select = document.getElementById('inst-agent');
  select.value = instState.agentId;

  const isLocal = instState.mode === 'cli';
  const cloneHint = document.getElementById('clone-hint-row');
  if (cloneHint) cloneHint.hidden = !isLocal;

  document.querySelectorAll('#inst-mode-group .seg-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.mode === instState.mode);
  });
  document.querySelectorAll('#inst-scope-group .seg-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.scope === instState.scope);
  });
  document.querySelectorAll('#inst-subset-group .seg-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.subset === instState.subset);
  });

  const cmd = buildInstallCommand();
  document.getElementById('inst-command').textContent = cmd;

  const agent = AGENTS.find((a) => a.id === instState.agentId) || AGENTS[0];
  const targetDir = instState.scope === '-g' ? agent.global : agent.project;
  const pathEl = document.getElementById('inst-target-path');
  pathEl.replaceChildren(
    document.createTextNode(`${agent.name} 目标目录：`),
    el('code', { text: targetDir }),
  );

  document.querySelectorAll('#platform-cloud .platform-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.agentId === instState.agentId);
  });
}

function initInstallBuilder() {
  const select = document.getElementById('inst-agent');
  const cloud = document.getElementById('platform-cloud');

  select.replaceChildren(...AGENTS.map((a) => el('option', { value: a.id, text: `${a.name} (${a.id})` })));
  cloud.replaceChildren(
    ...AGENTS.map((a) =>
      el('button', {
        type: 'button',
        class: 'platform-btn',
        'data-agent-id': a.id,
        text: a.name,
        onclick: () => {
          instState.agentId = a.id;
          renderInstallBuilder();
        },
      }),
    ),
  );

  select.addEventListener('change', () => {
    instState.agentId = select.value;
    renderInstallBuilder();
  });

  document.querySelectorAll('#inst-mode-group .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      instState.mode = b.dataset.mode;
      renderInstallBuilder();
    });
  });

  document.querySelectorAll('#inst-scope-group .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      instState.scope = b.dataset.scope;
      renderInstallBuilder();
    });
  });

  document.querySelectorAll('#inst-subset-group .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      instState.subset = b.dataset.subset;
      renderInstallBuilder();
    });
  });

  document.getElementById('flag-force').addEventListener('change', (e) => {
    instState.force = e.target.checked;
    renderInstallBuilder();
  });
  document.getElementById('flag-dry-run').addEventListener('change', (e) => {
    instState.dryRun = e.target.checked;
    renderInstallBuilder();
  });
  document.getElementById('flag-link').addEventListener('change', (e) => {
    instState.link = e.target.checked;
    renderInstallBuilder();
  });

  // Hero & Tier 1 Natural Language copy buttons
  const heroCopyBtn = document.getElementById('hero-copy-prompt');
  heroCopyBtn?.addEventListener('click', () =>
    triggerCopyButton(heroCopyBtn, currentNaturalPrompt().text, {
      textMode: true,
      idleLabel: '一键复制自然语言安装',
      copiedLabel: '已复制提示词 ✓',
    }),
  );

  const nlCopyBtn = document.getElementById('nl-copy-btn');
  nlCopyBtn?.addEventListener('click', () =>
    triggerCopyButton(nlCopyBtn, currentNaturalPrompt().text, {
      textMode: true,
      idleLabel: '一键复制提示词',
      copiedLabel: '已复制 ✓',
    }),
  );

  // Tier 2 Online commands copy buttons
  const onlineSkillsBtn = document.getElementById('online-skills-copy');
  onlineSkillsBtn?.addEventListener('click', () =>
    triggerCopyButton(onlineSkillsBtn, REPO_INFO.npxSkillsCmd, {
      textMode: true,
      idleLabel: '复制命令',
      copiedLabel: '已复制 ✓',
    }),
  );

  const copyBtn = document.getElementById('inst-copy-btn');
  copyBtn.addEventListener('click', () =>
    triggerCopyButton(copyBtn, buildInstallCommand(), {
      textMode: true,
      idleLabel: '复制命令',
      copiedLabel: '已复制 ✓',
    }),
  );

  const cloneCopyBtn = document.getElementById('clone-copy-btn');
  cloneCopyBtn?.addEventListener('click', () =>
    triggerCopyButton(cloneCopyBtn, REPO_INFO.cloneCmd, {
      textMode: true,
      idleLabel: '复制克隆命令',
      copiedLabel: '已复制 ✓',
    }),
  );

  // Section 9 verification commands copy buttons
  document.querySelectorAll('.spec-copy-btn').forEach((btn) => {
    btn.addEventListener('click', () =>
      triggerCopyButton(btn, btn.dataset.copy || '', {
        textMode: true,
        idleLabel: '复制',
        copiedLabel: '已复制 ✓',
      }),
    );
  });

  renderInstallBuilder();
}

// ---------- Native <dialog> Command Palette (Ctrl/Cmd + K) ----------
function initCommandPalette() {
  const dialog = document.getElementById('cmd-palette');
  const openBtn = document.getElementById('open-palette');
  const input = document.getElementById('palette-input');
  const listEl = document.getElementById('palette-list');
  if (!dialog || !input || !listEl) return;

  const actions = [
    ...SKILLS.map((s) => ({
      title: `/${s.id}`,
      sub: s.title,
      run: () => {
        cmdFilter = 'all';
        cmdQuery = '';
        selectedCmdId = s.id;
        document.getElementById('cmd-search').value = '';
        renderCmdTabs();
        renderCommands();
        document.getElementById('commands').scrollIntoView({ behavior: 'smooth' });
      },
    })),
    { title: '#workflow', sub: '跳到五条动线体验', run: () => document.getElementById('workflow').scrollIntoView({ behavior: 'smooth' }) },
    { title: '#archive', sub: '查看 .baili/ 4 份档案', run: () => document.getElementById('archive').scrollIntoView({ behavior: 'smooth' }) },
    { title: '#ux-lab', sub: '进入 baili-ux 交互实验室', run: () => document.getElementById('ux-lab').scrollIntoView({ behavior: 'smooth' }) },
    { title: '#install', sub: '生成 23 平台安装命令', run: () => document.getElementById('install').scrollIntoView({ behavior: 'smooth' }) },
    { title: 'theme', sub: '切换明暗主题（45° 斜扫）', run: () => toggleTheme(document.getElementById('theme-toggle'), true) },
  ];

  let filtered = [...actions];
  let idx = 0;
  let lastTrigger = null;

  const render = () => {
    const q = input.value.trim().toLowerCase();
    filtered = actions.filter((a) => !q || `${a.title} ${a.sub}`.toLowerCase().includes(q));
    if (idx >= filtered.length) idx = 0;

    if (!filtered.length) {
      listEl.replaceChildren(el('div', { class: 'empty-state', style: 'border: 0;', text: '没有匹配项' }));
      return;
    }

    listEl.replaceChildren(
      ...filtered.map((a, i) =>
        el('button', {
          type: 'button',
          role: 'option',
          class: `palette-item${i === idx ? ' is-selected' : ''}`,
          'aria-selected': String(i === idx),
          onmouseenter: () => {
            idx = i;
            render();
          },
          onclick: () => {
            dialog.close();
            a.run();
          },
        }, [el('strong', { text: a.title }), el('span', { text: a.sub })]),
      ),
    );
    const activeNode = listEl.querySelector('.is-selected');
    activeNode?.scrollIntoView({ block: 'nearest' });
  };

  const open = (trigger) => {
    lastTrigger = trigger || document.activeElement;
    input.value = '';
    idx = 0;
    render();
    if (!dialog.open) dialog.showModal();
    input.focus();
  };

  openBtn?.addEventListener('click', () => open(openBtn));

  dialog.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  });

  // Backdrop click-outside fallback for older engines without closedby="any"
  let pressedOutside = false;
  const isOutside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e)) dialog.close();
    pressedOutside = false;
  });

  input.addEventListener('input', () => {
    idx = 0;
    render();
  });

  input.addEventListener('keydown', (e) => {
    if (isImeComposing(e)) return;
    if (e.key === 'ArrowDown' && filtered.length) {
      e.preventDefault();
      idx = (idx + 1) % filtered.length;
      render();
    } else if (e.key === 'ArrowUp' && filtered.length) {
      e.preventDefault();
      idx = (idx - 1 + filtered.length) % filtered.length;
      render();
    } else if (e.key === 'Enter' && filtered.length) {
      e.preventDefault();
      const chosen = filtered[idx];
      dialog.close();
      chosen.run();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (isImeComposing(e)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else open(document.activeElement);
    }
  });
}

// ---------- Boot ----------
syncThemeIcons();
document.getElementById('theme-toggle').addEventListener('click', (e) => toggleTheme(e, true));
initMobileMenu();
initRouterAndPlayhead();
initCommandExplorer();
initArchiveSection();
initGuardrails();
initDagSimulator();
initUxPlayground();
initInstallBuilder();
initCommandPalette();
