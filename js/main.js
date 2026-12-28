const filters = document.querySelector('.filters');
const projects = document.querySelectorAll('[data-group]');
function filterProjects(group) {
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === group));
  }
  for (const project of projects) {
    project.hidden = group !== 'all' && !project.dataset.group.split(' ').includes(group);
  }
}
filters.hidden = false;
filters.addEventListener('click', event => {
  if (event.target.dataset.filter) filterProjects(event.target.dataset.filter);
});
window.addEventListener('hashchange', () => {
  const project = document.getElementById(location.hash.slice(1));
  if (project?.matches('[data-group][hidden]')) {
    filterProjects('all');
    project.scrollIntoView();
  }
});

const header = document.querySelector('header');
const toggle = document.querySelector('.toggle');
const hero = document.querySelector('.hero');
const motion = document.querySelector('.motion');

function menu(open) {
  header.classList.toggle('open', open);
  toggle.textContent = open ? 'Close' : 'Menu';
  toggle.setAttribute('aria-expanded', open);
}
toggle.onclick = () => menu(!header.classList.contains('open'));
document.addEventListener('click', event => {
  if (event.target !== toggle) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
motion.onclick = () => {
  const paused = hero.classList.toggle('paused');
  document.body.classList.toggle('still', paused);
  motion.textContent = paused ? 'Play motion' : 'Pause motion';
};

for (const screen of document.querySelectorAll('.screen')) {
  const image = screen.querySelector('img');
  const controls = document.createElement('div');
  controls.className = 'thumbs';
  const title = screen.nextElementSibling.querySelector('a').textContent.replace(' ↗', '');
  const sources = [image.src, image.src.replace('.webp', '-detail.webp')];
  sources.forEach((src, i) => {
    const button = document.createElement('button');
    const thumb = new Image();
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.src = src;
    button.append(thumb);
    const label = `${title} ${i ? 'page detail' : 'homepage'}`;
    button.setAttribute('aria-label', `Show ${label}`);
    button.setAttribute('aria-pressed', i === 0);
    button.onclick = () => {
      image.src = src;
      image.alt = label;
      for (const item of controls.children) item.setAttribute('aria-pressed', item === button);
    };
    controls.append(button);
  });
  screen.append(controls);
}

const work = document.querySelector('#works');
const stage = work.querySelector('.stage');
const track = stage.querySelector('.track');
const pin = matchMedia('(min-width:901px) and (min-height:610px) and (prefers-reduced-motion:no-preference)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const tools = document.querySelector('#tools');
for (const list of tools.querySelectorAll('ul')) {
  const band = document.createElement('div');
  band.className = 'skill-band';
  list.replaceWith(band);
  const copy = () => {
    const clone = list.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  };
  band.append(copy(), list, copy());
}
const band = tools.querySelector('.skill-band');
let bandTravel = 0;
const showcase = document.querySelector('.showcase');
const badge = showcase.querySelector('span');
showcase.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reduced.matches) return;
  const rect = showcase.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  badge.style.left = `clamp(94px, ${100*x}%, calc(100% - 94px))`;
  badge.style.top = `clamp(38px, ${100*y}%, calc(100% - 38px))`;
});
showcase.addEventListener('pointerleave', () => {
  badge.style.left = badge.style.top = '';
});
const statement = document.querySelector('.statement p');
const words = statement.textContent.split(' ').map(word => {
  const span = document.createElement('span');
  span.textContent = word + ' ';
  return span;
});
statement.replaceChildren(...words);
const clamp = (value, max) => Math.min(max, Math.max(0, value));
const interlude = document.querySelector('.interlude');
const titles = [...interlude.querySelectorAll('a')];
let distance = 0, stageTop = 65, revealLength = 0;
let previousProgress = -1;

function reveal(progress) {
  if (previousProgress === progress) return;
  previousProgress = progress;
  const ease = t => {
    const x = clamp(t, 1);
    return x * x * (3 - 2 * x);
  };
  const background = ease(progress / .32);
  // Keep the artwork opaque, even if scrolling stops halfway through.
  interlude.style.clipPath = `inset(0 0 0 ${(1 - background) * 100}%)`;
  interlude.style.setProperty('--zoom', 1.5 - .5 * ease(progress / .8));
  interlude.style.pointerEvents = progress > .4 ? 'auto' : 'none';
  track.style.pointerEvents = background === 1 ? 'none' : '';
  titles.forEach((title, i) => {
    const amount = ease((progress - .36 - i * .092) / .17);
    title.style.opacity = amount;
    title.style.transform = `translateY(${(1 - amount) * .7}em)`;
    title.style.pointerEvents = amount > .75 ? 'auto' : 'none';
  });
}

function render() {
  header.classList.toggle('scrolled', scrollY > 50);
  if (bandTravel) {
    const bounds = tools.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < innerHeight) {
      const progress = clamp((innerHeight - bounds.top) / (innerHeight + bounds.height), 1);
      tools.style.setProperty('--drift', `${(progress - .5) * bandTravel}px`);
    }
  }
  const y = statement.getBoundingClientRect().top;
  if (!reduced.matches && y < innerHeight && y > -innerHeight) {
    const progress = (0.82 - y / innerHeight) * 1.4;
    words.forEach((word, i) => {
      word.style.setProperty('--lit', .16 + .84 * clamp((progress * words.length - i) / 8 + .5, 1));
    });
  }
  if (revealLength) {
    const travel = stageTop - work.getBoundingClientRect().top;
    track.style.setProperty('--shift', `${-clamp(travel, distance)}px`);
    reveal(clamp((travel - distance) / revealLength, 1));
  }
}

function layout() {
  work.classList.toggle('pinned', pin.matches);
  const animate = !reduced.matches && !document.body.classList.contains('still');
  tools.classList.toggle('moving', animate);
  // Travel one full list width, even when the band spans a wide display.
  bandTravel = animate ? band.firstElementChild.offsetWidth : 0;
  work.classList.toggle('sequence', animate);
  if (animate && interlude.parentNode !== stage) stage.append(interlude);
  if (!animate && interlude.parentNode === stage) {
    work.after(interlude);
    interlude.removeAttribute('style');
    titles.forEach(title => title.removeAttribute('style'));
    track.style.removeProperty('pointer-events');
  }
  distance = pin.matches ? track.offsetWidth - stage.clientWidth : 0;
  const height = stage.offsetHeight;
  stageTop = pin.matches ? 65 : interlude.offsetHeight + 65 - height;
  stage.style.setProperty('--stage-top', `${stageTop}px`);
  revealLength = animate ? interlude.offsetHeight * 1.55 : 0;
  work.style.height = distance || revealLength ? `${distance + height + revealLength}px` : '';
  previousProgress = -1;
  if (reduced.matches) words.forEach(word => word.style.removeProperty('--lit'));
  render();
}

// Keep keyboard focus on screen as tabbing moves between projects.
track.addEventListener('focusin', event => {
  if (!event.target.matches(':focus-visible')) return;
  if (!distance) {
    if (revealLength && previousProgress > 0) {
      window.scrollTo({top:scrollY + work.getBoundingClientRect().top - stageTop, behavior:'instant'});
    }
    return;
  }
  const item = event.target.closest('article, .intro');
  const offset = item.getBoundingClientRect().left - track.getBoundingClientRect().left;
  const shift = clamp(offset - (stage.clientWidth - item.offsetWidth) / 2, distance);
  window.scrollTo({ top:scrollY + work.getBoundingClientRect().top - 65 + shift, behavior:'instant' });
});
interlude.addEventListener('focusin', event => {
  if (revealLength && event.target.matches(':focus-visible') && previousProgress < .91) {
    window.scrollTo({top:scrollY + work.getBoundingClientRect().top - stageTop + distance + revealLength, behavior:'instant'});
  }
});
motion.addEventListener('click', layout);
new ResizeObserver(layout).observe(track);
window.addEventListener('resize', layout);
window.addEventListener('scroll', render, {passive:true});
reduced.addEventListener('change', layout);
document.fonts.ready.then(layout);
layout();
if (location.hash === '#engineering') {
  window.addEventListener('load', () => {
    layout();
    document.getElementById('engineering').scrollIntoView({behavior:'instant'});
  }, {once:true});
}

function openService() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener('hashchange', openService);
openService();

// Draw a different family of oscilloscope curves for each service.
function setupHireSignal() {
  const hire = document.querySelector('#hire');
  const group = hire.querySelector('.hire-traces');
  const dot = hire.querySelector('circle');
  const traces = Array.from({length: 11}, (_, i) => {
    const path = document.createElementNS(group.namespaceURI, 'path');
    path.setAttribute('stroke-width', i === 5 ? 1.2 : .65);
    path.setAttribute('opacity', i === 5 ? 1 : .42);
    return group.appendChild(path);
  });
  const frequencies = [[1,2],[2,3],[1,3],[3,4],[2,5],[3,2],[4,3],[3,5],[5,2],[4,5]];
  const points = 180;
  function shape(index) {
    const [x,y] = frequencies[index];
    return traces.map((_, i) => Array.from({length:points+1}, (_, j) => {
      const t = j / points * 2 * Math.PI;
      return [140 * Math.sin(x*t + (i-5)*.055), 74 * Math.sin(y*t + index*.31)];
    }));
  }
  let current = shape(0);
  let frame, selected = 0;
  function draw(index, enter = false) {
    cancelAnimationFrame(frame);
    selected = index;
    const from = current;
    const to = shape(index);
    const start = performance.now();
    function tick(now) {
      const still = reduced.matches || document.body.classList.contains('still');
      const progress = still ? 1 : clamp((now-start)/(enter ? 1400 : 650), 1);
      const mix = progress * progress * (3 - 2 * progress);
      const head = Math.round(points * progress);
      current = to.map((line,i) => line.map(([x,y],j) => {
        const [a,b] = from[i][j];
        return [a+(x-a)*mix, b+(y-b)*mix];
      }));
      traces.forEach((path,i) => {
        const line = enter ? current[i].slice(0,head+1) : current[i];
        path.setAttribute('d','M'+line.map(([x,y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
      });
      const [x,y] = current[5][head];
      dot.setAttribute('cx',x);
      dot.setAttribute('cy',y);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    draw(selected,true);
  }, {threshold:.15});
  observer.observe(hire);
  const message = document.querySelector('#contact textarea');
  let draft = '';
  hire.querySelectorAll('a').forEach((link,i) => {
    const preview = () => draw(i);
    link.addEventListener('pointerenter',preview);
    link.addEventListener('focus',preview);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (message.value && message.value !== draft) return;
      draft = `Hi Winter, I’d like to discuss a project with you.\nService: ${link.textContent}\n\n`;
      message.value = draft;
    });
  });
}
setupHireSignal();

const quotes = document.querySelector('.quotes');
document.querySelectorAll('.pager button').forEach((button,i) => {
  button.onclick = () => {
    if (i) quotes.append(quotes.firstElementChild);
    else quotes.prepend(quotes.lastElementChild);
    if (!reduced.matches) quotes.animate([{opacity:.35,transform:`translateX(${i ? 16 : -16}px)`},{}],{duration:420});
  };
});
const india = new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
function clock() {
  document.querySelector('#clock').textContent = 'Nellore · ' + india.format(new Date());
}
document.querySelector('time').textContent = new Date().getFullYear();
clock();
setInterval(clock, 15000);
