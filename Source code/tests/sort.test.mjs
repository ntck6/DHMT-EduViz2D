import test from 'node:test';
import assert from 'node:assert/strict';
import { SORTS, shellGaps } from '../js/dsa/cpu/sort.js';
import { CODE, STEP_SORTS, applyStep } from '../js/dsa/cpu/steps.js';

const ints = (n, max = 100) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * max));
const floats = (n) => Array.from({ length: n }, () => (Math.random() - 0.5) * 1e6);
const ref = (a) => Float32Array.from(a).sort();

const CASES = {
  'rỗng': [],
  'một phần tử': [7],
  'ngẫu nhiên': ints(200),
  'đã sắp': Array.from({ length: 64 }, (_, i) => i + 1),
  'đảo ngược': Array.from({ length: 64 }, (_, i) => 64 - i),
  'nhiều số trùng': ints(150, 4),
};

for (const sort of SORTS) {
  test(`${sort.name} (bản nhanh): đúng trên các mẫu dữ liệu, không sửa mảng vào`, () => {
    for (const [name, data] of Object.entries(CASES)) {
      const before = data.slice();
      assert.deepEqual(sort.fn(data), ref(data), name);
      assert.deepEqual(data, before, `${name}: mảng vào bị sửa`);
    }
    if (sort.id !== 'counting') {
      const f = floats(3000);
      assert.deepEqual(sort.fn(f), ref(f), 'số thực có âm, n = 3000');
    }
  });
}

test('countingSort báo lỗi với khóa không nguyên', () => {
  const counting = SORTS.find((s) => s.id === 'counting');
  assert.throws(() => counting.fn([1.5, 2]), RangeError);
});

test('shellGaps: giảm dần, kết thúc bằng 1, nhỏ hơn n', () => {
  const gaps = shellGaps(5000);
  assert.equal(gaps.at(-1), 1);
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] < gaps[i - 1]);
  assert.ok(gaps[0] < 5000);
});

for (const [id, gen] of Object.entries(STEP_SORTS)) {
  test(`${id} (bản từng bước): áp các bước swap/write ra mảng đã sắp; số dòng hợp lệ`, () => {
    const sizes = id === 'bitonic' ? [1, 2, 8, 32, 64] : [0, 1, 2, 9, 33, 64];
    for (const n of sizes) {
      for (const data of [ints(n), Array.from({ length: n }, (_, i) => n - i), ints(n, 3)]) {
        const a = data.slice();
        const sorted = new Set();
        for (const s of gen(data)) {
          applyStep(a, s);
          assert.ok(s.line >= 1 && s.line <= CODE[id].length, `dòng ${s.line} ngoài mã giả`);
          if (s.t === 'sorted') sorted.add(s.i);
          for (const key of ['i', 'j']) if (s[key] !== undefined) assert.ok(s[key] >= 0 && s[key] < n, `chỉ số ${key}=${s[key]} ngoài mảng`);
        }
        assert.deepEqual(a, data.slice().sort((x, y) => x - y), `n = ${n}`);
        assert.equal(sorted.size, n, `n = ${n}: mọi ô phải được đánh dấu đã đúng chỗ`);
      }
    }
  });
}

// Bước nào thì phải rơi vào đúng loại dòng mã giả – bắt lỗi khi sửa mã giả mà quên sửa số dòng.
const LINE_RULES = {
  swap: (text) => text.includes('swap('),
  write: (text) => text.includes('←') || text.includes('chép') || text.includes('lô['),
  cmp: (text) => /[<>≤≥]/.test(text),
};
for (const [id, gen] of Object.entries(STEP_SORTS)) {
  test(`${id}: mỗi bước so sánh / đổi chỗ / ghi tô đúng loại dòng mã giả`, () => {
    const data = id === 'bitonic' ? ints(32) : ints(30);
    for (const s of gen(data)) {
      const rule = LINE_RULES[s.t];
      if (rule) assert.ok(rule(CODE[id][s.line - 1]), `${s.t} tô dòng ${s.line}: "${CODE[id][s.line - 1]}"`);
    }
  });
}

for (const [id, gen] of Object.entries(STEP_SORTS)) {
  test(`${id}: giá trị nói trong câu giải thích khớp giá trị trên cột đang tô`, () => {
    for (let round = 0; round < 5; round++) {
      const data = ints(id === 'bitonic' ? 32 : 30);
      const a = data.slice();
      for (const s of gen(data)) {
        if (s.t === 'cmp' && !s.title) {
          // Không có title thì giao diện đọc giá trị thẳng từ cột → mọi "= số" trong câu phải là a[i] hoặc a[j].
          const nums = (s.msg.match(/=\s*(\d+)/g) ?? []).map((x) => Number(x.replace(/\D/g, '')));
          for (const v of nums) assert.ok(v === a[s.i] || v === a[s.j] , `${s.msg} | cột: ${a[s.i]}, ${a[s.j]}`);
        }
        if (s.t === 'cmp' && s.title) {
          // Có title (merge): ô R[j] chưa bị ghi đè nên giá trị trên cột j phải đúng là R[j] trong title.
          const r = Number(s.title.match(/R\[\d+\] = (\d+)/)[1]);
          assert.equal(a[s.j], r, s.title);
        }
        applyStep(a, s);
      }
    }
  });

  test(`${id}: mọi dòng mã giả đều được đi qua (line hoặc via)`, () => {
    const used = new Set();
    for (let round = 0; round < 3; round++) {
      for (const s of gen(ints(id === 'bitonic' ? 32 : 30))) {
        used.add(s.line);
        for (const v of s.via ?? []) {
          assert.ok(v >= 1 && v <= CODE[id].length, `via ${v} ngoài mã giả`);
          used.add(v);
        }
      }
    }
    const missing = CODE[id].map((_, i) => i + 1).filter((n) => !used.has(n));
    assert.deepEqual(missing, [], `dòng chưa đi qua: ${missing.map((n) => `${n} "${CODE[id][n - 1].trim()}"`).join(', ')}`);
  });
}

test('bubble sort từng bước dừng sớm trên mảng đã sắp: đúng n − 1 lần so sánh', () => {
  const steps = [...STEP_SORTS.bubble([1, 2, 3, 4, 5])];
  assert.equal(steps.filter((s) => s.t === 'cmp').length, 4);
  assert.equal(steps.filter((s) => s.t === 'swap').length, 0);
});
