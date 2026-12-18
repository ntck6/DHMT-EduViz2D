// Phần GPU của bộ vẽ Lai (js/render/netv-part.js): đổi cảnh thành nút / cạnh của thư viện NetV.js.
// Thư viện thật cần WebGL 2 trong trình duyệt; ở đây thay bằng lớp NetV giả có cùng các hàm mà
// netv-part.js gọi (constructor, data, nodes, getLinkByEnds, draw, dispose) và ghi lại lời gọi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNetVPart } from '../js/render/netv-part.js';
import { MARK_FLOATS, createScene, writeCircleMark, writeLinkMark, writeRectMark } from '../js/render/hybrid.js';

function makeFakeNetV() {
  const log = { created: [], data: 0, draws: 0, disposed: 0, sets: [] };
  class FakeNode {
    constructor(item) { this.item = item; this.$_position = { x: item.x, y: item.y }; this.style = { ...item.style }; }
    position(p) { this.$_position = { ...p }; log.sets.push([this.item.id, 'position', p]); }
    fill(c) { this.style.fill = c; log.sets.push([this.item.id, 'fill']); }
    width(v) { this.style.width = v; log.sets.push([this.item.id, 'width']); }
    height(v) { this.style.height = v; log.sets.push([this.item.id, 'height']); }
    r(v) { this.style.r = v; log.sets.push([this.item.id, 'r']); }
  }
  class FakeLink {
    constructor(item) { this.item = item; }
    strokeWidth() { log.sets.push([`${this.item.source}-${this.item.target}`, 'strokeWidth']); }
    strokeColor() { log.sets.push([`${this.item.source}-${this.item.target}`, 'strokeColor']); }
  }
  class FakeNetV {
    constructor(configs) { this.configs = configs; this.list = []; this.links = new Map(); log.created.push(configs); }
    data({ nodes, links }) {
      log.data++;
      this.list = nodes.map((item) => new FakeNode(item));
      this.links = new Map(links.map((item) => [`${item.source}|${item.target}`, new FakeLink(item)]));
    }
    nodes() { return this.list; }
    getLinkByEnds(a, b) { return this.links.get(`${a}|${b}`); }
    draw() { log.draws++; }
    dispose() { log.disposed++; }
  }
  return { FakeNetV, log };
}

const layerOf = (width = 800, height = 600) => ({ div: { tagName: 'DIV' }, width, height });
const all = (scene) => ({ rects: scene.rects.length / MARK_FLOATS.rects, circles: scene.circles.length / MARK_FLOATS.circles, links: scene.links.length / MARK_FLOATS.links });

function bars(n, color = 0x336699) {
  const scene = createScene({ rects: n });
  for (let i = 0; i < n; i++) writeRectMark(scene.rects, i, i * 10, 50, i * 10, 50, 8, 40, color);
  return scene;
}

test('báo lỗi rõ khi chưa nạp lib/netv.min.js', () => {
  assert.throws(() => createNetVPart(layerOf(), { NetV: undefined }), /netv\.min\.js/);
});

test('lần nạp đầu: tạo NetV.js trong div của lớp, nền trong suốt, đủ sức chứa; cột → nút rect theo tâm', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV, minCapacity: 4 });
  const scene = bars(5);
  part.upload(scene, all(scene));
  assert.equal(log.created.length, 1);
  const cfg = log.created[0];
  assert.equal(cfg.container.tagName, 'DIV');
  assert.deepEqual([cfg.width, cfg.height], [800, 600]);
  assert.equal(cfg.backgroundColor.a, 0);
  assert.ok(cfg.nodeLimit >= 5);
  assert.equal(cfg.enablePanZoom, false);
  const nodes = part.netv.nodes();
  assert.equal(nodes.length, 5);
  assert.deepEqual(nodes[2].$_position, { x: 24, y: 70 }, 'tâm = góc trên trái + nửa kích thước');
  assert.equal(nodes[2].style.shape, 'rect');
  assert.equal(nodes[2].style.strokeWidth, 0);
  assert.deepEqual([nodes[2].style.width, nodes[2].style.height], [8, 40]);
});

test('hình tròn → nút circle; cạnh nối hai nút tròn theo chỉ số', () => {
  const { FakeNetV } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = createScene({ circles: 3, links: 2 });
  for (let i = 0; i < 3; i++) writeCircleMark(scene.circles, i, i * 20, 10, i * 20, 10, 6, 0xff0000);
  writeLinkMark(scene.links, 0, 0, 1, 2, 0x000000);
  writeLinkMark(scene.links, 1, 1, 2, 2, 0x000000);
  part.upload(scene, all(scene));
  const nodes = part.netv.nodes();
  assert.deepEqual(nodes.map((n) => n.item.id), ['c0', 'c1', 'c2']);
  assert.equal(nodes[1].style.shape, 'circle');
  assert.equal(nodes[1].style.r, 6);
  assert.ok(part.netv.getLinkByEnds('c0', 'c1'));
  assert.ok(part.netv.getLinkByEnds('c1', 'c2'));
});

test('cảnh đổi ít: chỉ gọi hàm đặt kiểu của đúng phần tử đổi, không nạp lại toàn bộ', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = bars(20);
  part.upload(scene, all(scene));
  log.sets.length = 0;
  writeRectMark(scene.rects, 7, 70, 50, 70, 50, 8, 40, 0xff0000); // cột 7 đổi màu
  part.upload(scene, all(scene));
  assert.equal(log.data, 1, 'không gọi lại netv.data()');
  assert.deepEqual(log.sets.map(([id, what]) => `${id}:${what}`), ['r7:fill', 'r7:position']);
});

test('cảnh đổi nhiều (> 1/4) hoặc đổi số phần tử: nạp lại toàn bộ bằng netv.data()', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = bars(20);
  part.upload(scene, all(scene));
  const other = bars(20, 0x00ff00);
  part.upload(other, all(other));
  assert.equal(log.data, 2);
  const fewer = bars(12);
  part.upload(fewer, all(fewer));
  assert.equal(log.data, 3);
  assert.equal(log.created.length, 1, 'vẫn đủ sức chứa nên không tạo lại thư viện');
});

test('draw(t): dời các cột đang trượt tới vị trí lúc t rồi gọi netv.draw(); cột đứng yên không bị đụng tới', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = bars(4);
  writeRectMark(scene.rects, 1, 30, 50, 10, 50, 8, 40, 0x336699); // cột 1 trượt từ x = 30 về x = 10
  part.upload(scene, all(scene));
  log.sets.length = 0;
  part.draw(0.5);
  assert.deepEqual(log.sets, [['r1', 'position', { x: 24, y: 70 }]]);
  assert.equal(log.draws, 1);
});

test('khung đổi cỡ hoặc cảnh vượt sức chứa: tạo lại NetV.js (thư viện không đổi cỡ được)', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const layer = layerOf();
  const part = createNetVPart(layer, { NetV: FakeNetV, minCapacity: 8 });
  const scene = bars(8);
  part.upload(scene, all(scene));
  layer.width = 1000;
  part.upload(scene, all(scene));
  assert.equal(log.created.length, 2);
  assert.equal(log.created[1].width, 1000);
  assert.equal(log.disposed, 1);
  const big = bars(20);
  part.upload(big, all(big));
  assert.equal(log.created.length, 3);
  assert.ok(log.created[2].nodeLimit >= 20);
  part.destroy();
  assert.equal(log.disposed, 3);
});

test('hình hẹp dưới 1 điểm ảnh được nâng lên 1 điểm ảnh (NetV.js bỏ mất hình quá hẹp), giữ nguyên tâm; 0 vẫn là 0', () => {
  const { FakeNetV } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = createScene({ rects: 2, circles: 1 });
  writeRectMark(scene.rects, 0, 10, 50, 10, 50, 0.04, 40, 0x336699);
  writeRectMark(scene.rects, 1, 20, 50, 20, 50, 8, 0, 0x336699);
  writeCircleMark(scene.circles, 0, 5, 5, 5, 5, 0.1, 0xff0000);
  part.upload(scene, all(scene));
  const [thin, flat, dot] = part.netv.nodes();
  assert.equal(thin.style.width, 1);
  assert.equal(thin.$_position.x, 10 + Math.fround(0.04) / 2);
  assert.equal(flat.style.height, 0);
  assert.equal(dot.style.r, 0.5);
});

test('circleAfter: hình tròn vẽ ngay sau hình chữ nhật được chỉ định; đổi thứ tự thì nạp lại toàn bộ', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = createScene({ rects: 20, circles: 3 });
  for (let i = 0; i < 20; i++) writeRectMark(scene.rects, i, i * 10, 50, i * 10, 50, 8, 40, 0x336699);
  for (let k = 0; k < 3; k++) writeCircleMark(scene.circles, k, k * 10, 50, k * 10, 50, 3, 0xff0000);
  assert.deepEqual([...scene.circleAfter], [-1, -1, -1], 'mặc định: sau mọi hình chữ nhật');
  scene.circleAfter[0] = 0;
  scene.circleAfter[1] = 0;
  part.upload(scene, all(scene));
  const ids = part.netv.nodes().map((node) => node.item.id);
  assert.deepEqual(ids.slice(0, 4), ['r0', 'c0', 'c1', 'r1']);
  assert.equal(ids.at(-1), 'c2');
  // Sửa vẫn trúng đúng nút dù thứ tự nút trong thư viện đã khác thứ tự mark.
  writeRectMark(scene.rects, 1, 10, 50, 10, 50, 8, 40, 0xff0000);
  part.upload(scene, all(scene));
  assert.equal(log.data, 1);
  assert.equal(part.netv.nodes()[3].style.fill.r, 1);
  scene.circleAfter[1] = 5;
  part.upload(scene, all(scene));
  assert.equal(log.data, 2, 'đổi thứ tự vẽ → netv.data()');
  assert.deepEqual(part.netv.nodes().map((node) => node.item.id).slice(0, 3), ['r0', 'c0', 'r1']);
});

test('draw(t): hình nảy lên arc·sin(πt) và đổi chiều cao h0 → h1; xong thì về đúng trạng thái cuối', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const part = createNetVPart(layerOf(), { NetV: FakeNetV });
  const scene = createScene({ rects: 14, circles: 1 });
  for (let i = 2; i < 14; i++) writeRectMark(scene.rects, i, 100 + i * 10, 50, 100 + i * 10, 50, 8, 10, 0x336699); // đứng yên
  writeRectMark(scene.rects, 0, 0, 60, 0, 20, 10, 40, 0x336699, 1, 0, 0); //  mọc từ cao 0 lên cao 40
  writeRectMark(scene.rects, 1, 20, 50, 40, 50, 10, 10, 0x336699, 1, 10, 30); // trượt + nảy cao 30
  writeCircleMark(scene.circles, 0, 5, 5, 5, 5, 2, 0xff0000, 1, 8); //            nảy tại chỗ
  part.upload(scene, all(scene));
  const nodes = part.netv.nodes();
  const [grow, hop, dot] = [nodes[0], nodes[1], nodes[14]];
  part.draw(0.5);
  assert.equal(grow.style.height, 20, 'nửa chừng: cao 20');
  assert.deepEqual(grow.$_position, { x: 5, y: 40 + 10 }, 'đỉnh ở y = 40, tâm = đỉnh + nửa chiều cao');
  assert.deepEqual(hop.$_position, { x: 35, y: 55 - 30 }, 'giữa chừng nảy cao nhất');
  assert.deepEqual(dot.$_position, { x: 5, y: 5 - 8 });
  part.draw(1);
  assert.equal(grow.style.height, 40);
  assert.ok(Math.abs(hop.$_position.y - 55) < 1e-9, 'đáp xuống');
  // Cảnh mới đổi màu cột đang mọc (patch): chiều cao phải về 40, không kẹt ở giá trị giữa chừng.
  part.draw(0.5);
  const next = createScene({ rects: 14, circles: 1 });
  next.rects.set(scene.rects); next.circles.set(scene.circles);
  writeRectMark(next.rects, 0, 0, 20, 0, 20, 10, 40, 0xff0000);
  writeRectMark(next.rects, 1, 40, 50, 40, 50, 10, 10, 0x336699);
  writeCircleMark(next.circles, 0, 5, 5, 5, 5, 2, 0xff0000);
  log.sets.length = 0;
  part.upload(next, all(next));
  assert.equal(log.data, 1, 'đổi ít → patch, không nạp lại');
  assert.equal(grow.style.height, 40);
  assert.deepEqual(hop.$_position, { x: 45, y: 55 });
  assert.deepEqual(dot.$_position, { x: 5, y: 5 });
});

// Thư viện giả giữ bảng tra phần tử như NetV.js thật: clearData() chỉ đặt count = 0, không xóa bảng.
function withRenderer(FakeNetV) {
  const manager = () => ({ elementToRenderId: new Map(), renderIdToElement: {} });
  const calls = [];
  const gl = {
    lost: false, RGBA: 1, UNSIGNED_BYTE: 2,
    finish() { calls.push('finish'); }, readPixels() { calls.push('readPixels'); }, isContextLost() { return this.lost; },
  };
  class Leaky extends FakeNetV {
    constructor(configs) { super(configs); this.$_renderer = { gl, nodeManager: manager(), linkManager: manager() }; }
    data(input) {
      super.data(input);
      this.list.forEach((node, i) => { this.$_renderer.nodeManager.elementToRenderId.set(node, i); });
      [...this.links.values()].forEach((link, i) => { this.$_renderer.linkManager.elementToRenderId.set(link, i); });
    }
  }
  return { Leaky, calls, gl };
}

test('nạp lại toàn bộ nhiều lần: thư viện không giữ phần tử cũ (E3 từng hết bộ nhớ)', () => {
  const { FakeNetV, log } = makeFakeNetV();
  const { Leaky } = withRenderer(FakeNetV);
  const part = createNetVPart(layerOf(), { NetV: Leaky, rebuildShare: 0 });
  const scene = createScene({ circles: 3, links: 2 });
  writeLinkMark(scene.links, 0, 0, 1, 1, 0);
  writeLinkMark(scene.links, 1, 1, 2, 1, 0);
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < 3; i++) writeCircleMark(scene.circles, i, k, i, k, i, 4, 0xff0000);
    part.upload(scene, all(scene));
  }
  assert.equal(log.data, 5);
  assert.equal(part.netv.$_renderer.nodeManager.elementToRenderId.size, 3);
  assert.equal(part.netv.$_renderer.linkManager.elementToRenderId.size, 2);
});

test('waitGpu: đọc lại 1 điểm ảnh để chờ GPU vẽ xong; ứng dụng (mặc định) không đọc lại', () => {
  for (const [options, expected] of [[{}, 'finish'], [{ waitGpu: true }, 'readPixels']]) {
    const { Leaky, calls } = withRenderer(makeFakeNetV().FakeNetV);
    const part = createNetVPart(layerOf(), { NetV: Leaky, ...options });
    const scene = bars(2);
    part.upload(scene, all(scene));
    part.finish();
    assert.deepEqual(calls, [expected]);
  }
});

test('contextLost: báo khi GPU đã ngừng vẽ', () => {
  const { Leaky, gl } = withRenderer(makeFakeNetV().FakeNetV);
  const part = createNetVPart(layerOf(), { NetV: Leaky });
  const scene = bars(2);
  part.upload(scene, all(scene));
  assert.equal(part.contextLost, false);
  gl.lost = true;
  assert.equal(part.contextLost, true);
});
