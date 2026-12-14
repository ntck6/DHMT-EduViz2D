// 2 thuật toán tìm kiếm – bản TỪNG BƯỚC để minh họa (bài Tìm kiếm, js/cs/search.js). Viết 06/12/2026 theo
// Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 2 (tuần tự, nhị phân). Không dùng DOM → node --test.
//
// Mỗi hàm là generator nhận mảng a (không sửa) và số cần tìm x, yield các bước:
//   { t: 'probe', i, line, via?, msg, lo?, hi? }  so a[i] với x (một lần so sánh)
//   { t: 'range', lo, hi, line, via? }            nhị phân: đoạn a[lo..hi] còn phải xét (lo > hi: hết đoạn)
//   { t: 'found', i, line }                       a[i] = x
//   { t: 'miss', line, via? }                     không có x
// line / via: dòng mã giả đang chạy / các dòng vừa đi qua (đếm từ 1), như js/dsa/cpu/steps.js.
// Quy ước mã giả: xem đầu steps.js.

export const SEARCHES = [
  { id: 'sequential', name: 'Tìm kiếm tuần tự', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', sorted: false },
  { id: 'binary', name: 'Tìm kiếm nhị phân', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)', sorted: true },
];

export const CODE = {
  sequential: [
    'sequentialSearch(a, x):',
    '    for i ← 0 to n − 1:                // từng ô',
    '        if a[i] = x:',
    '            return i                   // tìm thấy',
    '    return −1                          // không có x',
  ],
  binary: [
    'binarySearch(a, x):                    // a tăng dần',
    '    lo ← 0                             // đầu đoạn',
    '    hi ← n − 1                         // cuối đoạn',
    '    while lo ≤ hi:                     // đoạn còn ô',
    '        mid ← ⌊(lo + hi) / 2⌋          // ô giữa',
    '        if a[mid] = x:',
    '            return mid                 // tìm thấy',
    '        else if a[mid] < x:',
    '            lo ← mid + 1               // bỏ nửa trái',
    '        else:',
    '            hi ← mid − 1               // bỏ nửa phải',
    '    return −1                          // không có x',
  ],
};

/** Số lần so sánh nhiều nhất: n (tuần tự), ⌊log₂ n⌋ + 1 (nhị phân). */
export function worstCompares(id, n) {
  if (id === 'binary') return n > 0 ? Math.floor(Math.log2(n)) + 1 : 0;
  return n;
}

function* sequentialSteps(a, x) {
  for (let i = 0; i < a.length; i++) {
    const hit = a[i] === x;
    yield { t: 'probe', i, line: 3, via: i === 0 ? [1, 2] : [2], msg: `a[${i}] = ${a[i]} ${hit ? '=' : '≠'} ${x}${hit ? ' → tìm thấy' : ' → dò ô kế tiếp'}` };
    if (hit) { yield { t: 'found', i, line: 4 }; return; }
  }
  yield { t: 'miss', line: 5, via: a.length ? [2] : [1, 2] };
}

function* binarySteps(a, x) {
  let lo = 0;
  let hi = a.length - 1;
  yield { t: 'range', lo, hi, line: 3, via: [1, 2] };
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = a[mid];
    if (v === x) {
      yield { t: 'probe', i: mid, lo, hi, line: 6, via: [4, 5], msg: `a[${mid}] = ${v} = ${x} → tìm thấy` };
      yield { t: 'found', i: mid, line: 7 };
      return;
    }
    const right = v < x;
    yield { t: 'probe', i: mid, lo, hi, line: 8, via: [4, 5, 6], msg: `a[${mid}] = ${v} ${right ? '<' : '>'} ${x} → bỏ nửa ${right ? 'trái' : 'phải'}` };
    if (right) lo = mid + 1;
    else hi = mid - 1;
    yield { t: 'range', lo, hi, line: right ? 9 : 11, via: right ? [] : [10] };
  }
  yield { t: 'miss', line: 12, via: [4] };
}

export const STEP_SEARCHES = { sequential: sequentialSteps, binary: binarySteps };
