// Tìm kiếm tuần tự, nhị phân – bản từng bước (js/dsa/cpu/search.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CODE, SEARCHES, STEP_SEARCHES, worstCompares } from '../js/dsa/cpu/search.js';

const run = (id, a, x) => [...STEP_SEARCHES[id](a, x)];
const probes = (steps) => steps.filter((s) => s.t === 'probe');
const end = (steps) => steps.at(-1);

function sortedRandom(n, seed, max = 99) {
  let s = seed;
  const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  return Array.from({ length: n }, () => Math.floor(r() * max)).sort((p, q) => p - q);
}

test('SEARCHES: 2 thuật toán, nhị phân cần mảng đã sắp', () => {
  assert.deepEqual(SEARCHES.map((s) => s.id), ['sequential', 'binary']);
  assert.equal(SEARCHES.find((s) => s.id === 'binary').sorted, true);
  assert.equal(SEARCHES.find((s) => s.id === 'sequential').sorted, false);
});

test('tuần tự: tìm thấy ở vị trí đầu tiên có x; số bước probe = vị trí + 1', () => {
  const a = [5, 3, 9, 3, 7];
  const steps = run('sequential', a, 3);
  assert.equal(probes(steps).length, 2);
  assert.deepEqual([end(steps).t, end(steps).i], ['found', 1]);
});

test('tuần tự: không có x → n lần probe rồi miss', () => {
  const steps = run('sequential', [5, 3, 9], 4);
  assert.equal(probes(steps).length, 3);
  assert.equal(end(steps).t, 'miss');
});

test('nhị phân: đúng trên 200 mảng ngẫu nhiên đã sắp (n 1…300), x có và không có', () => {
  for (let k = 0; k < 200; k++) {
    const n = 1 + ((k * 37) % 300);
    const a = sortedRandom(n, k + 1);
    for (const x of [a[(k * 7) % n], -1, 1000, a[0] + 0.5]) {
      const last = end(run('binary', a, x));
      if (a.includes(x)) {
        assert.equal(last.t, 'found');
        assert.equal(a[last.i], x);
      } else assert.equal(last.t, 'miss');
    }
  }
});

test('nhị phân: số probe ≤ ⌊log₂ n⌋ + 1 với x nhỏ hơn min, lớn hơn max, nằm giữa hai số', () => {
  for (const n of [1, 2, 3, 8, 31, 32, 33, 1000, 65536]) {
    const a = Array.from({ length: n }, (_, i) => 2 * i);
    for (const x of [-5, 2 * n + 5, 3, 2 * n - 3, a[n >> 1]]) {
      const count = probes(run('binary', a, x)).length;
      assert.ok(count <= worstCompares('binary', n), `n = ${n}, x = ${x}: ${count} lần`);
    }
  }
  assert.equal(worstCompares('binary', 32), 6);
  assert.equal(worstCompares('sequential', 32), 32);
});

test('nhị phân: mảng có số trùng → a[found.i] = x', () => {
  const a = [1, 2, 2, 2, 2, 2, 2, 3, 9];
  const last = end(run('binary', a, 2));
  assert.equal(last.t, 'found');
  assert.equal(a[last.i], 2);
});

test('nhị phân: đoạn [lo..hi] chỉ co lại và probe kế tiếp nằm trong đoạn', () => {
  const a = Array.from({ length: 100 }, (_, i) => i * 3);
  for (const x of [0, 150, 297, 151, -1, 400]) {
    let prev = null;
    let range = null;
    for (const s of run('binary', a, x)) {
      if (s.t === 'range') {
        if (prev) assert.ok(s.lo >= prev.lo && s.hi <= prev.hi && s.hi - s.lo < prev.hi - prev.lo);
        prev = range = s;
      }
      if (s.t === 'probe') assert.ok(range && s.i >= range.lo && s.i <= range.hi);
    }
  }
});

test('mỗi dòng mã giả được đi qua (line hoặc via) ít nhất một lần', () => {
  const cases = { sequential: [[[4, 8, 1], 8], [[4, 8, 1], 5]], binary: [[[1, 3, 5, 7, 9], 7], [[1, 3, 5, 7, 9], 2], [[1, 3, 5, 7, 9], 9]] };
  for (const [id, list] of Object.entries(cases)) {
    const seen = new Set();
    for (const [a, x] of list) for (const s of run(id, a, x)) { seen.add(s.line); for (const v of s.via ?? []) seen.add(v); }
    for (let line = 1; line <= CODE[id].length; line++) assert.ok(seen.has(line), `${id}: dòng ${line} "${CODE[id][line - 1]}" chưa được đi qua`);
    for (const line of seen) assert.ok(line >= 1 && line <= CODE[id].length);
  }
});

test('mã giả dùng từ khóa tiếng Anh như 3 bài kia, thụt lề đúng bội số 4 dấu cách', () => {
  for (const [id, lines] of Object.entries(CODE)) {
    for (const line of lines) {
      assert.doesNotMatch(line.split('//')[0], /nếu|trong khi|trả về|ngược lại|với/, `${id}: "${line}" còn từ khóa tiếng Việt`);
      assert.equal(line.match(/^ */)[0].length % 4, 0, `${id}: "${line}"`);
    }
  }
});

test('probe tô dòng có phép so sánh, found / miss tô dòng return', () => {
  for (const id of ['sequential', 'binary']) {
    for (const s of run(id, [1, 3, 5, 7, 9], 7)) {
      if (s.t === 'probe') assert.match(CODE[id][s.line - 1], /[=<>]/);
      if (s.t === 'found' || s.t === 'miss') assert.match(CODE[id][s.line - 1], /return/);
    }
  }
});

test('msg của probe nói đúng a[i] và x', () => {
  const a = [2, 5, 9, 14, 16, 20, 31];
  for (const s of probes(run('binary', a, 16))) {
    assert.ok(s.msg.includes(`a[${s.i}] = ${a[s.i]}`), s.msg);
    assert.ok(s.msg.includes('16'), s.msg);
  }
  for (const s of probes(run('sequential', a, 16))) assert.ok(s.msg.includes(`a[${s.i}] = ${a[s.i]}`), s.msg);
});

test('không sửa mảng vào', () => {
  const a = [3, 1, 2];
  run('sequential', a, 2);
  run('binary', [1, 2, 3], 2);
  assert.deepEqual(a, [3, 1, 2]);
});
