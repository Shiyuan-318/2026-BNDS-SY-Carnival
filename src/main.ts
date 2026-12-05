import './styles.css';

/**
 * 校园狂欢节活动单 · 页面交互脚本
 * 入场动画 / 顶栏与导航高亮 / 视差 / 分类筛选 / 12.31 当天“进行中”提示
 */

/* ------------------------------------------------------------------
 * 1. 滚动入场动画（data-delay → CSS 变量 --delay）
 * ------------------------------------------------------------------ */

const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      const delay = Number(el.dataset.delay ?? 0);
      el.style.setProperty('--delay', `${delay}ms`);
      el.classList.add('is-visible');
      revealObserver.unobserve(el);
    }
  },
  { threshold: 0.1, rootMargin: '0px 0px -48px 0px' },
);

revealEls.forEach((el) => revealObserver.observe(el));

/* ------------------------------------------------------------------
 * 2. 顶栏状态 + Hero 视差 + 导航高亮（单个 rAF 节流滚动处理）
 * ------------------------------------------------------------------ */

const header = document.querySelector<HTMLElement>('.site-header');
const heroDecor = document.querySelector<HTMLElement>('.hero-decor');
const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav-link[data-nav]');
const trackedSections = Array.from(
  document.querySelectorAll<HTMLElement>('#opening, #activities, #recommend'),
);

function setActiveNav(id: string): void {
  navLinks.forEach((link) => {
    link.classList.toggle('is-active', link.dataset.nav === id);
  });
}

function onScrollFrame(): void {
  const y = window.scrollY;

  if (header) {
    header.classList.toggle('is-scrolled', y > 8);
  }

  if (heroDecor && y < 900) {
    heroDecor.style.transform = `translate3d(0, ${Math.round(y * 0.2)}px, 0)`;
  }

  // 当前所在区块：取最后一个顶部已越过视口 45% 线的 section
  const trigger = y + window.innerHeight * 0.45;
  let active = '';
  for (const section of trackedSections) {
    if (section.offsetTop <= trigger) active = section.id;
  }
  setActiveNav(active);
}

let scrollTicking = false;

function onScroll(): void {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(() => {
    scrollTicking = false;
    onScrollFrame();
  });
}

onScrollFrame();
window.addEventListener('scroll', onScroll, { passive: true });

/* ------------------------------------------------------------------
 * 3. 活动分类筛选（带交错入场动效）
 * ------------------------------------------------------------------ */

const filterChips = document.querySelectorAll<HTMLButtonElement>('.filter-chip');
const activityCards = document.querySelectorAll<HTMLElement>('.activity-card');

function applyFilter(filter: string): void {
  let index = 0;
  activityCards.forEach((card) => {
    const match = filter === 'all' || card.dataset.cat === filter;
    if (!match) {
      card.classList.add('is-hidden');
      card.classList.remove('is-entering');
      return;
    }
    card.classList.remove('is-hidden');
    card.style.setProperty('--i', String(index));
    index += 1;
    // 重启动画：移除类 → 强制回流 → 重新添加
    card.classList.remove('is-entering');
    void card.offsetWidth;
    card.classList.add('is-entering');
  });
}

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    filterChips.forEach((other) => other.classList.toggle('is-active', other === chip));
    applyFilter(chip.dataset.filter ?? 'all');
  });
});

/* ------------------------------------------------------------------
 * 4. 仅 12.31 当天：给正在进行的活动点亮“进行中”徽章
 * ------------------------------------------------------------------ */

interface TimeRange {
  start: number; // 当天分钟数
  end: number;
}

const TIME_PATTERN = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/;

function parseRange(text: string): TimeRange | null {
  const match = TIME_PATTERN.exec(text);
  if (!match) return null;
  const [, sh, sm, eh, em] = match;
  const start = Number(sh) * 60 + Number(sm);
  const end = Number(eh) * 60 + Number(em);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return { start, end };
}

function markLiveActivities(now: Date): void {
  const isDec31 = now.getMonth() === 11 && now.getDate() === 31;
  if (!isDec31) return;

  const minutesNow = now.getHours() * 60 + now.getMinutes();

  activityCards.forEach((card) => {
    const pills = card.querySelectorAll<HTMLElement>('.time-pill');
    const isLive = Array.from(pills).some((pill) => {
      const range = parseRange(pill.textContent ?? '');
      return range !== null && minutesNow >= range.start && minutesNow < range.end;
    });
    if (!isLive) return;

    card.classList.add('is-live');
    const badge = document.createElement('span');
    badge.className = 'live-badge';
    badge.innerHTML =
      '<svg class="icon" aria-hidden="true"><use href="#i-flame"></use></svg>进行中';
    card.appendChild(badge);
  });
}

markLiveActivities(new Date());
