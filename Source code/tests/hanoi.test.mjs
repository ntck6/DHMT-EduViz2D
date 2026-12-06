// Tháp Hà Nội – bản từng bước (js/dsa/cpu/hanoi.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CODE, hanoiState, hanoiSteps } from '../js/dsa/cpu/hanoi.js';

const all = (n) => [...hanoiSteps(n)];

test('n = 1…8: đúng 2ⁿ − 1 bước move và 2ⁿ − 1 lời gọi', () => {
  for (let n = 1; n <= 8; n++) {
    const steps = all(n);
    assert.equal(steps.filter((s) => s.t === 'move').length, 2 ** n - 1);
    assert.equal(steps.filter((s) => s.t === 'call').length, 2 ** n - 1);
  }
});

test('mọi move hợp lệ: lấy đĩa trên cùng, không đặt đĩa lớn lên đĩa nhỏ; cuối cùng mọi đĩa ở C', () => {
  for (let n = 1; n <= 8; n++) {
    const steps = all(n);
    for (let k = 0; k < steps.length; k++) {
      const s = steps[k];
      if (s.t !== 'move') continue;
      const before = hanoiState(steps, k).pegs;
      assert.equal(before[s.from].at(-1), s.disk, `bước ${k}: đĩa ${s.disk} không nằm trên cùng cọc ${s.from}`);
      const top = before[s.to].at(-1);
      assert.ok(top === undefined || top > s.disk, `bước ${k}: đặt đĩa ${s.disk} lên đĩa ${top}`);
    }
    const final = hanoiState(steps, steps.length).pegs;
    assert.deepEqual(final, { A: [], B: [], C: Array.from({ length: n }, (_, i) => n - i) });
  }
});

test('trạng thái đầu: mọi đĩa ở A, lớn ở dưới; ngăn xếp rỗng', () => {
  const st = hanoiState(all(3), 0);
  assert.deepEqual(st.pegs, { A: [3, 2, 1], B: [], C: [] });
  assert.deepEqual(st.stack, []);
  assert.equal(st.moves, 0);
});

test('call và return cân nhau; độ sâu lớn nhất = n; ngăn xếp rỗng ở cuối', () => {
  for (let n = 1; n <= 8; n++) {
    const steps = all(n);
    let depth = 0;
    let max = 0;
    for (const s of steps) {
      if (s.t === 'call') { depth++; max = Math.max(max, depth); assert.equal(s.depth, depth); }
      if (s.t === 'return') { assert.equal(s.depth, depth); depth--; }
      assert.ok(depth >= 0);
    }
    assert.equal(depth, 0);
    assert.equal(max, n);
    assert.deepEqual(hanoiState(steps, steps.length).stack, []);
  }
});

test('n = 1: 1 move, 1 lời gọi; move là trường hợp dừng', () => {
  const steps = all(1);
  assert.deepEqual(steps.map((s) => s.t), ['call', 'move', 'return']);
  assert.equal(steps[1].base, true);
  assert.deepEqual([steps[1].from, steps[1].to, steps[1].disk], ['A', 'C', 1]);
});

test('lời gọi con có parent đúng và tham số đổi chỗ như mã giả', () => {
  const steps = all(3);
  const calls = new Map(steps.filter((s) => s.t === 'call').map((s) => [s.id, s]));
  assert.equal(calls.get(0).parent, -1);
  for (const c of calls.values()) {
    if (c.parent < 0) continue;
    const p = calls.get(c.parent);
    assert.equal(c.n, p.n - 1);
    const first = c.from === p.from && c.to === p.via && c.via === p.to;
    const second = c.from === p.via && c.to === p.to && c.via === p.from;
    assert.ok(first || second, `hanoi(${c.n}, ${c.from}→${c.to}) không phải con của hanoi(${p.n}, ${p.from}→${p.to})`);
  }
});

test('hanoiState là hàm thuần: tính thẳng tới k hay tính k + 5 rồi lùi về k cho cùng kết quả', () => {
  const steps = all(5);
  for (const k of [0, 7, 30, 61, steps.length]) {
    const a = hanoiState(steps, k);
    hanoiState(steps, Math.min(steps.length, k + 5));
    const b = hanoiState(steps, k);
    assert.deepEqual(a.pegs, b.pegs);
    assert.deepEqual(a.stack, b.stack);
    assert.deepEqual([...a.done], [...b.done]);
    assert.equal(a.moves, b.moves);
  }
});

test('dòng mã giả: move ở dòng có "chuyển"; lời gọi con ở dòng có "hanoi(n − 1"; mọi dòng được đi qua', () => {
  const steps = all(3);
  const seen = new Set();
  for (const s of steps) {
    seen.add(s.line);
    for (const v of s.via ?? []) seen.add(v);
    assert.ok(s.line >= 1 && s.line <= CODE.hanoi.length);
    if (s.t === 'move') assert.match(CODE.hanoi[s.line - 1], /chuyển/);
    if (s.t === 'call' && s.parent >= 0) assert.match(CODE.hanoi[s.line - 1], /hanoi\(n − 1/);
  }
  for (let line = 1; line <= CODE.hanoi.length; line++) assert.ok(seen.has(line), `dòng ${line} chưa được đi qua`);
});
