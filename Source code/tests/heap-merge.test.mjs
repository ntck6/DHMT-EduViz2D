import test from 'node:test';
import assert from 'node:assert/strict';
import { createMinHeap } from '../js/dsa/cpu/heap.js';
import { kWayMerge, pairwiseMerge, splitBlocks } from '../js/dsa/cpu/merge.js';

test('pairwiseMerge (mốc so sánh cho G1): cùng kết quả với kWayMerge, kể cả khối rỗng và k lẻ', () => {
  for (const k of [1, 2, 3, 5, 8, 13]) {
    const blocks = Array.from({ length: k }, (_, b) => (b === 1 ? new Float32Array(0) : sorted(rand(Math.floor(Math.random() * 200)))));
    assert.deepEqual(pairwiseMerge(blocks), kWayMerge(blocks), `k = ${k}`);
  }
  assert.deepEqual(pairwiseMerge([]), new Float32Array(0));
});

const rand = (n, max = 1000) => Float32Array.from({ length: n }, () => Math.floor(Math.random() * max) - max / 2);
const sorted = (a) => Float32Array.from(a).sort();

test('createMinHeap: lấy ra theo thứ tự tăng dần, kể cả số trùng và số âm', () => {
  const heap = createMinHeap();
  const data = Array.from(rand(500, 50));
  data.forEach((x) => heap.push(x));
  assert.equal(heap.size, 500);
  const out = [];
  while (heap.size) out.push(heap.pop());
  assert.deepEqual(out, data.slice().sort((x, y) => x - y));
});

test('createMinHeap: rỗng thì pop / peek trả undefined; peek không lấy ra', () => {
  const heap = createMinHeap();
  assert.equal(heap.pop(), undefined);
  assert.equal(heap.peek(), undefined);
  heap.push(5);
  heap.push(2);
  assert.equal(heap.peek(), 2);
  assert.equal(heap.size, 2);
  heap.clear();
  assert.equal(heap.size, 0);
});

test('createMinHeap: hàm so sánh riêng (theo khoảng cách, như Dijkstra) và xen kẽ push / pop', () => {
  const heap = createMinHeap((a, b) => a.dist - b.dist);
  heap.push({ node: 'A', dist: 7 });
  heap.push({ node: 'B', dist: 2 });
  assert.equal(heap.pop().node, 'B');
  heap.push({ node: 'C', dist: 1 });
  heap.push({ node: 'D', dist: 9 });
  assert.deepEqual([heap.pop().node, heap.pop().node, heap.pop().node], ['C', 'A', 'D']);
  // Đảo dấu so sánh thì thành max-heap.
  const max = createMinHeap((a, b) => b - a);
  [3, 9, 1, 7].forEach((x) => max.push(x));
  assert.equal(max.pop(), 9);
});

test('kWayMerge: đúng với k từ 1 đến 16, khối dài ngắn khác nhau', () => {
  for (let k = 1; k <= 16; k++) {
    const blocks = Array.from({ length: k }, () => sorted(rand(Math.floor(Math.random() * 300))));
    const all = Float32Array.from(blocks.flatMap((b) => Array.from(b)));
    assert.deepEqual(kWayMerge(blocks), sorted(all), `k = ${k}`);
  }
});

test('kWayMerge: trường hợp biên – không khối, khối rỗng, một khối, +∞ đệm của bitonic', () => {
  assert.deepEqual(kWayMerge([]), new Float32Array(0));
  assert.deepEqual(kWayMerge([new Float32Array(0), new Float32Array(0)]), new Float32Array(0));
  assert.deepEqual(kWayMerge([Float32Array.of(1, 2, 3)]), Float32Array.of(1, 2, 3));
  assert.deepEqual(
    kWayMerge([Float32Array.of(1, 5, Infinity), Float32Array.of(), Float32Array.of(-2, 5, Infinity)]),
    Float32Array.of(-2, 1, 5, 5, Infinity, Infinity),
  );
});

test('kWayMerge: không sửa các khối vào', () => {
  const blocks = [Float32Array.of(1, 4), Float32Array.of(2, 3)];
  const copy = blocks.map((b) => b.slice());
  kWayMerge(blocks);
  assert.deepEqual(blocks, copy);
});

test('splitBlocks: k khối gần bằng nhau, nối lại đúng mảng gốc, TypedArray không bị chép', () => {
  const a = rand(103);
  const blocks = splitBlocks(a, 8);
  assert.equal(blocks.length, 8);
  const sizes = blocks.map((b) => b.length);
  assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
  assert.deepEqual(Float32Array.from(blocks.flatMap((b) => Array.from(b))), a);
  assert.equal(blocks[0].buffer, a.buffer); // view, không chép
  assert.equal(splitBlocks(rand(3), 10).length, 3); // k > n thì mỗi khối 1 phần tử
  assert.equal(splitBlocks([], 4).length, 1);
});

test('chia → sắp từng khối → kWayMerge cho cùng kết quả với sắp cả mảng (đúng luồng của cách lai)', () => {
  const a = rand(10000);
  for (const k of [2, 4, 8, 16]) {
    const merged = kWayMerge(splitBlocks(a, k).map((b) => sorted(b)));
    assert.deepEqual(merged, sorted(a), `k = ${k}`);
  }
});
