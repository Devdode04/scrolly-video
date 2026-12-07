import ScrollyVideo from 'scrolly-video/dist/ScrollyVideo.js';

const root = document.documentElement;
const container = document.querySelector('#scrolly-video');
const hint = document.querySelector('#hint');
const bar = document.querySelector('#progress');
const status = document.querySelector('#status');

const webCodecs =
  typeof VideoDecoder === 'function' && typeof EncodedVideoChunk === 'function';

root.dataset.webcodecs = webCodecs ? 'yes' : 'no';
root.dataset.mode = 'pending';

if (!webCodecs) {
  status.textContent = '此浏览器没有 WebCodecs，已改用视频元素';
}

function scrollPercent() {
  const rect = container.parentElement.getBoundingClientRect();
  const range = rect.height - window.innerHeight;
  if (range <= 0) return 0;
  return Math.min(1, Math.max(0, -rect.top / range));
}

const player = new ScrollyVideo({
  src: '/video.mp4',
  scrollyVideoContainer: container,
  cover: true,
  sticky: true,
  full: true,
  trackScroll: false,
  lockScroll: false,
  useWebCodecs: true,
  transitionSpeed: 256,
  frameThreshold: 0.02,
  onReady() {
    const canvas = container.querySelector('canvas');
    const frames = player.frames?.length ?? 0;
    root.dataset.mode = canvas ? 'webcodecs' : 'video';
    root.dataset.frames = String(frames);
    if (canvas) {
      status.hidden = true;
    } else {
      status.hidden = false;
      status.textContent = webCodecs
        ? '逐帧解码失败，已退回普通视频'
        : '此浏览器没有 WebCodecs，已改用视频元素';
    }
    sync();
  },
  onChange(percentage) {
    if (!Number.isFinite(percentage)) return;
    const clamped = Math.min(1, Math.max(0, percentage));
    bar.style.transform = `scaleX(${clamped})`;
    root.dataset.progress = clamped.toFixed(4);
    if (clamped > 0.004) hint.classList.add('is-dim');
  },
});

function sync() {
  player.setVideoPercentage(scrollPercent(), { jump: true });
}

window.addEventListener('scroll', sync, { passive: true });
window.addEventListener('resize', sync);
