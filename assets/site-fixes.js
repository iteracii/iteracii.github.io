(() => {
  'use strict';
  const image = document.getElementById('approach-image');
  const animations = [
    'approach-discover.json',
    'approach-stratigize.json',
    'approach-structure.json',
    'approach-create.json',
    'approach-launch.json'
  ];
  let active = -1;
  let animation = null;
  window.granApproachShow = index => {
    if (!image || !animations[index] || !window.bodymovin || (index === active && animation)) return;
    active = index;
    if (window.gsap) gsap.killTweensOf(image);
    if (animation) animation.destroy();
    image.replaceChildren();
    animation = window.bodymovin.loadAnimation({
      container: image,
      path: '/assets/themes/edge/animationData/' + animations[index],
      renderer: 'svg',
      loop: true,
      autoplay: true
    });
    image.style.opacity = '1';
    image.style.transform = 'none';
    image.classList.remove('approach-create');
    document.querySelectorAll('.section-our-approach .number-wrapper .animated text').forEach(el => { el.textContent = String(index + 1).padStart(2, '0'); });
  };
  window.granApproachShow(0);
  const header = document.querySelector('.header');
  if (!header) return;
  const casePage = document.querySelector('.single-project-page');
  if (!casePage) return;
  document.body.classList.add('case-scroll-managed');
  const arrows = [...casePage.querySelectorAll('.prev-project, .next-project')];
  const sections = [...casePage.querySelectorAll('section')];
  let bounds = [];
  let headerMid = 0;
  let pending = false;
  function measure() {
    headerMid = header.getBoundingClientRect().height / 2;
    bounds = sections.map(el => {
      const rect = el.getBoundingClientRect();
      const color = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      const dark = el.matches('.section-project-about, .section-single-illustration:not(.gifted-middle)') ||
        (color && color.length >= 3 && (color.length < 4 || +color[3] > 0.5) && color.slice(0, 3).map(Number).reduce((a, b) => a + b) < 240);
      return {top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY, dark: !!dark};
    });
    update();
  }
  function update() {
    pending = false;
    const y = window.scrollY;
    const section = bounds.find(item => item.top <= y + headerMid && item.bottom > y + headerMid);
    const dark = !!(section && section.dark);
    if (header.classList.contains('case-dark') !== dark) header.classList.toggle('case-dark', dark);
    if (header.classList.contains('case-light') === dark) header.classList.toggle('case-light', !dark);
    arrows.forEach(el => {
      const link = el.querySelector('a[href]');
      const visible = !!link && y > 80 && !header.classList.contains('active');
      el.classList.toggle('case-arrow-visible', visible);
      el.setAttribute('aria-hidden', String(!visible));
      if (link) {
        link.tabIndex = visible ? 0 : -1;
        link.setAttribute('aria-label', el.classList.contains('prev-project') ? 'Предыдущий проект' : 'Следующий проект');
      }
    });
  }
  window.addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }, {passive: true});
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  new ResizeObserver(measure).observe(casePage);
  new MutationObserver(update).observe(header, {attributes: true, attributeFilter: ['class']});
  measure();
})();

(() => {
  const wrap = document.querySelector('.menu-wrapper'), lang = document.querySelector('.gran-lang-item');
  const acts = document.querySelector('.header-actions'), soc = wrap && wrap.querySelector('.gran-messengers-dark');
  if (!wrap || !lang || !acts || !soc) return;
  const mq = matchMedia('(max-width: 1024px)');
  const place = () => mq.matches
    ? (soc.after(lang), lang.classList.add('gran-lang-mobile-bottom'))
    : (acts.appendChild(lang), lang.classList.remove('gran-lang-mobile-bottom'));
  place(); mq.addEventListener('change', place);
})();
