import test from 'node:test';
import assert from 'node:assert/strict';
import { fitView, niceStep, zoomView, zoomViewAt } from '../js/core/view.js';

const margin = { left: 50, right: 50, top: 50, bottom: 50 };

test('chọn nấc rộng nhỏ nhất đủ chứa vùng cần hiển thị', () => {
  const view = fitView({ width: 600, height: 400, needX: 40, needY: 10, margin });
  assert.equal(view.viewWidth, 50);
  assert.equal(view.scale, 500 / 50);
});

test('nấc rộng tăng khi chiều cao không đủ', () => {
  // khung 500 × 300 px: rộng 50 m thì chỉ cao 30 m, cần 40 m nên phải lên 100 m
  const view = fitView({ width: 600, height: 400, needX: 10, needY: 40, margin });
  assert.equal(view.viewWidth, 100);
});

test('toScreen và toWorld là hai phép ngược nhau, gốc ở góc dưới trái', () => {
  const view = fitView({ width: 600, height: 400, needX: 40, needY: 10, margin });
  assert.deepEqual(view.toScreen({ x: 0, y: 0 }), { x: 50, y: 350 });
  const world = view.toWorld(view.toScreen({ x: 12.5, y: 7 }));
  assert.ok(Math.abs(world.x - 12.5) < 1e-9 && Math.abs(world.y - 7) < 1e-9);
});

test('zoomView giữ điểm focus đứng yên trên màn hình và đổi ngược đúng', () => {
  const view = fitView({ width: 600, height: 400, needX: 40, needY: 10, margin });
  const focus = { x: 20, y: 5 };
  const zoomed = zoomView(view, 8, focus);
  assert.deepEqual(zoomed.toScreen(focus), view.toScreen(focus));
  assert.equal(zoomed.scale, view.scale * 8);
  const p = { x: 21.5, y: 4.25 };
  const back = zoomed.toWorld(zoomed.toScreen(p));
  assert.ok(Math.abs(back.x - p.x) < 1e-9 && Math.abs(back.y - p.y) < 1e-9);
});

test('zoomViewAt: phóng to tại con trỏ, điểm dưới con trỏ đứng yên qua nhiều nấc lăn', () => {
  const base = fitView({ width: 600, height: 400, needX: 40, needY: 10, margin });
  const cursor = { x: 420, y: 130 };
  let view = base;
  let zoom = 1;
  const under = base.toWorld(cursor);
  for (const factor of [1.5, 2, 1.25]) {
    zoom *= factor;
    view = zoomViewAt(base, zoom, view.toWorld(cursor), cursor);
  }
  const p = view.toScreen(under);
  assert.ok(Math.abs(p.x - cursor.x) < 1e-9 && Math.abs(p.y - cursor.y) < 1e-9);
  assert.ok(Math.abs(view.scale - base.scale * 3.75) < 1e-9);
});

test('niceStep chọn 1, 2, 5 × 10ⁿ không nhỏ hơn giá trị cho trước', () => {
  assert.equal(niceStep(4), 5);
  assert.equal(niceStep(10), 10);
  assert.equal(niceStep(0.13), 0.2);
  assert.equal(niceStep(170), 200);
});
