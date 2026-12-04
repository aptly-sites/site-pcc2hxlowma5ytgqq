(() => {
  const reduced = window.hhMotionPreference || matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  for (const section of document.querySelectorAll('[data-review-wall]')) {
    const viewport = section.querySelector('[data-review-viewport]');
    const cards = section.querySelector('[data-review-cards]');
    const toggle = section.querySelector('[data-review-pause]');
    if (!viewport || !cards || !toggle) continue;

    let copy;
    let paused = false;
    let visible = false;
    let frame = 0;
    let previousTime = 0;
    let fraction = 0;

    function tick(time) {
      const period = copy.offsetTop - cards.offsetTop;
      fraction += Math.min(time - previousTime, 64) * .019;
      const step = Math.floor(fraction);
      fraction -= step;
      previousTime = time;
      if (step && period > 0) viewport.scrollTop = (viewport.scrollTop + step) % period;
      frame = requestAnimationFrame(tick);
    }

    function update() {
      cancelAnimationFrame(frame);
      const scrolling = copy && visible && !document.hidden && !viewport.matches(':hover, :focus-within');
      viewport.toggleAttribute('data-review-scrolling', Boolean(scrolling));
      if (!scrolling) return;
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function configure() {
      const overflow = cards.offsetHeight > viewport.clientHeight + 1;
      const available = overflow && !reduced.matches;
      toggle.hidden = !available;
      toggle.textContent = paused ? 'Resume scrolling' : 'Pause scrolling';

      if (available && !paused && !copy) {
        copy = cards.cloneNode(true);
        copy.removeAttribute('data-review-cards');
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id');
        viewport.append(copy);
      } else if ((!available || paused) && copy) {
        const period = copy.offsetTop - cards.offsetTop;
        if (period > 0) viewport.scrollTop %= period;
        copy.remove();
        copy = undefined;
      }
      update();
    }

    section.addEventListener('review-layout', () => {
      copy?.remove();
      copy = undefined;
      configure();
    });
    toggle.addEventListener('click', () => {
      paused = !paused;
      configure();
    });
    for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
      viewport.addEventListener(event, () => queueMicrotask(update));
    }

    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', configure);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(viewport);

    const resize = new ResizeObserver(configure);
    resize.observe(viewport);
    resize.observe(cards);
    configure();
  }
})();
