// Bộ vẽ Lai (js/render/hybrid.js): định dạng cảnh, chia mark theo gpuShare, vòng đời setScene / draw.
// Phần GPU / CPU thật cần trình duyệt; ở đây thay bằng bản giả ghi lại lời gọi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARK_FLOATS, createHybridRenderer, createScene, splitMarks, writeCircleMark, writeLineMark, writeRectMark } from '../js/render/hybrid.js';

function sceneOf(rects, circles = 0, lines = 0) {
  const scene = createScene({ rects, circles, lines });
  for (let i = 0; i < rects; i++) writeRectMark(scene.rects, i, i, 0, i + 1, 2, 3, 4, 0xff8000, 0.5);
  for (let i = 0; i < circles; i++) writeCircleMark(scene.circles, i, i, i, i, i, 5, 0x00ff00);
  for (let i = 0; i < lines; i++) writeLineMark(scene.lines, i, 0, 0, i, i, 1, 0x0000ff);
  return scene;
}

test('định dạng cảnh: đúng 3 lớp mark, số float mỗi mark như đã chốt, không sửa được lúc chạy', () => {
  assert.deepEqual({ ...MARK_FLOATS }, { rects: 10, circles: 9, lines: 9 });
  assert.ok(Object.isFrozen(MARK_FLOATS));
});

test('writeRectMark: ghi vị trí đầu → cuối, kích thước, màu 0..1 chưa nhân alpha', () => {
  const scene = sceneOf(2);
  assert.deepEqual(Array.from(scene.rects.subarray(10, 20)), [1, 0, 2, 2, 3, 4, 1, 128 / 255, 0, 0.5].map(Math.fround));
});

test('splitMarks: round(gpuShare · số mark) mark đầu cho GPU, còn lại cho CPU, không thiếu không trùng', () => {
  const scene = sceneOf(10, 3, 4);
  for (const share of [0, 0.25, 0.5, 0.7, 1]) {
    const { gpu, cpu } = splitMarks(scene, share);
    for (const [name, count] of [['rects', 10], ['circles', 3], ['lines', 4]]) {
      const f = MARK_FLOATS[name];
      assert.equal(gpu[name].length / f, Math.round(share * count), `${name}, gpuShare = ${share}`);
      assert.equal((gpu[name].length + cpu[name].length) / f, count);
      assert.deepEqual([...gpu[name], ...cpu[name]], Array.from(scene[name]), 'nối lại phải đúng cảnh gốc, đúng thứ tự');
    }
  }
});

test('splitMarks: gpuShare = 0 thì CPU vẽ hết (mốc CPU), = 1 thì GPU vẽ hết mark (cách của Stardust); counts cắt phần dư', () => {
  const scene = sceneOf(8);
  assert.equal(splitMarks(scene, 0).gpu.rects.length, 0);
  assert.equal(splitMarks(scene, 1).cpu.rects.length, 0);
  assert.equal(splitMarks(scene, 1.5).cpu.rects.length, 0, 'gpuShare ngoài [0, 1] bị kẹp lại');
  const { gpu, cpu } = splitMarks(scene, 0.5, { rects: 6 });
  assert.equal((gpu.rects.length + cpu.rects.length) / MARK_FLOATS.rects, 6);
});

test('createHybridRenderer: tải buffer khi setScene / setGpuShare, draw(t) chỉ vẽ – không tải lại; chữ luôn ở phần CPU', () => {
  const calls = { upload: [], gpuDraw: [], cpuDraw: [] };
  const gpuPart = { upload: (m) => calls.upload.push(m.rects.length / 10), draw: (t) => calls.gpuDraw.push(t), destroy() {} };
  const cpuPart = { draw: (m, texts, t) => calls.cpuDraw.push([m.rects.length / 10, texts.length, t]), destroy() {} };
  const gl = { finish() {} };
  const renderer = createHybridRenderer({ gl, gpuPart, cpuPart });
  const scene = sceneOf(10);
  scene.texts = [{ x: 0, y: 0, text: 'i' }];
  renderer.setScene(scene);
  assert.deepEqual(calls.upload, [10], 'mặc định gpuShare = 1');
  for (const t of [0, 0.5, 1]) renderer.draw(t);
  assert.equal(calls.upload.length, 1, 'đang chuyển động không được tải lại buffer');
  assert.deepEqual(calls.gpuDraw, [0, 0.5, 1]);
  assert.deepEqual(calls.cpuDraw.at(-1), [0, 1, 1]);
  renderer.setGpuShare(0.3);
  renderer.draw(1);
  assert.deepEqual(calls.upload.at(-1), 3);
  assert.deepEqual(calls.cpuDraw.at(-1), [7, 1, 1]);
  const times = renderer.times();
  for (const key of ['cpu', 'gpu', 'frame', 'setup']) assert.ok(times[key] >= 0, key);
});
