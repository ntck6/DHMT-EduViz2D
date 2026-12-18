// Trang đo cho Ch4 – B. Chạy đúng bộ vẽ của ứng dụng (js/render/hybrid.js + netv-part.js + cpu-part.js) trên
// các cảnh sinh sẵn (benchmark/scenes.js), không chạy thuật toán và không dùng PixiJS.
//
// Thí nghiệm (Ch4 mục 4.1, 4.5, 4.6):
//   E0 độ đúng   – đếm điểm ảnh có màu trên canvas NetV.js so với tổng diện tích cột (có / không nâng hình
//                  hẹp lên 1 điểm ảnh – tùy chọn minSize của netv-part.js).
//   E1 khởi tạo  – tạo NetV.js mới + setScene + khung đầu (G1). Mỗi lần chạy tạo context WebGL 2 mới.
//   E2 fps       – đồ thị số cạnh = 20 × số nút như [3, Hình 6, tr. 5] (G2); tĩnh và chuyển động.
//   E3 một bước  – 2 cột đổi chỗ: sửa từng phần tử (rebuildShare = Infinity) so với netv.data() (rebuildShare = 0) (G3).
//   E4 phần chữ  – tách thời gian NetV.js (GPU) và Canvas 2D (CPU) khi có k chữ (G4).
// Cách lấy trung bình theo [2, mục 6.1, tr. 8]: mỗi lần chạy 30 khung, chạy 10 lần. Thời gian vẽ đo bằng
// performance.now() quanh draw(), có đọc lại 1 điểm ảnh (waitGpu trong netv-part.js) để chờ GPU vẽ xong thật –
// gl.finish() không chờ (bản đo trước 19/12/2026 dùng gl.finish() nên frame, gpu, cpu_share của bản đó sai);
// fps đo bằng khoảng cách giữa hai lần gọi requestAnimationFrame nên không vượt tần số quét màn hình.
import { createHybridRenderer } from '../js/render/hybrid.js';
import { createNetVPart } from '../js/render/netv-part.js';
import { createCpuPart } from '../js/render/cpu-part.js';
import { createNetVLayer } from '../js/core/netv-layer.js';
import { create2DLayer } from '../js/core/canvas2d-layer.js';
import { environment } from './env.js';
import { barsScene, cellsScene, csvRow, graphScene, labels, rng, summary, swapStep } from './scenes.js';

const W = 1000; // khung 1.000 × 1.000 điểm ảnh CSS như [2, mục 6.1, tr. 8]
const H = 1000;
const SEED = 20261206;
const GPU_LOST = 'GPU ngừng vẽ (mất context WebGL)';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const settle = async (k = 3) => { for (let i = 0; i < k; i++) await nextFrame(); };
const numbers = (text) => text.split(/[\s,;]+/).map(Number).filter((v) => Number.isFinite(v) && v > 0);

let rows = [];
let stopRequested = false;

// ---- Bộ vẽ giống bài học: <div> NetV.js ở dưới, canvas 2D chữ ở trên --------------------------------------
function makeRenderer(netvOptions = {}) {
  const netvLayer = createNetVLayer(stage);
  netvLayer.resize(W, H);
  const textLayer = create2DLayer(stage);
  textLayer.resize(W, H);
  const gpuPart = createNetVPart(netvLayer, { waitGpu: true, ...netvOptions });
  const renderer = createHybridRenderer({ gpuPart, cpuPart: createCpuPart(textLayer.ctx) });
  return {
    renderer,
    checkGpu() { if (gpuPart.contextLost) throw new Error(GPU_LOST); },
    netvCanvas: () => netvLayer.div.querySelector('canvas'),
    close() {
      // netv.dispose() (trong destroy) tự gọi WEBGL_lose_context → trả context WebGL 2 ngay; cần vì trình duyệt
      // chỉ cho giữ khoảng 16 context cùng lúc (E1 tạo một context mỗi lần chạy).
      // Context đã mất thì thư viện không gọi được WEBGL_lose_context nữa và báo lỗi: bỏ qua.
      try { renderer.destroy(); } catch (error) { if (!gpuPart.contextLost) throw error; }
      netvLayer.destroy();
      textLayer.destroy();
    },
  };
}

// ---- Ghi kết quả -----------------------------------------------------------------------------------------
const COLUMNS = ['exp', 'scene', 'marks', 'links', 'texts', 'variant', 'metric', 'unit', 'mean', 'sd', 'min', 'max', 'count', 'visible'];

function record(base, metric, unit, values) {
  const s = summary(values);
  const row = { ...base, metric, unit, mean: s.mean, sd: s.sd, min: s.min, max: s.max, count: s.count, visible: !document.hidden };
  rows.push(row);
  const tr = document.createElement('tr');
  for (const c of COLUMNS) {
    const td = document.createElement('td');
    const v = row[c];
    td.textContent = typeof v === 'number' ? (Number.isInteger(v) ? v.toLocaleString('vi-VN') : v.toFixed(3)) : String(v ?? '');
    if (c === 'visible' && !v) td.className = 'warn';
    tr.append(td);
  }
  $('results').append(tr);
}

function log(text) {
  $('log').textContent = text;
}

const marksOf = (scene) => scene.rects.length / 12 + scene.circles.length / 10;
const linksOf = (scene) => scene.links.length / 7;

function checkStop() {
  if (stopRequested) throw new Error('Đã dừng');
}

// ---- E0: độ đúng ------------------------------------------------------------------------------------------
function countPainted(canvas) {
  const copy = document.createElement('canvas');
  copy.width = canvas.width;
  copy.height = canvas.height;
  const ctx = copy.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0);
  const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
  let painted = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 0) painted++;
  return painted;
}

async function e0(sizes) {
  for (const minSize of [1, 0]) {
    for (const n of sizes) {
      checkStop();
      log(`E0 độ đúng · cột · n = ${n} · minSize = ${minSize}`);
      const { scene, area } = barsScene(n, W, H, { seed: SEED });
      const k = makeRenderer({ minSize });
      k.renderer.setScene(scene);
      k.renderer.draw(1);
      await nextFrame();
      const canvas = k.netvCanvas();
      const expected = area * (canvas.width / W) * (canvas.height / H);
      const painted = countPainted(canvas);
      const base = { exp: 'E0', scene: 'bars', marks: n, links: 0, texts: 0, variant: `minSize=${minSize}` };
      record(base, 'missing', '%', [100 * (1 - painted / expected)]);
      record(base, 'painted', 'px', [painted]);
      record(base, 'expected', 'px', [expected]);
      k.close();
      await settle(2);
    }
  }
}

// ---- E1: khởi tạo + khung đầu -----------------------------------------------------------------------------
async function e1(sizes, runs) {
  const builders = { bars: (n) => barsScene(n, W, H, { seed: SEED }).scene, cells: (n) => cellsScene(n, W, H, { seed: SEED }).scene };
  for (const [name, build] of Object.entries(builders)) {
    for (const n of sizes) {
      const scene = build(n);
      const setup = []; const first = []; const total = [];
      for (let run = 0; run < runs; run++) {
        checkStop();
        log(`E1 khởi tạo · ${name} · n = ${n} · lần ${run + 1}/${runs}`);
        await settle(2);
        const k = makeRenderer();
        const t0 = performance.now();
        k.renderer.setScene(scene);
        k.renderer.draw(1);
        total.push(performance.now() - t0);
        const t = k.renderer.times();
        setup.push(t.setup);
        first.push(t.frame);
        k.close();
      }
      const base = { exp: 'E1', scene: name, marks: marksOf(scene), links: linksOf(scene), texts: 0, variant: '' };
      record(base, 'init_upload', 'ms', setup);
      record(base, 'first_frame', 'ms', first);
      record(base, 'init_total', 'ms', total);
    }
  }
}

// ---- Đo khung: 1 lượt khởi động (bỏ) + `runs` lượt × `frames` khung ------------------------------------
async function measureFrames({ renderer, checkGpu }, runs, frames, label) {
  const perRun = { frame: [], gpu: [], cpu: [], fps: [] };
  for (let run = -1; run < runs; run++) {
    checkStop();
    log(`${label} · ${run < 0 ? 'khởi động' : `lần ${run + 1}/${runs}`}`);
    const frame = []; const gpu = []; const cpu = []; const stamps = [];
    for (let f = 0; f < frames; f++) {
      stamps.push(await nextFrame());
      renderer.draw((f + 1) / frames);
      const t = renderer.times();
      frame.push(t.frame); gpu.push(t.gpu); cpu.push(t.cpu);
    }
    checkGpu(); // mất context thì draw() không vẽ gì, fps đo được sẽ cao giả
    if (run < 0) continue;
    const gaps = stamps.slice(1).map((s, i) => s - stamps[i]);
    perRun.frame.push(summary(frame).mean);
    perRun.gpu.push(summary(gpu).mean);
    perRun.cpu.push(summary(cpu).mean);
    perRun.fps.push(1000 / summary(gaps).mean);
  }
  return perRun;
}

// Mất context ở một cỡ: ghi lại một dòng rồi đo tiếp cỡ sau, không ghi số đo sai.
function recordLost(base, error) {
  if (error.message !== GPU_LOST) throw error;
  record(base, 'context_lost', '', [1]);
}

// ---- E2: fps theo số nút, mật độ 20 ---------------------------------------------------------------------
async function e2(nodes, runs, frames, variants) {
  for (const moving of variants) {
    for (const n of nodes) {
      checkStop();
      log(`E2 · dựng đồ thị ${n} nút`);
      await nextFrame();
      const { scene } = graphScene(n, W, H, { seed: SEED, moving });
      const k = makeRenderer();
      k.renderer.setScene(scene);
      const init = k.renderer.times().setup;
      const base = { exp: 'E2', scene: 'graph', marks: n, links: linksOf(scene), texts: 0, variant: moving ? 'moving' : 'static' };
      try {
        const r = await measureFrames(k, runs, frames, `E2 fps · ${n} nút · ${moving ? 'chuyển động' : 'tĩnh'}`);
        record(base, 'init_upload', 'ms', [init]);
        record(base, 'frame', 'ms', r.frame);
        record(base, 'gpu', 'ms', r.gpu);
        record(base, 'fps_raf', 'fps', r.fps);
      } catch (error) { recordLost(base, error); }
      k.close();
      await settle(2);
    }
  }
}

// ---- E3: nạp một bước -----------------------------------------------------------------------------------
async function e3(sizes, runs) {
  const modes = [['patch', Infinity], ['rebuild', 0]];
  for (const n of sizes) {
    const { scene: base } = barsScene(n, W, H, { seed: SEED });
    for (const [mode, rebuildShare] of modes) {
      checkStop();
      const k = makeRenderer({ rebuildShare });
      k.renderer.setScene(base);
      k.renderer.draw(1);
      const random = rng(SEED + n);
      const upload = []; const total = [];
      for (let run = 0; run < runs; run++) {
        checkStop();
        log(`E3 một bước · n = ${n} · ${mode} · lần ${run + 1}/${runs}`);
        const i = Math.floor(random() * n);
        const j = (i + 1 + Math.floor(random() * (n - 1))) % n;
        const step = swapStep(base, i, j);
        await nextFrame();
        const t0 = performance.now();
        k.renderer.setScene(step);
        k.renderer.draw(1);
        total.push(performance.now() - t0);
        upload.push(k.renderer.times().setup);
        k.renderer.setScene(base); // trả về cảnh gốc, không tính
        k.renderer.draw(1);
      }
      const row = { exp: 'E3', scene: 'bars', marks: n, links: 0, texts: 0, variant: mode };
      record(row, 'step_upload', 'ms', upload);
      record(row, 'step_total', 'ms', total);
      k.close();
      await settle(2);
    }
  }
}

// ---- E4: phần chữ trong thời gian khung ----------------------------------------------------------------
async function e4(sizes, runs, frames, textCount) {
  for (const n of sizes) {
    checkStop();
    const { scene } = barsScene(n, W, H, { seed: SEED });
    scene.texts = labels(textCount, W, H, { seed: SEED });
    const k = makeRenderer();
    k.renderer.setScene(scene);
    const base = { exp: 'E4', scene: 'bars', marks: n, links: 0, texts: textCount, variant: '' };
    try {
      const r = await measureFrames(k, runs, frames, `E4 phần chữ · n = ${n}`);
      record(base, 'gpu', 'ms', r.gpu);
      record(base, 'cpu_text', 'ms', r.cpu);
      record(base, 'frame', 'ms', r.frame);
      record(base, 'cpu_share', '%', r.cpu.map((c, i) => (100 * c) / Math.max(1e-9, r.frame[i])));
    } catch (error) { recordLost(base, error); }
    k.close();
    await settle(2);
  }
}

// ---- Giao diện ------------------------------------------------------------------------------------------
const env = environment(`${W}x${H}`);
$('env').textContent = `GPU: ${env.gpu} · DPR: ${env.dpr} · Khung: ${env.canvas} · ${env.browser}`;

$('run').addEventListener('click', async () => {
  stopRequested = false;
  $('run').disabled = true;
  $('stop').disabled = false;
  const sizes = numbers($('sizes').value);
  const nodes = numbers($('nodes').value);
  const runs = Math.max(1, Number($('runs').value) || 10);
  const frames = Math.max(2, Number($('frames').value) || 30);
  const textCount = Math.max(0, Number($('texts').value) || 0);
  const started = performance.now();
  try {
    if ($('e0').checked) await e0(sizes);
    if ($('e1').checked) await e1(sizes, runs);
    if ($('e2').checked) {
      const variants = [];
      if ($('e2-static').checked) variants.push(false);
      if ($('e2-moving').checked) variants.push(true);
      await e2(nodes, runs, frames, variants);
    }
    if ($('e3').checked) await e3(sizes, runs);
    if ($('e4').checked) await e4(sizes, runs, frames, textCount);
    log(`Xong sau ${((performance.now() - started) / 1000).toFixed(1)} s · ${rows.length} dòng kết quả`);
  } catch (error) {
    log(`${error.message} · ${rows.length} dòng kết quả`);
    if (error.message !== 'Đã dừng') console.error(error);
  } finally {
    stage.replaceChildren();
    $('run').disabled = false;
    $('stop').disabled = true;
  }
});

$('stop').addEventListener('click', () => { stopRequested = true; });

$('clear').addEventListener('click', () => {
  rows = [];
  $('results').replaceChildren();
  log('Đã xóa kết quả');
});

$('csv').addEventListener('click', () => {
  const machine = $('machine').value.trim() || 'may';
  const envCols = ['machine', 'gpu', 'browser', 'dpr', 'canvas', 'date'];
  const date = new Date().toISOString();
  const lines = [csvRow([...COLUMNS, ...envCols])];
  for (const row of rows) lines.push(csvRow([...COLUMNS.map((c) => row[c]), machine, env.gpu, env.browser, env.dpr, env.canvas, date]));
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `do-${machine.replace(/[^\w-]+/g, '_')}-${date.slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

// Cho phép tự động hóa / kiểm thử từ console: window.bench.rows
window.bench = { get rows() { return rows; } };
