import './styles.css';

const projects = [
  { name: 'Sy OS NEXT', href: './next.html', key: 'next' },
  { name: 'Sy OS', href: './sy-os.html', key: 'sy-os' },
  { name: 'Sy OS for Pad', href: './pad.html', key: 'pad' },
  { name: 'Sy OS Lite', href: './lite.html', key: 'lite' },
  { name: 'Sy OS Vision', href: './vision.html', key: 'vision' },
  { name: 'Open Sy OS', href: './open.html', key: 'open' },
];

const pageKey = document.body.dataset.page ?? '';
const projectKeys = new Set(projects.map((project) => project.key));

const navItems = [
  { label: 'NEXT', href: './next.html', key: 'next' },
  { label: '系统家族', href: './index.html#systems', key: 'systems' },
  { label: '下载', href: './downloads.html', key: 'downloads' },
  { label: '作者', href: './about.html', key: 'about' },
];

function navClass(key: string): string {
  const active = key === pageKey || (key === 'systems' && projectKeys.has(pageKey) && pageKey !== 'next');
  return active ? 'nav-link is-active' : 'nav-link';
}

function navCurrent(key: string): string {
  return key === pageKey ? ' aria-current="page"' : '';
}

const headerTarget = document.querySelector<HTMLElement>('[data-site-header]');
if (headerTarget) {
  headerTarget.innerHTML = `
    <a class="skip-link" href="#main-content">跳至主要内容</a>
    <nav class="nav" data-header aria-label="主导航">
      <div class="nav-container">
        <a class="nav-logo" href="./index.html" aria-label="Sy OS 首页">
          <img class="nav-logo-img" src="./assets/sy-os-logo.jpeg" alt="" width="32" height="32">
          <span>Sy OS</span>
        </a>
        <ul class="nav-links" id="site-menu">
          ${navItems.map((item) => `<li><a class="${navClass(item.key)}" href="${item.href}"${navCurrent(item.key)}>${item.label}</a></li>`).join('')}
        </ul>
        <button class="nav-toggle" type="button" data-menu-toggle aria-label="菜单" aria-expanded="false" aria-controls="site-menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  `;
}

const nav = document.querySelector<HTMLElement>('.nav');
const navLinks = document.querySelector<HTMLElement>('.nav-links');
const navToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
let menuCloseTimer = 0;

function updateNavState(): void {
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 8);
}

updateNavState();
window.addEventListener('scroll', updateNavState, { passive: true });
window.addEventListener('resize', updateNavState, { passive: true });

function openMenu(): void {
  if (!nav || !navToggle || !navLinks) return;
  window.clearTimeout(menuCloseTimer);
  nav.classList.add('menu-open');
  navToggle.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => navLinks.classList.add('is-shown'));
  });
}

function closeMenu(returnFocus = false): void {
  if (!nav || !navToggle || !navLinks) return;
  navLinks.classList.remove('is-shown');
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
  window.clearTimeout(menuCloseTimer);
  menuCloseTimer = window.setTimeout(() => nav.classList.remove('menu-open'), 450);
  if (returnFocus) navToggle.focus();
}

navToggle?.addEventListener('click', (event) => {
  event.stopPropagation();
  if (nav?.classList.contains('menu-open') && navLinks?.classList.contains('is-shown')) {
    closeMenu();
  } else {
    openMenu();
  }
});

navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => closeMenu());
});

document.addEventListener('click', (event) => {
  if (nav?.classList.contains('menu-open') && !nav.contains(event.target as Node)) {
    closeMenu();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navToggle?.getAttribute('aria-expanded') === 'true') {
    closeMenu(true);
  }
});

window.matchMedia('(min-width: 769px)').addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});

initLiquidGlass();

const footerTarget = document.querySelector<HTMLElement>('[data-site-footer]');
if (footerTarget) {
  footerTarget.innerHTML = `
    <footer class="site-footer">
      <div class="shell footer-grid">
        <div class="footer-brand">
          <a class="brand" href="./index.html">
            <img class="brand-mark" src="./assets/sy-os-logo.jpeg" alt="" width="36" height="36" loading="lazy">
            <span>Sy OS</span>
          </a>
          <p>从 Scratch 的想象，到 64 位系统的实践。</p>
          <p class="footer-note">由 Shiyuan 创建与维护。</p>
        </div>
        <div class="footer-column">
          <p class="footer-title">项目</p>
          ${projects.slice(0, 3).map((project) => `<a href="${project.href}">${project.name}</a>`).join('')}
        </div>
        <div class="footer-column">
          <p class="footer-title">更多</p>
          ${projects.slice(3).map((project) => `<a href="${project.href}">${project.name}</a>`).join('')}
        </div>
        <div class="footer-column">
          <p class="footer-title">资源</p>
          <a href="./downloads.html">下载与体验</a>
          <a href="https://github.com/Shiyuan-318/Open-Sy-OS" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="./about.html">关于 Shiyuan</a>
        </div>
      </div>
      <div class="shell footer-bottom">
        <span>© <span data-current-year></span> Sy OS. All rights reserved.</span>
        <span>HTML / TypeScript / CSS</span>
      </div>
    </footer>
  `;
}

document.querySelectorAll<HTMLElement>('[data-current-year]').forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const filterButtons = document.querySelectorAll<HTMLButtonElement>('[data-download-filter]');
const downloadCards = document.querySelectorAll<HTMLElement>('[data-download-card]');
const downloadStatus = document.querySelector<HTMLElement>('[data-download-status]');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.downloadFilter ?? 'all';
    let visibleCount = 0;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    downloadCards.forEach((card) => {
      const categories = (card.dataset.category ?? '').split(' ');
      const visible = filter === 'all' || categories.includes(filter);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (downloadStatus) downloadStatus.textContent = `当前显示 ${visibleCount} 个获取入口`;
  });
});

const revealElements = document.querySelectorAll<HTMLElement>('[data-reveal]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  revealElements.forEach((element) => {
    const delay = Number(element.dataset.delay ?? 0);
    element.style.transitionDelay = `${Math.min(delay, 240)}ms`;
    observer.observe(element);
  });
}

function initLiquidGlass(): void {
  const navElement = document.querySelector<HTMLElement>('.nav');
  if (!navElement) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const P = {
    blur: 10,
    sat: 165,
    refractHeight: 29,
    refractAmount: 76,
    hlWidth: 1,
    hlAngle: 45,
    hlFalloff: 1,
    menuBlur: 24,
    menuSat: 175,
    menuRefractHeight: 18,
    menuRefractAmount: 44,
    menuHlWidth: 1,
  };

  const svgBackdropOk = (() => {
    if (!(window.CSS && CSS.supports)) return false;
    if (
      !CSS.supports('backdrop-filter', 'blur(1px)') &&
      !CSS.supports('-webkit-backdrop-filter', 'blur(1px)')
    ) {
      return false;
    }
    return CSS.supports('backdrop-filter', 'url(#a)');
  })();

  function sdRoundedRect(x: number, y: number, hw: number, hh: number, r: number): number {
    const cx = Math.abs(x) - (hw - r);
    const cy = Math.abs(y) - (hh - r);
    const mx = Math.max(cx, 0);
    const my = Math.max(cy, 0);
    return Math.sqrt(mx * mx + my * my) - r + Math.min(Math.max(cx, cy), 0);
  }

  function gradSdRoundedRect(x: number, y: number, hw: number, hh: number, r: number): [number, number] {
    const cx = Math.abs(x) - (hw - r);
    const cy = Math.abs(y) - (hh - r);
    const sx = x < 0 ? -1 : 1;
    const sy = y < 0 ? -1 : 1;
    if (cx >= 0 || cy >= 0) {
      const mx = Math.max(cx, 0);
      const my = Math.max(cy, 0);
      const length = Math.sqrt(mx * mx + my * my) || 1;
      return [(sx * mx) / length, (sy * my) / length];
    }
    const gx = cy <= cx ? 1 : 0;
    return [sx * gx, sy * (1 - gx)];
  }

  function circleMap(x: number): number {
    return 1 - Math.sqrt(Math.max(0, 1 - x * x));
  }

  const cache: Record<string, string> = {};
  const cacheKeys: string[] = [];

  function cached(key: string, make: () => string): string {
    if (cache[key]) return cache[key];
    const url = make();
    cache[key] = url;
    cacheKeys.push(key);
    while (cacheKeys.length > 60) {
      delete cache[cacheKeys.shift() as string];
    }
    return url;
  }

  function buildLensMap(w: number, h: number, radius: number, height: number, amount: number): string {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const hw = w / 2;
    const hh = h / 2;
    const gradRadius = Math.min(radius * 1.5, Math.min(hw, hh));

    for (let py = 0; py < h; py += 1) {
      for (let px = 0; px < w; px += 1) {
        const x = px + 0.5 - hw;
        const y = py + 0.5 - hh;
        const dist = -sdRoundedRect(x, y, hw, hh, radius);
        let dx = 0;
        let dy = 0;
        if (dist < height && dist > 0) {
          const d = circleMap(1 - dist / height) * amount;
          const g = gradSdRoundedRect(x, y, hw, hh, gradRadius);
          const gl = Math.sqrt(g[0] * g[0] + g[1] * g[1]) || 1;
          dx = ((g[0] / gl) * d) / amount;
          dy = ((g[1] / gl) * d) / amount;
        }
        const i = (py * w + px) * 4;
        data[i] = Math.max(0, Math.min(255, Math.round(128 + dx * 127)));
        data[i + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 127)));
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }

  function buildHighlightMap(
    w: number,
    h: number,
    radius: number,
    ring: number,
    angleDeg: number,
    falloff: number,
  ): string {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const hw = w / 2;
    const hh = h / 2;
    const gradRadius = Math.min(radius * 1.5, Math.min(hw, hh));
    const blur = ring / 2;
    const rad = (angleDeg * Math.PI) / 180;
    const nx = Math.cos(rad);
    const ny = Math.sin(rad);

    for (let py = 0; py < h; py += 1) {
      for (let px = 0; px < w; px += 1) {
        const x = px + 0.5 - hw;
        const y = py + 0.5 - hh;
        const dist = -sdRoundedRect(x, y, hw, hh, radius);
        let alpha = 0;
        if (dist > -blur) {
          const t = (ring + blur - dist) / (2 * blur);
          alpha = t < 0 ? 0 : t > 1 ? 1 : t;
          if (dist < blur) {
            alpha *= Math.max(0, (dist + blur) / (2 * blur));
          }
          const g = gradSdRoundedRect(x, y, hw, hh, gradRadius);
          const gl = Math.sqrt(g[0] * g[0] + g[1] * g[1]) || 1;
          const d = (g[0] / gl) * nx + (g[1] / gl) * ny;
          alpha *= Math.pow(Math.abs(d), falloff);
        }
        const i = (py * w + px) * 4;
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
        data[i + 3] = Math.max(0, Math.min(255, Math.round(alpha * 255)));
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL();
  }

  interface FilterParts {
    feImage: SVGFEImageElement;
    feDisp: SVGFEDisplacementMapElement;
  }

  let svgHost: SVGSVGElement | null = null;

  function ensureFilter(id: string): FilterParts {
    if (!svgHost) {
      svgHost = document.createElementNS(SVG_NS, 'svg') as SVGSVGElement;
      svgHost.setAttribute('aria-hidden', 'true');
      svgHost.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      document.body.appendChild(svgHost);
    }
    const host = svgHost;
    const existing = host.querySelector<SVGFilterElement>(`#${id}`);
    if (existing) {
      return {
        feImage: existing.querySelector('feImage') as SVGFEImageElement,
        feDisp: existing.querySelector('feDisplacementMap') as SVGFEDisplacementMapElement,
      };
    }
    const filter = document.createElementNS(SVG_NS, 'filter');
    filter.setAttribute('id', id);
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    filter.setAttribute('x', '0');
    filter.setAttribute('y', '0');
    filter.setAttribute('width', '100%');
    filter.setAttribute('height', '100%');
    filter.setAttribute('primitiveUnits', 'userSpaceOnUse');

    const feImage = document.createElementNS(SVG_NS, 'feImage') as SVGFEImageElement;
    feImage.setAttribute('result', 'dmap');
    feImage.setAttribute('preserveAspectRatio', 'none');
    feImage.setAttribute('x', '0');
    feImage.setAttribute('y', '0');

    const feDisp = document.createElementNS(SVG_NS, 'feDisplacementMap') as SVGFEDisplacementMapElement;
    feDisp.setAttribute('in', 'SourceGraphic');
    feDisp.setAttribute('in2', 'dmap');
    feDisp.setAttribute('xChannelSelector', 'R');
    feDisp.setAttribute('yChannelSelector', 'G');

    filter.appendChild(feImage);
    filter.appendChild(feDisp);
    host.appendChild(filter);
    return { feImage, feDisp };
  }

  function setLensImage(parts: FilterParts, url: string, w: number, h: number, amount: number): void {
    parts.feImage.setAttribute('href', url);
    parts.feImage.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
    parts.feImage.setAttribute('width', String(w));
    parts.feImage.setAttribute('height', String(h));
    parts.feDisp.setAttribute('scale', String(amount));
  }

  let glassElement = navElement.querySelector<HTMLElement>('.nav-glass');
  if (!glassElement) {
    glassElement = document.createElement('div');
    glassElement.className = 'nav-glass';
    glassElement.setAttribute('aria-hidden', 'true');
    glassElement.appendChild(document.createElement('i'));
    const hl = document.createElement('span');
    hl.className = 'lg-highlight';
    glassElement.appendChild(hl);
    navElement.insertBefore(glassElement, navElement.firstChild);
  }
  const glass = glassElement;
  const glassBlur = glass.querySelector<HTMLElement>('i');
  const glassHl = glass.querySelector<HTMLElement>('.lg-highlight');
  if (!glassBlur || !glassHl) return;
  const blurLayer = glassBlur;
  const highlightLayer = glassHl;
  const navRoot = navElement;
  const navFilter = svgBackdropOk ? ensureFilter('syLiquidGlassNav') : null;

  let navKey = '';
  function applyNav(): void {
    const rect = glass.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w < 8 || h < 8) return;

    const qw = Math.max(8, Math.round(w / 4) * 4);
    const qh = Math.max(8, Math.round(h / 2) * 2);
    const rawR = parseFloat(getComputedStyle(glass).borderTopLeftRadius) || 0;
    const r = Math.min(rawR, Math.min(qw, qh) / 2);
    const qr = Math.round(r / 2) * 2;

    const key = `${qw}x${qh}r${qr}`;
    if (key === navKey) return;
    navKey = key;

    highlightLayer.style.backgroundImage = `url(${cached(`hl|${key}`, () => buildHighlightMap(
      qw, qh, qr, P.hlWidth, P.hlAngle, P.hlFalloff,
    ))})`;

    if (navFilter) {
      const height = Math.min(P.refractHeight, Math.max(1, qr || P.refractHeight));
      const amount = P.refractAmount;
      const url = cached(`lens|${key}|${height}|${amount}`, () => buildLensMap(qw, qh, qr, height, amount));
      setLensImage(navFilter, url, qw, qh, amount);
      const bf = `saturate(${P.sat}%) blur(${P.blur}px) url(#syLiquidGlassNav)`;
      blurLayer.style.backdropFilter = bf;
      blurLayer.style.setProperty('-webkit-backdrop-filter', bf);
    }
  }

  const menuPanel = document.querySelector<HTMLElement>('.nav-links');
  let menuFilter: FilterParts | null = null;
  let menuKey = '';

  function applyMenu(): void {
    if (!menuPanel) return;
    if (window.innerWidth > 768 || !navRoot.classList.contains('menu-open')) return;
    const rect = menuPanel.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w < 8 || h < 8) return;

    const qw = Math.max(8, Math.round(w / 4) * 4);
    const qh = Math.max(8, Math.round(h / 4) * 4);
    const rawR = parseFloat(getComputedStyle(menuPanel).borderTopLeftRadius) || 18;
    const qr = Math.round(Math.min(rawR, Math.min(qw, qh) / 2) / 2) * 2;

    const key = `${qw}x${qh}r${qr}`;
    if (key === menuKey) return;
    menuKey = key;

    menuPanel.style.setProperty('--lg-menu-hl', `url(${cached(`mhl|${key}`, () => buildHighlightMap(
      qw, qh, qr, P.menuHlWidth, P.hlAngle, P.hlFalloff,
    ))})`);

    let bf = `saturate(${P.menuSat}%) blur(${P.menuBlur}px)`;
    if (svgBackdropOk) {
      if (!menuFilter) menuFilter = ensureFilter('syLiquidGlassMenu');
      const height = Math.min(P.menuRefractHeight, Math.max(1, qr));
      const amount = P.menuRefractAmount;
      const url = cached(`mlens|${key}|${height}|${amount}`, () => buildLensMap(qw, qh, qr, height, amount));
      setLensImage(menuFilter, url, qw, qh, amount);
      bf += ' url(#syLiquidGlassMenu)';
    }
    menuPanel.style.setProperty('--lg-menu-bf', bf);
  }

  let trackUntil = 0;
  let rafId = 0;

  function tick(): void {
    applyNav();
    applyMenu();
    if (performance.now() < trackUntil) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function track(ms: number): void {
    trackUntil = Math.max(trackUntil, performance.now() + ms);
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  applyNav();
  applyMenu();

  if (window.MutationObserver) {
    new MutationObserver(() => {
      menuKey = '';
      track(700);
    }).observe(navRoot, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('resize', () => {
    navKey = '';
    menuKey = '';
    track(400);
  }, { passive: true });

  if (window.ResizeObserver) {
    new ResizeObserver(() => track(200)).observe(navRoot);
  }
}
