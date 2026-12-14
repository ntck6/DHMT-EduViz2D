// Đệ quy – giai thừa, Fibonacci, N quân hậu, bản từng bước (js/dsa/cpu/recursion.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CODE, callState, factSteps, fibSteps, queensState, queensSteps } from '../js/dsa/cpu/recursion.js';
import { hanoiSteps } from '../js/dsa/cpu/hanoi.js';

const F = (n) => (n < 2 ? n : F(n - 1) + F(n - 2));
const calls = (steps) => steps.filter((s) => s.t === 'call').length;
const rootValue = (steps) => steps.findLast((s) => s.t === 'return' && s.id === 0).value;

function balanced(steps) {
  let depth = 0;
  for (const s of steps) {
    if (s.t === 'call') { depth++; assert.equal(s.depth, depth); }
    if (s.t === 'return') { assert.equal(s.depth, depth); depth--; }
    assert.ok(depth >= 0);
  }
  assert.equal(depth, 0);
  assert.deepEqual(callState(steps, steps.length).stack, []);
}

test('giai thừa: fact(5) = 120, 5 lời gọi, trường hợp dừng ở fact(1)', () => {
  const steps = [...factSteps(5)];
  assert.equal(rootValue(steps), 120);
  assert.equal(calls(steps), 5);
  const base = steps.filter((s) => s.t === 'return' && s.base);
  assert.equal(base.length, 1);
  assert.equal(steps.find((s) => s.t === 'call' && s.id === base[0].id).args.n, 1);
  for (let n = 1; n <= 10; n++) assert.equal(rootValue([...factSteps(n)]), [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800][n]);
});

test('giai thừa: 0! = 1, một lời gọi fact(0) dừng ngay', () => {
  const steps = [...factSteps(0)];
  assert.deepEqual(steps.map((s) => s.t), ['call', 'return']);
  assert.equal(steps[0].label, 'fact(0)');
  assert.equal(steps[1].base, true);
  assert.equal(rootValue(steps), 1);
  assert.deepEqual([...factSteps(-1)], []);
});

test('Fibonacci không nhớ: số lời gọi = 2·F(n+1) − 1, giá trị = F(n)', () => {
  for (let n = 1; n <= 10; n++) {
    const steps = [...fibSteps(n)];
    assert.equal(calls(steps), 2 * F(n + 1) - 1);
    assert.equal(rootValue(steps), F(n));
    assert.ok(!steps.some((s) => s.memo));
  }
  assert.equal(calls([...fibSteps(10)]), 177);
});

test('Fibonacci có nhớ: n = 10 → 19 lời gọi; lấy từ bảng vẫn có cặp call / return', () => {
  const steps = [...fibSteps(10, { memo: true })];
  assert.equal(calls(steps), 19);
  assert.equal(rootValue(steps), 55);
  const hits = steps.filter((s) => s.t === 'return' && s.memo);
  assert.ok(hits.length > 0);
  for (let n = 1; n <= 10; n++) assert.equal(calls([...fibSteps(n, { memo: true })]), 2 * n - 1);
  balanced(steps);
  const stores = steps.filter((s) => s.t === 'store');
  assert.deepEqual(stores.map((s) => s.n).sort((a, b) => a - b), [2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('call / return cân nhau ở cả 3 thuật toán', () => {
  balanced([...factSteps(7)]);
  balanced([...fibSteps(7)]);
  balanced([...fibSteps(7, { memo: true })]);
  for (let N = 4; N <= 6; N++) { balanced([...queensSteps(N)]); balanced([...queensSteps(N, { all: true })]); }
});

function validSolution(cols) {
  for (let r = 0; r < cols.length; r++) for (let q = 0; q < r; q++) {
    assert.notEqual(cols[r], cols[q]);
    assert.notEqual(Math.abs(cols[r] - cols[q]), r - q);
  }
}

test('N quân hậu: 1 lời giải hợp lệ, số lời gọi 9 / 32 / 114 với N = 4 / 6 / 8', () => {
  const want = { 4: 9, 5: 6, 6: 32, 7: 10, 8: 114 };
  for (let N = 4; N <= 8; N++) {
    const steps = [...queensSteps(N)];
    const sol = steps.filter((s) => s.t === 'solution');
    assert.equal(sol.length, 1);
    assert.equal(sol[0].cols.length, N);
    validSolution(sol[0].cols);
    assert.equal(calls(steps), want[N]);
    // dừng ngay sau lời giải: không gỡ hậu của lời giải
    const after = steps.slice(steps.indexOf(sol[0]));
    assert.ok(!after.some((s) => s.t === 'unplace'));
    const st = queensState(steps, steps.length, N);
    assert.deepEqual(Array.from(st.cols), sol[0].cols);
    assert.equal(st.solutions, 1);
  }
});

test('N quân hậu – mọi lời giải: N = 4 → 2, N = 6 → 4 (153 lời gọi)', () => {
  assert.equal([...queensSteps(4, { all: true })].filter((s) => s.t === 'solution').length, 2);
  const six = [...queensSteps(6, { all: true })];
  const sols = six.filter((s) => s.t === 'solution');
  assert.equal(sols.length, 4);
  sols.forEach((s) => validSolution(s.cols));
  assert.equal(calls(six), 153);
});

test('N quân hậu: conflict chỉ ra đúng hậu ăn ô đang thử; place chỉ ở ô an toàn', () => {
  const steps = [...queensSteps(6)];
  for (let k = 0; k < steps.length; k++) {
    const s = steps[k];
    const st = queensState(steps, k, 6);
    if (s.t === 'conflict') {
      const [r, c] = s.by;
      assert.equal(st.cols[r], c);
      assert.ok(c === s.col || Math.abs(c - s.col) === s.row - r);
    }
    if (s.t === 'place') for (let r = 0; r < s.row; r++) {
      assert.notEqual(st.cols[r], s.col);
      assert.notEqual(Math.abs(st.cols[r] - s.col), s.row - r);
    }
  }
});

test('callState là hàm thuần; got của cha rỗng trước khi con trả về', () => {
  const steps = [...fibSteps(6)];
  for (const k of [0, 5, 17, 40, steps.length]) {
    const a = callState(steps, k);
    callState(steps, Math.min(steps.length, k + 5));
    const b = callState(steps, k);
    assert.deepEqual(a.stack, b.stack);
    assert.deepEqual([...a.values], [...b.values]);
    assert.deepEqual([...a.got].map(([id, v]) => [id, [...v]]), [...b.got].map(([id, v]) => [id, [...v]]));
  }
  const fact = [...factSteps(3)];
  const firstReturn = fact.findIndex((s) => s.t === 'return');
  assert.deepEqual(callState(fact, firstReturn).got.get(1) ?? [], []);
  assert.deepEqual(callState(fact, firstReturn + 1).got.get(1), [1]);
  assert.equal(callState(fact, fact.length).maxDepth, 3);
});

test('callState chạy được với bước của Tháp Hà Nội', () => {
  const steps = [...hanoiSteps(3)];
  let max = 0;
  for (let k = 0; k <= steps.length; k++) max = Math.max(max, callState(steps, k).stack.length);
  assert.equal(max, 3);
  assert.equal(callState(steps, steps.length).called, 7);
});

test('mỗi dòng mã giả được đi qua (line hoặc via) – mỗi bản mã giả riêng', () => {
  const cases = [
    ['fact', [...factSteps(4)]],
    ['fib', [...fibSteps(5)]],
    ['fibMemo', [...fibSteps(5, { memo: true })]],
    ['queens', [...queensSteps(4)]],
    ['queensAll', [...queensSteps(4, { all: true })]],
  ];
  for (const [id, steps] of cases) {
    const seen = new Set();
    for (const s of steps) { seen.add(s.line); for (const v of s.via ?? []) seen.add(v); }
    for (let line = 1; line <= CODE[id].length; line++) assert.ok(seen.has(line), `${id}: dòng ${line} "${CODE[id][line - 1]}" chưa được đi qua`);
    for (const line of seen) assert.ok(line >= 1 && line <= CODE[id].length, `${id}: dòng ${line}`);
  }
});

test('mỗi bước rơi vào dòng mã giả đúng nội dung', () => {
  const runs = [
    ['fact', [...factSteps(5)]],
    ['fib', [...fibSteps(5)]],
    ['fibMemo', [...fibSteps(5, { memo: true })]],
    ['queens', [...queensSteps(5)]],
    ['queensAll', [...queensSteps(5, { all: true })]],
  ];
  // Từ khóa phải có trên dòng của từng loại bước.
  const word = {
    store: 'nhớ[n] ←', try: 'safe(row, col)', conflict: 'return sai', place: 'đặt hậu', unplace: 'gỡ hậu', solution: 'lời giải',
  };
  for (const [id, steps] of runs) {
    const code = CODE[id];
    for (const s of steps) {
      const text = code[s.line - 1];
      if (word[s.t]) assert.ok(text.includes(word[s.t]), `${id}: bước ${s.t} ở dòng ${s.line} "${text}"`);
      if (s.t === 'call' && s.parent >= 0) assert.ok(/fact\(n − 1\)|fib\(n − [12]\)|place\(row \+ 1\)/.test(text), `${id}: lời gọi con ở dòng ${s.line} "${text}"`);
      if (s.t === 'return' && s.memo) assert.ok(code[s.line - 2].includes('nhớ[n] có') && text.includes('return nhớ[n]'), `${id}: tra bảng ở dòng ${s.line}`);
      if (s.t === 'return' && s.base) assert.ok(/return/.test(text) && /trường hợp dừng/.test(code.slice(Math.max(0, s.line - 3), s.line).join(' ')), `${id}: trường hợp dừng ở dòng ${s.line} "${text}"`);
      if (s.t === 'return' && !s.base && !s.memo) assert.ok(text.includes('return'), `${id}: trả về ở dòng ${s.line} "${text}"`);
    }
    if (id === 'fib') assert.ok(code.every((l) => !l.includes('nhớ')), 'fib không nhớ: mã giả không được nhắc bảng nhớ');
  }
});

test('N quân hậu: đặt sẵn hậu đầu (first) – hàng 0 chỉ thử cột đó', () => {
  const steps = [...queensSteps(4, { first: 1 })];
  const row0 = steps.filter((s) => s.t === 'try' && s.row === 0);
  assert.deepEqual(row0.map((s) => s.col), [1]);
  assert.deepEqual(steps.find((s) => s.t === 'solution').cols, [1, 3, 0, 2]);
  // Cột 0 ở N = 4 không có lời giải → place(0) trả về sai, không lỗi.
  const none = [...queensSteps(4, { first: 0 })];
  assert.equal(none.filter((s) => s.t === 'solution').length, 0);
  assert.equal(none.at(-1).t, 'return');
  assert.equal(none.at(-1).value, false);
});
