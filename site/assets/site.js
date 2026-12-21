// Github-Copilot Lab guide: progress checks, 60-minute timer, copy buttons, theme. No dependencies.
(() => {
  const page = document.body.dataset.page;
  const store = {
    get: (key, fallback) => {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set: (key, value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* private mode: progress is not kept */
      }
    },
  };

  /* Progress: lists under a "확인" heading and GFM task lists become checkboxes saved per page. */
  const article = document.querySelector('.markdown');
  const checks = store.get(`hol-check:${page}`, {});
  const boxes = [];
  const lists = [];
  for (const heading of article.querySelectorAll('h2, h3')) {
    if (heading.textContent.replace('#', '').trim() === '확인') {
      let next = heading.nextElementSibling;
      while (next && !/^H[1-3]$/.test(next.tagName)) {
        if (next.tagName === 'UL' || next.tagName === 'OL') {
          lists.push(next);
        }
        next = next.nextElementSibling;
      }
    }
  }
  for (const item of article.querySelectorAll('li')) {
    const native = item.querySelector(':scope > input[type="checkbox"]');
    if (!native && !lists.includes(item.parentElement)) {
      continue;
    }
    const key = String(boxes.length);
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = Boolean(checks[key] ?? (native ? native.checked : false));
    native?.remove();
    const text = document.createElement('span');
    text.append(...item.childNodes);
    const label = document.createElement('label');
    label.append(box, text);
    item.replaceChildren(label);
    item.classList.add('check-item');
    box.addEventListener('change', () => {
      checks[key] = box.checked;
      store.set(`hol-check:${page}`, checks);
      updateProgress();
    });
    boxes.push(box);
  }
  if (boxes.length > 0) {
    store.set(`hol-total:${page}`, boxes.length);
  }

  function updateProgress() {
    const done = boxes.length > 0 && boxes.every((box) => box.checked);
    store.set(`hol-done:${page}`, done);
    let count = 0;
    for (const link of document.querySelectorAll('.side a[data-page]')) {
      const isDone = store.get(`hol-done:${link.dataset.page}`, false);
      link.dataset.done = String(Boolean(isDone));
      if (isDone && link.hasAttribute('data-lab')) {
        count += 1;
      }
    }
    const counter = document.querySelector('.side__count');
    if (counter) {
      counter.textContent = String(count);
    }
  }
  updateProgress();

  function revealLinkedDetails() {
    const hash = location.hash.slice(1);
    if (!hash) return;
    const target = [...document.querySelectorAll('details.step-extra[id], details.step-extra [id]')]
      .find((element) => element.id === hash || encodeURIComponent(element.id) === hash);
    const details = target?.closest('details.step-extra');
    if (details) {
      details.open = true;
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealLinkedDetails);
  revealLinkedDetails();

  /* Copy buttons on code blocks. */
  for (const pre of article.querySelectorAll('pre')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = '복사';
    button.addEventListener('click', async () => {
      const text = pre.querySelector('code')?.innerText ?? pre.innerText;
      try {
        await navigator.clipboard.writeText(text.replace(/\n$/, ''));
        button.textContent = '복사됨';
        button.dataset.copied = 'true';
        setTimeout(() => {
          button.textContent = '복사';
          button.dataset.copied = 'false';
        }, 1600);
      } catch {
        button.textContent = '선택해서 복사';
      }
    });
    pre.append(button);
  }

  /* Optional elapsed timer, kept across pages. */
  const timer = document.querySelector('.timer');
  const clock = timer.querySelector('.timer__clock');
  const toggle = timer.querySelector('.timer__toggle');
  const state = () => store.get('hol-timer', { startedAt: null, pausedAt: null, offset: 0 });

  function elapsedMs(current) {
    if (!current.startedAt) {
      return current.offset;
    }
    return (current.pausedAt ?? Date.now()) - current.startedAt + current.offset;
  }

  function paint() {
    const current = state();
    const ms = elapsedMs(current);
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    clock.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const running = Boolean(current.startedAt && !current.pausedAt);
    timer.dataset.state = running ? 'running' : 'paused';
    toggle.textContent = running ? '일시정지' : current.startedAt || current.offset ? '계속' : '시작';
  }

  toggle.addEventListener('click', () => {
    const current = state();
    if (!current.startedAt) {
      store.set('hol-timer', { startedAt: Date.now(), pausedAt: null, offset: current.offset });
    } else if (current.pausedAt) {
      store.set('hol-timer', { startedAt: Date.now(), pausedAt: null, offset: elapsedMs(current) });
    } else {
      store.set('hol-timer', { startedAt: current.startedAt, pausedAt: Date.now(), offset: current.offset });
    }
    paint();
  });
  timer.querySelector('.timer__reset').addEventListener('click', () => {
    store.set('hol-timer', { startedAt: null, pausedAt: null, offset: 0 });
    paint();
  });
  paint();
  setInterval(paint, 1000);
  window.addEventListener('storage', paint);

  /* Theme toggle: system → light → dark. */
  const themeButton = document.querySelector('.theme-toggle');
  themeButton.addEventListener('click', () => {
    const order = ['', 'light', 'dark'];
    const next = order[(order.indexOf(document.documentElement.dataset.theme || '') + 1) % order.length];
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('hol-theme', next);
    } catch {
      /* ignore */
    }
    themeButton.setAttribute('aria-label', next ? `테마: ${next === 'light' ? '밝게' : '어둡게'}` : '테마: 시스템 설정');
  });
})();
