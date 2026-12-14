// Bộ vẽ Lai (js/render/hybrid.js): định dạng cảnh, vòng đời setScene / draw (phần GPU = thư viện NetV.js,
// phần CPU = chữ Canvas 2D). Phần thật cần trình duyệt; ở đây thay bằng bản giả ghi lại lời gọi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARK_FLOATS, createHybridRenderer, createScene, markCounts, writeCircleMark, writeLinkMark, writeRectMark } from '../js/render/hybrid.js';

function sceneOf(rects, circles = 0, links = 0) {
  const scene = createScene({ rects, circles, links });
  for (let i = 0; i < rects; i++) writeRectMark(scene.rects, i, i, 0, i + 1, 2, 3, 4, 0xff8000, 0.5);
  for (let i = 0; i < circles; i++) writeCircleMark(scene.circles, i, i, i, i, i, 5, 0x00ff00);
  for (let i = 0; i < links; i++) writeLinkMark(scene.links, i, 0, i + 1, 2, 0x0000ff);
  return scene;
}

test('định dạng cảnh: đúng 3 lớp (cột, tròn, cạnh), số float mỗi mark như đã chốt, không sửa được lúc chạy', () => {
  assert.deepEqual({ ...MARK_FLOATS }, { rects: 12, circles: 10, links: 7 });
  assert.ok(Object.isFrozen(MARK_FLOATS));
});

test('writeRectMark: ghi vị trí đầu → cuối, rộng, cao đầu → cuối, độ nảy, màu 0..1 chưa nhân alpha', () => {
  const scene = sceneOf(2);
  assert.deepEqual(Array.from(scene.rects.subarray(12, 24)), [1, 0, 2, 2, 3, 4, 4, 0, 1, 128 / 255, 0, 0.5].map(Math.fround));
  writeRectMark(scene.rects, 0, 0, 10, 0, 5, 3, 8, 0xffffff, 1, 3, 20);
  assert.deepEqual(Array.from(scene.rects.subarray(0, 8)), [0, 10, 0, 5, 3, 3, 8, 20], 'h0 = 3, h1 = 8, arc = 20');
});

test('writeCircleMark, writeLinkMark: cạnh lưu chỉ số hai hình tròn ở hai đầu', () => {
  const scene = sceneOf(0, 3, 2);
  assert.deepEqual(Array.from(scene.circles.subarray(10, 20)), [1, 1, 1, 1, 5, 0, 0, 1, 0, 1]);
  assert.deepEqual(Array.from(scene.links.subarray(7, 14)), [0, 2, 2, 0, 0, 1, 1]);
});

test('markCounts: lấy counts khi mảng cấp dư, không vượt độ dài mảng', () => {
  const scene = sceneOf(8, 2, 1);
  assert.deepEqual(markCounts(scene), { rects: 8, circles: 2, links: 1 });
  assert.deepEqual(markCounts(scene, { rects: 5 }), { rects: 5, circles: 2, links: 1 });
  assert.deepEqual(markCounts(scene, { rects: 99 }), { rects: 8, circles: 2, links: 1 });
});

test('createHybridRenderer: nạp cảnh khi setScene, draw(t) chỉ vẽ – không nạp lại; chữ luôn ở phần CPU', () => {
  const calls = { upload: [], gpuDraw: [], finish: 0, cpuDraw: [] };
  const gpuPart = {
    upload: (scene, counts) => calls.upload.push(counts),
    draw: (t) => calls.gpuDraw.push(t),
    finish: () => { calls.finish++; },
    destroy() {},
  };
  const cpuPart = { draw: (texts, t) => calls.cpuDraw.push([texts.length, t]), destroy() {} };
  const renderer = createHybridRenderer({ gpuPart, cpuPart });
  renderer.draw(0.5);
  assert.equal(calls.gpuDraw.length, 0, 'chưa có cảnh thì không vẽ');
  const scene = sceneOf(10);
  scene.texts = [{ x: 0, y: 0, text: 'i' }];
  renderer.setScene(scene, { rects: 6 });
  assert.deepEqual(calls.upload, [{ rects: 6, circles: 0, links: 0 }]);
  for (const t of [0, 0.5, 1]) renderer.draw(t);
  assert.equal(calls.upload.length, 1, 'đang chuyển động không được nạp lại cảnh');
  assert.deepEqual(calls.gpuDraw, [0, 0.5, 1]);
  assert.equal(calls.finish, 3, 'đo phần GPU: chờ GPU vẽ xong mỗi khung');
  assert.deepEqual(calls.cpuDraw.at(-1), [1, 1]);
  const times = renderer.times();
  for (const key of ['cpu', 'gpu', 'frame', 'setup']) assert.ok(times[key] >= 0, key);
});

test('createHybridRenderer: báo lỗi rõ khi thiếu một phần', () => {
  assert.throws(() => createHybridRenderer({ cpuPart: {} }), /gpuPart/);
});
