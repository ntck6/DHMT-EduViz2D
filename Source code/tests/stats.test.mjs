import test from 'node:test';
import assert from 'node:assert/strict';
import { countInversions } from '../js/core/stats.js';

function brute(a) {
  let c = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++;
  return c;
}

test('countInversions: mảng đặc biệt', () => {
  assert.equal(countInversions([]), 0);
  assert.equal(countInversions([1, 2, 3, 4]), 0);
  assert.equal(countInversions([4, 3, 2, 1]), 6); // n(n-1)/2
  assert.equal(countInversions([2, 2, 1]), 2); // phần tử bằng nhau không tính là sai thứ tự
});

test('countInversions khớp cách đếm từng cặp trên mảng ngẫu nhiên', () => {
  for (let n = 1; n <= 40; n++) {
    const a = Float32Array.from({ length: n }, () => Math.floor(Math.random() * 10));
    assert.equal(countInversions(a), brute(a), `n = ${n}`);
  }
});
