import { curatedOn, wallPosts } from './wall-data';

export function initWall(meetingRunning: () => boolean) {
  const track = document.querySelector<HTMLDivElement>('#wall-track')!;
  const load = document.querySelector<HTMLButtonElement>('#wall-load')!;
  const pause = document.querySelector<HTMLButtonElement>('#wall-pause')!;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let rotating = !reduceMotion.matches;
  let visible = false;
  let hovering = false;
  let touchUntil = 0;
  let loaded = false;
  const posts = wallPosts.map(post => {
    const card = document.createElement('article'); card.className = 'wall-post';
    const header = document.createElement('div'); header.className = 'wall-post-head';
    const source = document.createElement('span'); source.className = 'wall-source'; source.textContent = post.platform;
    const author = document.createElement('span'); author.className = 'wall-author'; author.textContent = post.author;
    header.append(source, author);
    const label = document.createElement('p'); label.className = 'wall-preview-label'; label.textContent = 'ORIGINAL POST EXCERPT';
    const excerpt = document.createElement('blockquote'); excerpt.className = 'wall-excerpt'; excerpt.textContent = '“' + post.excerpt + '”';
    const link = document.createElement('a'); link.href = post.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = 'View original on ' + post.platform + ' ↗';
    link.setAttribute('aria-label', 'View original on ' + post.platform + ' ↗ by ' + post.author + ' (opens in new tab)');
    card.append(header, label, excerpt, link); track.append(card);
    return {card, post, link, excerpt, label};
  });
  document.querySelector('#wall-count')!.textContent = wallPosts.length + ' public posts · Curated ' + curatedOn;
  function updatePause() { pause.textContent = rotating ? 'Pause' : 'Play'; pause.setAttribute('aria-label', rotating ? 'Pause wall rotation' : 'Play wall rotation'); }
  updatePause();
  reduceMotion.addEventListener('change', e => { if (e.matches) { rotating = false; updatePause(); } });
  pause.addEventListener('click', () => { rotating = !rotating; updatePause(); });
  function shift(direction: number) {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const step = posts.length > 1 ? posts[1]!.card.offsetLeft - posts[0]!.card.offsetLeft : track.clientWidth;
    const to = direction > 0 && track.scrollLeft >= max - 4 ? 0 :
      direction < 0 && track.scrollLeft <= 4 ? max : track.scrollLeft + direction * step;
    track.scrollTo({left: Math.max(0, Math.min(max, to)), behavior: reduceMotion.matches ? 'instant' : 'smooth'});
  }
  document.querySelector('#wall-next')!.addEventListener('click', () => shift(1));
  document.querySelector('#wall-previous')!.addEventListener('click', () => shift(-1));
  track.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
  track.addEventListener('pointerleave', () => { hovering = false; });
  track.addEventListener('touchstart', () => { touchUntil = Date.now() + 30_000; }, {passive:true});
  track.addEventListener('touchend', () => { touchUntil = Date.now() + 30_000; }, {passive:true});
  new IntersectionObserver(entries => { visible = entries.some(entry => entry.isIntersecting); }, {threshold: 0.15}).observe(track);
  setInterval(() => {
    if(rotating && visible && !hovering && !document.hidden && !track.contains(document.activeElement) && Date.now()>touchUntil && !meetingRunning()) shift(1);
  }, 9000);
  load.addEventListener('click', () => {
    loaded = !loaded; load.setAttribute('aria-pressed', String(loaded));
    load.textContent = loaded ? 'Hide original embeds' : 'Load original posts';
    for (const {card, post, link, excerpt, label} of posts) {
      if (loaded) {
        const iframe = document.createElement('iframe');
        iframe.title = 'Original ' + post.platform + ' post by ' + post.author;
        iframe.src = post.embed; iframe.loading = 'lazy'; iframe.referrerPolicy = 'no-referrer';
        // Isolate third-party code in its own origin; never inject provider scripts in the app.
        iframe.sandbox.add('allow-scripts', 'allow-same-origin', 'allow-popups', 'allow-popups-to-escape-sandbox', 'allow-forms');
        card.insertBefore(iframe, label);
        // Keep the excerpt and source link visible in case a platform blocks the embed.
        excerpt.hidden = false; label.hidden = false;
      } else {
        card.querySelector('iframe')?.remove();
      }
    }
  });
}
