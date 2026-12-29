// The intro video. It plays at the first Play, and again from "Watch the intro". It is loaded only when it opens. How it is made: dev/film/README.md
const FILES = 'assets/intro/', V = '?v=3'; // raise the number when the video changes

export function makeFilm({ $, reduced, seen, done, sound, words }) {
  const box = $('#film'), video = box.querySelector('video'), F = { seen: !!seen, open: false }; box.querySelector('p').textContent = words; // the text is part of the picture, so screen readers get it here
  let then = null;
  // plays it, and calls `after` when it is over, skipped or cannot be loaded
  F.play = (after) => {
    if (F.open) return; F.open = true; then = after; const shape = innerWidth < innerHeight ? 'tall' : 'wide';
    document.querySelectorAll('dialog[open]').forEach((d) => d.close()); sound.init(); sound.hold(true); // made during the press, or phones would keep the music silent afterwards
    video.muted = !sound.on; video.poster = FILES + shape + '.jpg' + V; video.src = FILES + shape + '.mp4' + V; box.showModal(); video.focus();
    if (!reduced) video.play().catch(() => {}); // if the browser says no, the play button of the video is there
  };
  const over = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (video.webkitDisplayingFullscreen) video.webkitExitFullscreen(); if (box.open) box.close(); };
  box.addEventListener('close', () => {
    if (!F.open) return; F.open = false; video.pause(); video.removeAttribute('src'); video.load(); sound.hold(false); if (!F.seen) { F.seen = true; done(); }
    const next = then; then = null; next?.();
  });
  video.addEventListener('ended', over); video.addEventListener('error', () => { if (F.open && video.error) over(); });
  box.querySelector('button').onclick = over;
  return F;
}
