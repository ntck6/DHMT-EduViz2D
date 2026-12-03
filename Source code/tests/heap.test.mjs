// Hàng đợi ưu tiên (js/dsa/cpu/heap.js) – dùng cho A* ở bài Đồ thị.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMinHeap } from '../js/dsa/cpu/heap.js';

const rand = (n, max = 1000) => Float32Array.from({ length: n }, () => Math.floor(Math.random() * max) - max / 2);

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

test('createMinHeap: hàm so sánh riêng (theo khoảng cách, như A*) và xen kẽ push / pop', () => {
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
