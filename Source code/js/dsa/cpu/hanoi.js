// Tháp Hà Nội – bản TỪNG BƯỚC cho bài Đệ quy (js/cs/recursion.js). Viết 06/12/2026 theo
// Documents/ke-hoach/THIET_KE_TIM_KIEM_DE_QUY.md mục 6. Không dùng DOM → node --test.
//
// Trường hợp dừng là n = 1 (chuyển thẳng đĩa 1) – mỗi lời gọi chuyển đúng một đĩa nên số lời gọi = số lần
// chuyển = 2ⁿ − 1, không có lời gọi rỗng (n = 0) làm dài hoạt cảnh.
//
// hanoiSteps(n) yield:
//   { t: 'call',   id, parent, n, from, to, via, depth, line }  vào lời gọi hanoi(n, from, to, via)
//   { t: 'move',   id, disk, from, to, base, line, msg }        chuyển đĩa (base: true ở trường hợp dừng)
//   { t: 'return', id, n, depth, line }                         lời gọi id trả về
// id: số thứ tự lời gọi (từ 0, theo thứ tự gọi); parent: id lời gọi cha, −1 ở lời gọi đầu; depth: từ 1.
// line: dòng mã giả (đếm từ 1). Lời gọi con nằm ở dòng 3 hoặc 5 của lời gọi cha.

export const CODE = {
  hanoi: [
    'hanoi(n, from, to, via):',
    '    if n = 1:                          // trường hợp dừng',
    '        chuyển đĩa 1: from → to',
    '        return',
    '    hanoi(n − 1, from, via, to)        // dời n − 1 đĩa sang cọc trung gian',
    '    chuyển đĩa n: from → to            // đĩa lớn nhất về đích',
    '    hanoi(n − 1, via, to, from)        // dời n − 1 đĩa về đích',
  ],
};

export function* hanoiSteps(n, from = 'A', to = 'C', via = 'B') {
  let next = 0;
  function* go(k, a, b, c, parent, depth, line) {
    const id = next++;
    yield { t: 'call', id, parent, n: k, from: a, to: b, via: c, depth, line };
    if (k === 1) {
      yield { t: 'move', id, disk: 1, from: a, to: b, base: true, line: 3, via: [2], msg: `Trường hợp dừng: chuyển đĩa 1: ${a} → ${b}` };
      yield { t: 'return', id, n: k, depth, line: 4, base: true };
      return;
    }
    yield* go(k - 1, a, c, b, id, depth + 1, 5);
    yield { t: 'move', id, disk: k, from: a, to: b, base: false, line: 6, msg: `Chuyển đĩa ${k}: ${a} → ${b}` };
    yield* go(k - 1, c, b, a, id, depth + 1, 7);
    yield { t: 'return', id, n: k, depth, line: 7 };
  }
  if (n >= 1) yield* go(n, from, to, via, -1, 1, 1);
}

/**
 * Trạng thái sau khi áp k bước đầu (k = 0: lúc đầu). Tính lại từ đầu mỗi lần → tua tới / lùi bước nào cũng đúng.
 * Trả về { pegs: { A, B, C } (cỡ đĩa từ đáy lên), stack: [id…] (lời gọi đang chạy, ngoài cùng trước),
 *          done: Set(id) lời gọi đã trả về, moves: số lần đã chuyển, calls: Map(id → bước call) đã gọi }.
 */
export function hanoiState(steps, k) {
  const root = steps[0];
  const n = root?.n ?? 0;
  const pegs = { A: [], B: [], C: [] };
  if (root) pegs[root.from] = Array.from({ length: n }, (_, i) => n - i);
  const stack = [];
  const done = new Set();
  const calls = new Map();
  let moves = 0;
  for (let i = 0; i < Math.min(k, steps.length); i++) {
    const s = steps[i];
    if (s.t === 'call') { stack.push(s.id); calls.set(s.id, s); }
    else if (s.t === 'move') { pegs[s.to].push(pegs[s.from].pop()); moves++; }
    else if (s.t === 'return') { stack.pop(); done.add(s.id); }
  }
  return { pegs, stack, done, moves, calls };
}
