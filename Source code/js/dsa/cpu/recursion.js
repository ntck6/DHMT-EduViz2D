// Đệ quy – giai thừa, Fibonacci (có / không nhớ), N quân hậu: bản TỪNG BƯỚC cho bài Đệ quy
// (js/cs/recursion.js). Viết 06/12/2026 theo Documents/ke-hoach/THIET_KE_DE_QUY.md. Không dùng DOM → node --test.
// Tháp Hà Nội nằm riêng ở hanoi.js nhưng dùng cùng kiểu bước call / return, nên callState chạy được cho cả 4.
//
// Bước chung:
//   { t: 'call',   id, parent, depth, label, args, line, via? }   vào một lời gọi (id đếm từ 0, parent −1 ở gốc)
//   { t: 'return', id, depth, value, line, base?, memo? }        lời gọi trả về value (base: trường hợp dừng,
//                                                                 memo: lấy thẳng từ bảng nhớ)
// Fibonacci có nhớ thêm: { t: 'store', id, n, value, line }    ghi nhớ[n]
// N quân hậu thêm (trong lời gọi place(row) có id):
//   { t: 'try', id, row, col } · { t: 'conflict', id, row, col, by: [r, c] } (hậu ở (r, c) ăn ô đang thử)
//   { t: 'place', id, row, col } · { t: 'unplace', id, row, col } (quay lui) · { t: 'solution', id, cols }
// line / via: dòng mã giả đang chạy / vừa đi qua (đếm từ 1).

export const CODE = {
  fact: [
    'fact(n):',
    '    if n ≤ 1: return 1                  // trường hợp dừng',
    '    return n × fact(n − 1)',
  ],
  fib: [
    'fib(n):',
    '    if n ≤ 1: return n                  // trường hợp dừng',
    '    return fib(n − 1) + fib(n − 2)      // gọi 2 lần → nhiều lời gọi bị lặp',
  ],
  fibMemo: [ // bật "Có nhớ"
    'fib(n):',
    '    if n ≤ 1: return n                  // trường hợp dừng',
    '    if nhớ[n] có: return nhớ[n]         // đã tính rồi → tra bảng',
    '    nhớ[n] ← fib(n − 1) + fib(n − 2)',
    '    return nhớ[n]',
  ],
  queens: [
    'place(row):',
    '    if row = N: ghi lời giải; return đúng   // trường hợp dừng',
    '    for col ← 0 to N − 1:',
    '        if (row, col) an toàn:',
    '            đặt hậu ở (row, col)',
    '            if place(row + 1): return đúng',
    '            gỡ hậu ở (row, col)              // quay lui',
    '    return sai',
  ],
  queensAll: [ // bật "Tìm mọi lời giải": tìm được vẫn thử tiếp
    'place(row):',
    '    if row = N: ghi lời giải; return đúng   // trường hợp dừng',
    '    có ← sai',
    '    for col ← 0 to N − 1:',
    '        if (row, col) an toàn:',
    '            đặt hậu ở (row, col)',
    '            if place(row + 1): có ← đúng     // không dừng, thử tiếp cột sau',
    '            gỡ hậu ở (row, col)              // quay lui',
    '    return có',
  ],
};

// Bộ đếm id cho một lần chạy: call(...) trả về bước call và id mới.
function counter() {
  let next = 0;
  return (parent, depth, label, args, line, via) => ({ t: 'call', id: next++, parent, depth, label, args, line, ...(via ? { via } : {}) });
}

export function* factSteps(n) {
  const call = counter();
  function* go(k, parent, depth, line) {
    const c = call(parent, depth, `fact(${k})`, { n: k }, line);
    yield c;
    if (k <= 1) {
      yield { t: 'return', id: c.id, depth, value: 1, line: 2, base: true };
      return 1;
    }
    const sub = yield* go(k - 1, c.id, depth + 1, 3);
    const value = k * sub;
    yield { t: 'return', id: c.id, depth, value, line: 3 };
    return value;
  }
  if (n >= 1) yield* go(n, -1, 1, 1);
}

export function* fibSteps(n, { memo = false } = {}) {
  const call = counter();
  const table = new Map();
  function* go(k, parent, depth, line) {
    const c = call(parent, depth, `fib(${k})`, { n: k }, line);
    yield c;
    if (k <= 1) {
      yield { t: 'return', id: c.id, depth, value: k, line: 2, base: true };
      return k;
    }
    if (memo && table.has(k)) {
      yield { t: 'return', id: c.id, depth, value: table.get(k), line: 3, via: [2], memo: true };
      return table.get(k);
    }
    // Không nhớ: lời gọi con và return cùng ở dòng 3 (CODE.fib); có nhớ: dòng 4 rồi trả ở dòng 5 (CODE.fibMemo).
    const callLine = memo ? 4 : 3;
    const a = yield* go(k - 1, c.id, depth + 1, callLine);
    const b = yield* go(k - 2, c.id, depth + 1, callLine);
    const value = a + b;
    if (memo) {
      table.set(k, value);
      yield { t: 'store', id: c.id, n: k, value, line: 4 };
    }
    yield { t: 'return', id: c.id, depth, value, line: memo ? 5 : 3 };
    return value;
  }
  if (n >= 0) yield* go(n, -1, 1, 1);
}

export function* queensSteps(N, { all = false } = {}) {
  const call = counter();
  const cols = [];
  const attacker = (row, col) => {
    for (let r = 0; r < row; r++) if (cols[r] === col || Math.abs(cols[r] - col) === row - r) return [r, cols[r]];
    return null;
  };
  function* place(row, parent, depth, line) {
    const c = call(parent, depth, `place(${row})`, { row, col: row > 0 ? cols[row - 1] : -1 }, line); // col: hậu vừa đặt ở hàng trên
    yield c;
    if (row === N) {
      yield { t: 'solution', id: c.id, cols: cols.slice(), line: 2 };
      yield { t: 'return', id: c.id, depth, value: true, line: 2, base: true };
      return true;
    }
    // CODE.queensAll có thêm dòng 3 "có ← sai" → từ dòng 3 trở đi lệch 1 (o).
    const o = all ? 1 : 0;
    let found = false;
    for (let col = 0; col < N; col++) {
      yield { t: 'try', id: c.id, row, col, line: 4 + o, via: all && col === 0 ? [3, 4] : [3 + o] };
      const by = attacker(row, col);
      if (by) { yield { t: 'conflict', id: c.id, row, col, by, line: 4 + o }; continue; }
      cols[row] = col;
      yield { t: 'place', id: c.id, row, col, line: 5 + o };
      const ok = yield* place(row + 1, c.id, depth + 1, 6 + o);
      if (ok && !all) {
        yield { t: 'return', id: c.id, depth, value: true, line: 6 };
        return true;
      }
      found ||= ok;
      cols.length = row;
      yield { t: 'unplace', id: c.id, row, col, line: 7 + o };
    }
    yield { t: 'return', id: c.id, depth, value: found, line: 8 + o, via: [3 + o] };
    return found;
  }
  yield* place(0, -1, 1, 1);
}

/**
 * Trạng thái lời gọi sau k bước đầu, tính lại từ đầu (tua tới / lùi đều đúng). Dùng được với bước của hanoi.js.
 * → { stack: [id] (gốc trước), done: Set(id), calls: Map(id → bước call), values: Map(id → giá trị trả về),
 *     got: Map(id → [giá trị các lời gọi con đã trả về, theo thứ tự]), flags: Map(id → { base, memo }), maxDepth, called }
 */
export function callState(steps, k) {
  const stack = [];
  const done = new Set();
  const calls = new Map();
  const values = new Map();
  const got = new Map();
  const flags = new Map();
  let maxDepth = 0;
  for (let i = 0; i < Math.min(k, steps.length); i++) {
    const s = steps[i];
    if (s.t === 'call') {
      stack.push(s.id);
      calls.set(s.id, s);
      maxDepth = Math.max(maxDepth, stack.length);
    } else if (s.t === 'return') {
      stack.pop();
      done.add(s.id);
      values.set(s.id, s.value);
      if (s.base || s.memo) flags.set(s.id, { base: Boolean(s.base), memo: Boolean(s.memo) });
      const parent = calls.get(s.id)?.parent ?? -1;
      if (parent >= 0) (got.get(parent) ?? got.set(parent, []).get(parent)).push(s.value);
    }
  }
  return { stack, done, calls, values, got, flags, maxDepth, called: calls.size };
}

/** Bàn cờ sau k bước: cols[row] = cột của hậu (−1: trống); trying / conflict: bước thử vừa rồi; số lời giải đã gặp. */
export function queensState(steps, k, N) {
  const cols = new Int8Array(N).fill(-1);
  let solutions = 0;
  for (let i = 0; i < Math.min(k, steps.length); i++) {
    const s = steps[i];
    if (s.t === 'place') cols[s.row] = s.col;
    else if (s.t === 'unplace') cols[s.row] = -1;
    else if (s.t === 'solution') solutions++;
  }
  const s = k > 0 ? steps[k - 1] : null;
  return {
    cols,
    trying: s && (s.t === 'try' || s.t === 'conflict') ? { row: s.row, col: s.col } : null,
    conflict: s?.t === 'conflict' ? { row: s.row, col: s.col, by: s.by } : null,
    solutions,
  };
}
