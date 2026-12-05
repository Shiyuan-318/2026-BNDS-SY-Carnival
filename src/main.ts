import './styles.css';

/**
 * 校园狂欢节活动单 · 页面交互脚本
 * —— 入场动画 / 顶栏状态 / 分类筛选 / 12.31 当天“进行中”提示
 */

/* ------------------------------------------------------------------
 * 1. 滚动入场动画
 * ------------------------------------------------------------------ */

const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      const delay = Number(el.dataset.delay ?? 0);
      window.setTimeout(() => el.classList.add('is-visible'), delay);
      revealObserver.unobserve(el);
    }
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
);

revealEls.forEach((el) => revealObserver.observe(el));

/* ------------------------------------------------------------------
 * 2. 顶栏滚动状态
 * ------------------------------------------------------------------ */

const header = document.querySelector<HTMLElement>('.site-header');

function updateHeaderState(): void {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 8);
}

updateHeaderState();
window.addEventListener('scroll', updateHeaderState, { passive: true });

/* ------------------------------------------------------------------
 * 3. 活动分类筛选
 * ------------------------------------------------------------------ */

const filterChips = document.querySelectorAll<HTMLButtonElement>('.filter-chip');
const activityCards = document.querySelectorAll<HTMLElement>('.activity-card');

function applyFilter(filter: string): void {
  activityCards.forEach((card) => {
    const match = filter === 'all' || card.dataset.cat === filter;
    card.classList.toggle('is-hidden', !match);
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
  start: number; // 分钟数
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
    badge.textContent = '🔥 进行中';
    card.appendChild(badge);
  });
}

markLiveActivities(new Date());
