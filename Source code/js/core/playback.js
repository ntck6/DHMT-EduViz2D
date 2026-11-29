// Nhóm nút Lùi / Play-Pause / Tiếp / Làm lại + tốc độ, dùng chung cho mọi bài.
// Nằm ở thanh dưới khung vẽ (controls.transportEl); trang không có thanh đó thì đặt vào
// bảng điều khiển như cũ.
//
//   const playback = createPlayback(controls, {
//     onPlay: () => { ... },          // tùy chọn, ví dụ chạy lại từ đầu khi đã hết
//     onReset: () => { ... },
//     onStep: () => { ... },          // tiến một bước khi bấm Tiếp
//     onBack: () => { ... },          // tùy chọn: lùi một bước (có thì hiện nút Lùi)
//     speed: { min: 0.25, max: 4 },   // tùy chọn: hiện ô chọn tốc độ
//   });
//
//   update(dt) { if (playback.playing) simulate(dt * playback.speed); }
//
// Gọi playback.pause() khi thuật toán tự kết thúc.
//
// Phím tắt (sự kiện bàn phím của HTML5): Space = Play/Pause, → = Tiếp, ← = Lùi, R = Làm lại.
import { isTypingTarget } from './input.js';
import { icon } from './icons.js';

const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 4, 8, 16, 64, 256]; // bài tự giới hạn bằng speed.max

export function createPlayback(controls, { onPlay, onReset, onStep, onBack, speed } = {}) {
  let playing = false;
  let speedValue = 1;
  const bar = controls.transportEl;

  function play() {
    onPlay?.();
    setPlaying(true);
  }

  function reset() {
    setPlaying(false);
    onReset?.();
  }

  function step() {
    setPlaying(false);
    onStep?.();
  }

  function back() {
    setPlaying(false);
    onBack?.();
  }

  function makeButton(name, label, onClick, cls = 'btn icon-only') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = cls;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = icon(name);
    button.addEventListener('click', onClick);
    return button;
  }

  let playButton;
  if (bar) {
    const parts = [makeButton('reset', 'Làm lại (R)', reset)];
    if (onBack) parts.push(makeButton('prev', 'Lùi một bước (←)', back));
    playButton = makeButton('play', 'Chạy (Space)', () => (playing ? setPlaying(false) : play()), 'btn primary icon-only');
    parts.push(playButton, makeButton('next', 'Tiến một bước (→)', step));
    if (speed) {
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Tốc độ');
      for (const value of SPEEDS.filter((v) => v >= (speed.min ?? 0.25) && v <= (speed.max ?? 4))) {
        select.append(new Option(`${value}×`, value, false, value === 1));
      }
      select.addEventListener('change', () => { speedValue = Number(select.value); });
      parts.push(select);
    }
    bar.append(...parts);
  } else {
    controls.heading('Điều khiển');
    playButton = controls.button('Play', () => (playing ? setPlaying(false) : play()));
    controls.button('Làm lại', reset);
    controls.button('Tiếp', step);
    if (onBack) controls.button('Lùi', back);
    if (speed) {
      controls.slider({
        label: 'Tốc độ', min: speed.min ?? 0.25, max: speed.max ?? 4, step: speed.step ?? 0.25,
        value: 1, unit: '×', onInput: (value) => { speedValue = value; },
      });
    }
  }
  controls.note(`Phím tắt: Space chạy / dừng · → tiếp${onBack ? ' · ← lùi' : ''} · R làm lại`);

  addEventListener('keydown', (event) => {
    // Bỏ qua khi đang thao tác trên ô nhập, nút bấm, hoặc giữ Ctrl/Alt/Cmd.
    if (isTypingTarget(event) || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.code === 'Space') {
      event.preventDefault(); // không cuộn trang
      if (playing) setPlaying(false);
      else play();
    } else if (event.code === 'ArrowRight') {
      event.preventDefault();
      step();
    } else if (event.code === 'ArrowLeft' && onBack) {
      event.preventDefault();
      back();
    } else if (event.code === 'KeyR') {
      reset();
    }
  }, { signal: controls.signal });

  function setPlaying(next) {
    playing = next;
    if (bar) {
      playButton.innerHTML = icon(playing ? 'pause' : 'play');
      const label = playing ? 'Dừng (Space)' : 'Chạy (Space)';
      playButton.setAttribute('aria-label', label);
      playButton.title = label;
      playButton.setAttribute('aria-pressed', String(playing));
    } else {
      playButton.textContent = playing ? 'Pause' : 'Play';
    }
  }

  setPlaying(false);

  return {
    get playing() { return playing; },
    get speed() { return speedValue; },
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
  };
}
