// Tập dữ liệu của trang đo (benchmark/scenes.js, Ch4 mục 4.4).
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARK_FLOATS } from '../js/render/hybrid.js';
import { barsScene, cellsScene, csvRow, graphScene, labels, rng, summary, swapStep } from '../benchmark/scenes.js';

const W = 1000;
const H = 1000;

test('rng: cùng seed thì cùng dãy, khác seed thì khác, giá trị trong [0, 1)', () => {
  const a = rng(7); const b = rng(7); const c = rng(8);
  const xs = Array.from({ length: 50 }, a);
  assert.deepEqual(xs, Array.from({ length: 50 }, b));
  assert.notDeepEqual(xs, Array.from({ length: 50 }, c));
  assert.ok(xs.every((x) => x >= 0 && x < 1));
});

test('bars: đúng n cột, phủ kín chiều ngang, đáy chạm cạnh dưới, diện tích khớp', () => {
  const n = 1000;
  const { scene, area } = barsScene(n, W, H, { seed: 3 });
  const F = MARK_FLOATS.rects;
  assert.equal(scene.rects.length, n * F);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const o = i * F;
    assert.ok(Math.abs(scene.rects[o] - (i * W) / n) < 1e-3);
    assert.ok(Math.abs(scene.rects[o + 1] + scene.rects[o + 6] - H) < 1e-2);
    assert.equal(scene.rects[o], scene.rects[o + 2]); // không chuyển động
    sum += scene.rects[o + 4] * scene.rects[o + 6];
  }
  assert.ok(Math.abs(sum - area) / area < 1e-4);
});

test('bars chuyển động: mọi vị trí cuối là một hoán vị của các vị trí đầu', () => {
  const n = 64;
  const { scene } = barsScene(n, W, H, { seed: 4, moving: true });
  const F = MARK_FLOATS.rects;
  const start = []; const end = [];
  for (let i = 0; i < n; i++) { start.push(scene.rects[i * F]); end.push(scene.rects[i * F + 2]); }
  assert.deepEqual([...end].sort((x, y) => x - y), [...start].sort((x, y) => x - y));
  assert.ok(start.some((x, i) => x !== end[i]));
});

test('cells: n ô nằm trong khung; đường đi truy vấn tối đa 64 nút, nút k nối nút k + 1', () => {
  const n = 10000;
  const { scene } = cellsScene(n, W, H, { seed: 5 });
  const F = MARK_FLOATS.rects;
  assert.equal(scene.rects.length / F, n);
  for (let i = 0; i < n; i++) {
    const o = i * F;
    assert.ok(scene.rects[o] >= 0 && scene.rects[o] + scene.rects[o + 4] <= W + 1e-3);
    assert.ok(scene.rects[o + 1] >= 0 && scene.rects[o + 1] + scene.rects[o + 6] <= H + 1e-3);
  }
  assert.equal(scene.circles.length / MARK_FLOATS.circles, 64);
  const L = MARK_FLOATS.links;
  assert.equal(scene.links.length / L, 63);
  for (let k = 0; k < 63; k++) assert.deepEqual([scene.links[k * L], scene.links[k * L + 1]], [k, k + 1]);
});

test('graph: số cạnh = 20 × số nút như [3] Hình 6, không trùng, không tự nối, nút nằm trong khung', () => {
  const n = 2000;
  const { scene } = graphScene(n, W, H, { seed: 6 });
  const L = MARK_FLOATS.links;
  const m = scene.links.length / L;
  assert.equal(m, 20 * n);
  const seen = new Set();
  for (let k = 0; k < m; k++) {
    const a = scene.links[k * L]; const b = scene.links[k * L + 1];
    assert.ok(a < b && a >= 0 && b < n);
    const key = a * n + b;
    assert.ok(!seen.has(key));
    seen.add(key);
  }
  const C = MARK_FLOATS.circles;
  for (let i = 0; i < n; i++) {
    const x = scene.circles[i * C]; const y = scene.circles[i * C + 1];
    assert.ok(x > 0 && x < W && y > 0 && y < H);
  }
});

test('graph nhỏ: không đủ cặp cho mật độ 20 thì lấy hết các cặp', () => {
  const { scene } = graphScene(10, W, H, { seed: 1 });
  assert.equal(scene.links.length / MARK_FLOATS.links, 45);
});

test('cùng seed thì cảnh giống hệt (hai máy đo cùng dữ liệu)', () => {
  assert.deepEqual(graphScene(500, W, H, { seed: 9 }).scene.links, graphScene(500, W, H, { seed: 9 }).scene.links);
  assert.deepEqual(barsScene(500, W, H, { seed: 9 }).scene.rects, barsScene(500, W, H, { seed: 9 }).scene.rects);
});

test('swapStep: chỉ 2 cột đổi, trượt sang chỗ của nhau; cảnh gốc không bị sửa', () => {
  const { scene } = barsScene(100, W, H, { seed: 2 });
  const before = scene.rects.slice();
  const step = swapStep(scene, 10, 20);
  assert.deepEqual(scene.rects, before);
  const F = MARK_FLOATS.rects;
  const changed = [];
  for (let i = 0; i < 100; i++) {
    for (let k = 0; k < F; k++) if (step.rects[i * F + k] !== scene.rects[i * F + k]) { changed.push(i); break; }
  }
  assert.deepEqual(changed, [10, 20]);
  assert.equal(step.rects[10 * F + 2], scene.rects[20 * F]);
  assert.equal(step.rects[20 * F + 2], scene.rects[10 * F]);
});

test('labels, summary, csvRow', () => {
  assert.equal(labels(100, W, H).length, 100);
  const s = summary([1, 2, 3, 4]);
  assert.equal(s.mean, 2.5); assert.equal(s.min, 1); assert.equal(s.max, 4); assert.ok(Math.abs(s.sd - 1.291) < 1e-3);
  assert.equal(csvRow(['a,b', 1.23456, 'x"y', NaN]), '"a,b",1.235,"x""y",');
});
