// Đệ quy – giai thừa, Fibonacci (có / không nhớ), N quân hậu: bản TỪNG BƯỚC cho bài Đệ quy
// (js/cs/recursion.js). Viết 06/12/2026 theo Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 3. Không dùng DOM → node --test.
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
    '    if n ≤ 1:                          // trường hợp dừng',
    '        return 1',
    '    return n × fact(n − 1)',
  ],
  fib: [
    'fib(n):',
    '    if n ≤ 1:                          // trường hợp dừng',
    '        return n',
    '    return fib(n − 1) + fib(n − 2)     // gọi 2 lần → nhiều lời gọi bị lặp',
  ],
  fibMemo: [ // bật "Có nhớ"
    'fibMemo(n):',
    '    nhớ[0..n] ← rỗng',
    '    return fib(n)',
    'fib(n):',
    '    if n ≤ 1:                          // trường hợp dừng',
    '        return n',
    '    if nhớ[n] có:                      // đã tính rồi → tra bảng',
    '        return nhớ[n]',
    '    nhớ[n] ← fib(n − 1) + fib(n − 2)',
    '    return nhớ[n]',
  ],
  queens: [
    'solveNQueens(N):',
    '    cols[0..N − 1] ← −1                // chưa hàng nào có hậu',
    '    place(0)',
    'place(row):',
    '    if row = N:                        // trường hợp dừng',
    '        ghi lời giải cols',
    '        return đúng',
    '    for col ← 0 to N − 1:',
    '        if safe(row, col):',
    '            cols[row] ← col            // đặt hậu',
    '            if place(row + 1):',
    '                return đúng',
    '            cols[row] ← −1             // gỡ hậu: quay lui',
    '    return sai',
    'safe(row, col):',
    '    for r ← 0 to row − 1:',
    '        if cols[r] = col:              // cùng cột',
    '            return sai',
    '        if |cols[r] − col| = row − r:  // cùng đường chéo',
    '            return sai',
    '    return đúng',
  ],
  queensAll: [ // bật "Tìm mọi lời giải": tìm được vẫn thử tiếp
    'solveNQueens(N):',
    '    cols[0..N − 1] ← −1                // chưa hàng nào có hậu',
    '    place(0)',
    'place(row):',
    '    if row = N:                        // trường hợp dừng',
    '        ghi lời giải cols',
    '        return đúng',
    '    có ← sai',
    '    for col ← 0 to N − 1:',
    '        if safe(row, col):',
    '            cols[row] ← col            // đặt hậu',
    '            if place(row + 1):',
    '                có ← đúng              // không dừng, thử tiếp cột sau',
    '            cols[row] ← −1             // gỡ hậu: quay lui',
    '    return có',
    'safe(row, col):',
    '    for r ← 0 to row − 1:',
    '        if cols[r] = col:              // cùng cột',
    '            return sai',
    '        if |cols[r] − col| = row − r:  // cùng đường chéo',
    '            return sai',
    '    return đúng',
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
      yield { t: 'return', id: c.id, depth, value: 1, line: 3, via: [2], base: true };
      return 1;
    }
    const sub = yield* go(k - 1, c.id, depth + 1, 4);
    const value = k * sub;
    yield { t: 'return', id: c.id, depth, value, line: 4 };
    return value;
  }
  if (n >= 0) yield* go(n, -1, 1, 1); // n = 0: một lời gọi, dừng ngay (0! = 1)
}

export function* fibSteps(n, { memo = false } = {}) {
  const call = counter();
  const table = new Map();
  function* go(k, parent, depth, line, via) {
    const c = call(parent, depth, `fib(${k})`, { n: k }, line, via);
    yield c;
    // CODE.fibMemo có thêm hàm bọc fibMemo (dòng 1–3) → thân fib lệch 3 dòng (o).
    const o = memo ? 3 : 0;
    if (k <= 1) {
      yield { t: 'return', id: c.id, depth, value: k, line: 3 + o, via: [2 + o], base: true };
      return k;
    }
    if (memo && table.has(k)) {
      yield { t: 'return', id: c.id, depth, value: table.get(k), line: 8, via: [5, 7], memo: true };
      return table.get(k);
    }
    // Không nhớ: lời gọi con và return cùng ở dòng 4 (CODE.fib); có nhớ: dòng 9 rồi trả ở dòng 10 (CODE.fibMemo).
    const callLine = memo ? 9 : 4;
    const a = yield* go(k - 1, c.id, depth + 1, callLine);
    const b = yield* go(k - 2, c.id, depth + 1, callLine);
    const value = a + b;
    if (memo) {
      table.set(k, value);
      yield { t: 'store', id: c.id, n: k, value, line: 9 };
    }
    yield { t: 'return', id: c.id, depth, value, line: memo ? 10 : 4 };
    return value;
  }
  if (n >= 0) yield* go(n, -1, 1, memo ? 4 : 1, memo ? [1, 2, 3] : undefined);
}

// first ≥ 0: người học đặt sẵn hậu hàng 0 ở cột first → place(0) chỉ thử cột đó.
export function* queensSteps(N, { all = false, first = -1 } = {}) {
  const call = counter();
  const cols = [];
  const attacker = (row, col) => {
    for (let r = 0; r < row; r++) if (cols[r] === col || Math.abs(cols[r] - col) === row - r) return [r, cols[r]];
    return null;
  };
  // Dòng mã giả (CODE.queens; CODE.queensAll có thêm "có ← sai" ở dòng 8 → từ đó trở đi lệch 1 (o)).
  const o = all ? 1 : 0;
  const L = {
    head: 4, stop: 5, record: 6, yes: 7, has: 8, loop: 8 + o, ifSafe: 9 + o, put: 10 + o, recur: 11 + o,
    retTrue: 12, gotOne: 13, undo: 13 + o, fail: 14 + o,
    safe: 15 + o, rLoop: 16 + o, sameCol: 17 + o, colNo: 18 + o, diag: 19 + o, diagNo: 20 + o, ok: 21 + o,
  };
  function* place(row, parent, depth, line, via) {
    const c = call(parent, depth, `place(${row})`, { row, col: row > 0 ? cols[row - 1] : -1 }, line, via); // col: hậu vừa đặt ở hàng trên
    yield c;
    if (row === N) {
      yield { t: 'solution', id: c.id, cols: cols.slice(), line: L.record, via: [L.stop] };
      yield { t: 'return', id: c.id, depth, value: true, line: L.yes, base: true };
      return true;
    }
    let found = false;
    const only = row === 0 && first >= 0 && first < N;
    for (let col = only ? first : 0; col < (only ? first + 1 : N); col++) {
      const firstTry = col === (only ? first : 0);
      yield { t: 'try', id: c.id, row, col, line: L.ifSafe, via: all && firstTry ? [L.has, L.loop] : [L.loop] };
      const by = attacker(row, col);
      if (by) {
        // safe(row, col) dừng ở hậu (r, c) đầu tiên ăn ô này: cùng cột → dòng sameCol, ngược lại → đường chéo.
        const viaSafe = by[1] === col ? [L.safe, L.rLoop, L.sameCol] : [L.safe, L.rLoop, L.sameCol, L.diag];
        yield { t: 'conflict', id: c.id, row, col, by, line: by[1] === col ? L.colNo : L.diagNo, via: viaSafe };
        continue;
      }
      cols[row] = col;
      yield { t: 'place', id: c.id, row, col, line: L.put, via: [L.safe, L.rLoop, L.ok, L.ifSafe] };
      const ok = yield* place(row + 1, c.id, depth + 1, L.recur);
      if (ok && !all) {
        yield { t: 'return', id: c.id, depth, value: true, line: L.retTrue, via: [L.recur] };
        return true;
      }
      found ||= ok;
      cols.length = row;
      yield { t: 'unplace', id: c.id, row, col, line: L.undo, via: ok ? [L.recur, L.gotOne] : [L.recur] };
    }
    yield { t: 'return', id: c.id, depth, value: found, line: L.fail, via: [L.loop] };
    return found;
  }
  yield* place(0, -1, 1, L.head, [1, 2, 3]);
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
