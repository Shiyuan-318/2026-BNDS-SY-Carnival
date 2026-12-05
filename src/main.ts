import './styles.css';
import {
  ACTIVITIES,
  PLACES,
  CATEGORIES,
  type Activity,
  isLive,
  parseTimeText,
  minutesOfDay,
  formatClock,
  isCarnivalDay,
  nextStartMinutes,
} from './data';

/**
 * 校园狂欢节活动单 · 页面交互脚本
 * 页面路由：body[data-page] = home | places
 */

const page = document.body.dataset.page ?? '';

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
      el.style.setProperty('--delay', `${delay}ms`);
      el.classList.add('is-visible');
      revealObserver.unobserve(el);
    }
  },
  { threshold: 0.1, rootMargin: '0px 0px -48px 0px' },
);

revealEls.forEach((el) => revealObserver.observe(el));

/* ------------------------------------------------------------------
 * 2. 顶栏状态 + 导航高亮（单 rAF 节流滚动处理）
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

  if (page !== 'home' || trackedSections.length === 0) return;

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
 * 3. “场馆活动”下拉菜单
 * ------------------------------------------------------------------ */

const drop = document.querySelector<HTMLElement>('[data-drop]');
const dropBtn = drop?.querySelector<HTMLButtonElement>('.drop-btn');

function closeDrop(): void {
  drop?.classList.remove('is-open');
  dropBtn?.setAttribute('aria-expanded', 'false');
}

dropBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = drop?.classList.toggle('is-open') ?? false;
  dropBtn.setAttribute('aria-expanded', String(open));
});

document.addEventListener('click', (event) => {
  if (drop && !drop.contains(event.target as Node)) closeDrop();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDrop();
});

drop?.querySelectorAll('.drop-link').forEach((link) => {
  link.addEventListener('click', () => closeDrop());
});

/* ------------------------------------------------------------------
 * 4. 活动卡片渲染（场馆页）
 * ------------------------------------------------------------------ */

function activityCardHTML(activity: Activity, minutes: number | null): string {
  const live = minutes !== null && isLive(activity, minutes);
  const times = activity.times.length
    ? activity.times.map((t) => `<span class="time-pill">${t}</span>`).join('')
    : '<span class="time-pill time-pill--soft">时间地点以现场公布为准</span>';
  const place = activity.place
    ? `<p class="card-place"><svg class="icon icon-sm" aria-hidden="true"><use href="./icons.svg#i-pin"></use></svg>${activity.place}</p>`
    : '';
  const desc = activity.desc ? `<p class="card-desc">${activity.desc}</p>` : '';
  const badge = live
    ? '<span class="live-badge"><svg class="icon" aria-hidden="true"><use href="./icons.svg#i-flame"></use></svg>进行中</span>'
    : '';
  return `<article class="activity-card cat-${activity.cat}${live ? ' is-live' : ''}">
    <div class="card-top">
      <span class="card-icon"><svg class="icon" aria-hidden="true"><use href="./icons.svg#${activity.icon}"></use></svg></span>
      <span class="card-tag">${CATEGORIES[activity.cat]}</span>
    </div>
    <h3 class="card-title">${activity.name}</h3>
    <div class="card-times">${times}</div>
    ${place}${desc}${badge}
  </article>`;
}

function liveCount(activities: Activity[], minutes: number): number {
  return activities.filter((a) => isLive(a, minutes)).length;
}

/* ------------------------------------------------------------------
 * 5. 首页：当前正在进行的活动
 * ------------------------------------------------------------------ */

const nowTime = document.getElementById('now-time');
const nowState = document.getElementById('now-state');
const nowBody = document.getElementById('now-body');
const previewBtns = document.querySelectorAll<HTMLButtonElement>('.preview-btn');

let previewMinutes: number | null = null;

function daysUntilCarnival(now: Date): number {
  const year =
    now.getMonth() === 11 && now.getDate() > 31 ? now.getFullYear() + 1 : now.getFullYear();
  const target = new Date(year, 11, 31);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function nowItemHTML(activity: Activity): string {
  const times = activity.times.length ? activity.times.join(' / ') : '时间地点以现场公布为准';
  const place = activity.place || '地点以现场公布为准';
  return `<div class="now-item cat-${activity.cat}">
    <span class="now-item-icon"><svg class="icon" aria-hidden="true"><use href="./icons.svg#${activity.icon}"></use></svg></span>
    <div class="now-item-body">
      <b>${activity.name}</b>
      <i>${times} · ${place}</i>
    </div>
    <span class="now-live-tag"><svg class="icon" aria-hidden="true"><use href="./icons.svg#i-flame"></use></svg>进行中</span>
  </div>`;
}

function renderNow(minutes: number, isPreview: boolean, now: Date): void {
  if (!nowTime || !nowState || !nowBody) return;

  nowTime.textContent = formatClock(minutes);
  nowState.textContent = isPreview
    ? '预览模式'
    : isCarnivalDay(now)
      ? '狂欢节当天'
      : `距狂欢节还有 ${daysUntilCarnival(now)} 天`;

  const live = ACTIVITIES.filter((a) => isLive(a, minutes));
  if (live.length > 0) {
    nowBody.innerHTML = `<div class="now-list">${live.map(nowItemHTML).join('')}</div>`;
    return;
  }

  const next = nextStartMinutes(minutes);
  let tip: string;
  if (minutes < 480) {
    tip = '狂欢节还没开始，上午 8:00 开幕式见！';
  } else if (next) {
    tip = `当前时段暂无排片，下一场：<b>${next.activity.name}</b> ${formatClock(next.start)} 开始`;
  } else {
    tip = '上午的活动已经全部结束——13:00 狂欢节落幕，我们明年再见！';
  }
  nowBody.innerHTML = `<p class="now-empty-tip">${tip}</p>`;
}

if (page === 'home' && nowTime && nowState && nowBody) {
  const tick = (): void => {
    const now = new Date();
    renderNow(previewMinutes ?? minutesOfDay(now), previewMinutes !== null, now);
  };

  tick();
  window.setInterval(() => {
    if (previewMinutes === null) tick();
  }, 30000);

  previewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const minutes = Number(btn.dataset.min);
      if (previewMinutes === minutes) {
        previewMinutes = null;
        btn.classList.remove('is-active');
      } else {
        previewMinutes = minutes;
        previewBtns.forEach((other) =>
          other.classList.toggle('is-active', other === btn),
        );
      }
      tick();
    });
  });
}

/* ------------------------------------------------------------------
 * 6. 首页：活动分类筛选（带交错入场动效）
 * ------------------------------------------------------------------ */

const filterChips = document.querySelectorAll<HTMLButtonElement>('.filter-chip');
const activityCards = document.querySelectorAll<HTMLElement>('#activity-grid .activity-card');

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
    card.classList.remove('is-entering');
    void card.offsetWidth;
    card.classList.add('is-entering');
  });
}

if (page === 'home') {
  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filterChips.forEach((other) => other.classList.toggle('is-active', other === chip));
      applyFilter(chip.dataset.filter ?? 'all');
    });
  });
}

/* ------------------------------------------------------------------
 * 7. 首页：仅 12.31 当天给静态卡片点亮“进行中”徽章
 * ------------------------------------------------------------------ */

function markLiveCards(): void {
  const now = new Date();
  if (!isCarnivalDay(now)) return;
  const minutes = minutesOfDay(now);

  activityCards.forEach((card) => {
    const pills = card.querySelectorAll<HTMLElement>('.time-pill');
    const isCardLive = Array.from(pills).some((pill) => {
      const range = parseTimeText(pill.textContent ?? '');
      return range !== null && minutes >= range.start && minutes < range.end;
    });
    if (!isCardLive) return;

    card.classList.add('is-live');
    const badge = document.createElement('span');
    badge.className = 'live-badge';
    badge.innerHTML =
      '<svg class="icon" aria-hidden="true"><use href="./icons.svg#i-flame"></use></svg>进行中';
    card.appendChild(badge);
  });
}

if (page === 'home') markLiveCards();

/* ------------------------------------------------------------------
 * 8. 场馆页：hash 路由渲染
 * ------------------------------------------------------------------ */

const placeTitle = document.getElementById('place-title');
const placeNote = document.getElementById('place-note');
const placeGrid = document.getElementById('place-grid');
const placeStatus = document.getElementById('place-status');
const placeChips = document.querySelectorAll<HTMLAnchorElement>('#place-chips .place-chip');
const placePrev = document.getElementById('place-prev') as HTMLAnchorElement | null;
const placeNext = document.getElementById('place-next') as HTMLAnchorElement | null;

function renderPlace(slug: string): void {
  if (!placeTitle || !placeNote || !placeGrid || !placeStatus) return;

  const index = Math.max(
    0,
    PLACES.findIndex((p) => p.slug === slug),
  );
  const place = PLACES[index];

  document.title = `${place.name} · 场馆活动 · 校园狂欢节活动单 · 十一顺义学校 2026`;
  placeTitle.textContent = place.name;
  placeNote.textContent = place.note;

  placeChips.forEach((chip) => {
    chip.classList.toggle('is-active', chip.dataset.slug === place.slug);
  });

  if (placePrev) placePrev.href = `#${PLACES[(index - 1 + PLACES.length) % PLACES.length].slug}`;
  if (placeNext) placeNext.href = `#${PLACES[(index + 1) % PLACES.length].slug}`;

  const related = ACTIVITIES.filter((a) => a.places.includes(place.slug));
  const own = related.filter((a) => a.places.length === 1);
  const campusWide = related.filter((a) => a.places.length > 1);
  const ordered = [...own, ...campusWide];

  const now = new Date();
  const minutes = minutesOfDay(now);
  const carnival = isCarnivalDay(now);

  placeGrid.innerHTML = ordered
    .map((a) => activityCardHTML(a, carnival ? minutes : null))
    .join('');

  if (own.length === 0) {
    placeStatus.innerHTML =
      '<p class="place-status-tip">该场馆暂无专属活动，以下全校园活动照常覆盖此处。</p>';
  } else if (carnival) {
    const live = liveCount(own, minutes);
    placeStatus.innerHTML =
      live > 0
        ? `<p class="place-status-tip is-live"><svg class="icon icon-sm" aria-hidden="true"><use href="./icons.svg#i-flame"></use></svg>此刻这里共有 ${live} 个活动正在进行</p>`
        : '<p class="place-status-tip">当前时段这里没有进行中的专属活动，可以逛逛全校园活动。</p>';
  } else {
    placeStatus.innerHTML = `<p class="place-status-tip">以下为该场馆的活动安排，共 ${own.length} 个专属活动。12.31 当天，正在进行的活动会在这里亮起。</p>`;
  }
}

if (page === 'places' && placeGrid) {
  window.addEventListener('hashchange', () => {
    renderPlace(location.hash.slice(1) || PLACES[0].slug);
  });
  renderPlace(location.hash.slice(1) || PLACES[0].slug);
}
