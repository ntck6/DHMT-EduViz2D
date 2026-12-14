// Khối bo góc dùng chung (js/render/block.js): mép dưới + thân + dải trên + 2 hình tròn góc.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARK_FLOATS, createScene } from '../js/render/hybrid.js';
import { mixColor, writeBlock } from '../js/render/block.js';

const R = MARK_FLOATS.rects;
const C = MARK_FLOATS.circles;
const block = (over = {}) => ({ x0: 10, x1: 10, top0: 20, top1: 20, w: 40, h0: 100, h1: 100, face: 0x0f766e, depth: 6, radius: 8, ...over });

test('writeBlock: khối thường ghi 3 chữ nhật + 2 tròn, tròn vẽ ngay sau chữ nhật cuối của khối', () => {
  const scene = createScene({ rects: 8, circles: 4 });
  const at = { nr: 0, nc: 0 };
  writeBlock(scene, at, block());
  assert.deepEqual(at, { nr: 3, nc: 2 });
  assert.deepEqual([...scene.circleAfter.slice(0, 2)], [2, 2]);
  assert.equal(scene.circles[4], 9); // bán kính rr + 1, rr = min(8, 40·0,3, (100 − 6)/2) = 8
  assert.equal(scene.circles[C + 4], 9);
  // Mép dưới chạm đáy khối (đỉnh 20 + cao 100 = 120), chồng lên thân 1 px.
  assert.equal(scene.rects[1] + scene.rects[6], 120);
});

test('writeBlock: depth = 0 ghi đúng 1 chữ nhật, không tròn', () => {
  const scene = createScene({ rects: 4, circles: 4 });
  const at = { nr: 0, nc: 0 };
  writeBlock(scene, at, block({ depth: 0 }));
  assert.deepEqual(at, { nr: 1, nc: 0 });
  assert.deepEqual([scene.rects[0], scene.rects[1], scene.rects[4], scene.rects[6]], [10, 20, 40, 100]);
});

test('writeBlock: hai khối liên tiếp – tròn của khối 2 có circleAfter = 5', () => {
  const scene = createScene({ rects: 8, circles: 4 });
  const at = { nr: 0, nc: 0 };
  writeBlock(scene, at, block());
  writeBlock(scene, at, block({ x0: 60, x1: 60 }));
  assert.deepEqual(at, { nr: 6, nc: 4 });
  assert.deepEqual([...scene.circleAfter], [2, 2, 5, 5]);
});

test('writeBlock: mọi mảnh cùng arc và cùng dời x0 → x1', () => {
  const scene = createScene({ rects: 4, circles: 2 });
  const at = { nr: 0, nc: 0 };
  writeBlock(scene, at, block({ x1: 70, top1: 50, h1: 70, arc: 30 }));
  for (let i = 0; i < at.nr; i++) {
    assert.equal(scene.rects[i * R + 2] - scene.rects[i * R], 60);
    assert.equal(scene.rects[i * R + 7], 30);
  }
  for (let k = 0; k < at.nc; k++) {
    assert.equal(scene.circles[k * C + 2] - scene.circles[k * C], 60);
    assert.equal(scene.circles[k * C + 5], 30);
  }
});

test('mixColor: k = 0 giữ màu, k = 1 ra màu thứ hai, k = 0,5 ở giữa', () => {
  assert.equal(mixColor(0x204060, 0x000000, 0), 0x204060);
  assert.equal(mixColor(0x204060, 0xffffff, 1), 0xffffff);
  assert.equal(mixColor(0x000000, 0x2040ff, 0.5), 0x102080);
});
