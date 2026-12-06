// 9 thuật toán sắp xếp trên CPU – bản CHẠY NHANH (dùng để đo thời gian, mảng lớn).
// Bản từng bước để minh họa nằm ở steps.js. Không dùng DOM / PixiJS → kiểm tra bằng node --test.
//
// Mọi hàm: nhận mảng số (Array hoặc TypedArray), KHÔNG sửa mảng vào, trả về Float32Array tăng dần.
// Xếp theo Big O từ nhỏ đến lớn (Documents/ke-hoach/THIET_KE_BAI_HOC.md mục 1).

// ---- Counting sort – O(n + k), chỉ cho khóa nguyên trong [min, max] (k = max − min + 1) ----
export function countingSort(input) {
  const n = input.length;
  const out = new Float32Array(n);
  if (n === 0) return out;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < n; i++) {
    if (!Number.isInteger(input[i])) throw new RangeError('countingSort chỉ dùng cho khóa nguyên');
    if (input[i] < min) min = input[i];
    if (input[i] > max) max = input[i];
  }
  const count = new Uint32Array(max - min + 1);
  for (let i = 0; i < n; i++) count[input[i] - min]++;
  let k = 0;
  for (let v = 0; v < count.length; v++) for (let c = count[v]; c > 0; c--) out[k++] = v + min;
  return out;
}

// ---- Radix sort (LSD, 8 bit mỗi lượt, 4 lượt) – O(n · w) – cho số thực 32 bit ----
// Đổi bit của số thực sang số nguyên không dấu sao cho thứ tự giữ nguyên: số dương lật bit dấu,
// số âm lật mọi bit. Cùng ý với radix sort trên GPU của Satish và cộng sự [2].
export function radixSort(input) {
  const n = input.length;
  const floats = Float32Array.from(input);
  const keys = new Uint32Array(floats.buffer);
  for (let i = 0; i < n; i++) keys[i] = keys[i] & 0x80000000 ? ~keys[i] >>> 0 : (keys[i] | 0x80000000) >>> 0;
  let src = keys;
  let dst = new Uint32Array(n);
  const count = new Uint32Array(256);
  for (let shift = 0; shift < 32; shift += 8) {
    count.fill(0);
    for (let i = 0; i < n; i++) count[(src[i] >>> shift) & 255]++;
    let sum = 0;
    for (let d = 0; d < 256; d++) { const c = count[d]; count[d] = sum; sum += c; } // tổng tiền tố
    for (let i = 0; i < n; i++) dst[count[(src[i] >>> shift) & 255]++] = src[i];
    [src, dst] = [dst, src];
  }
  for (let i = 0; i < n; i++) src[i] = src[i] & 0x80000000 ? (src[i] & 0x7fffffff) >>> 0 : ~src[i] >>> 0;
  return new Float32Array(src.buffer.slice(0));
}

// ---- Merge sort (từ dưới lên) – O(n log n), ổn định, thêm O(n) bộ nhớ ----
export function mergeSort(input) {
  const n = input.length;
  let a = Float32Array.from(input);
  let b = new Float32Array(n);
  for (let width = 1; width < n; width *= 2) {
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width, n);
      const hi = Math.min(lo + 2 * width, n);
      let i = lo;
      let j = mid;
      let k = lo;
      while (i < mid && j < hi) b[k++] = a[i] <= a[j] ? a[i++] : a[j++];
      while (i < mid) b[k++] = a[i++];
      while (j < hi) b[k++] = a[j++];
    }
    [a, b] = [b, a];
  }
  return a;
}

// ---- Heap sort – O(n log n), tại chỗ, không ổn định ----
function siftDown(a, start, end) {
  let root = start;
  for (;;) {
    let child = 2 * root + 1;
    if (child > end) return;
    if (child + 1 <= end && a[child] < a[child + 1]) child++;
    if (a[root] >= a[child]) return;
    const t = a[root]; a[root] = a[child]; a[child] = t;
    root = child;
  }
}
export function heapSort(input) {
  const a = Float32Array.from(input);
  const n = a.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(a, i, n - 1);
  for (let end = n - 1; end > 0; end--) {
    const t = a[0]; a[0] = a[end]; a[end] = t;
    siftDown(a, 0, end - 1);
  }
  return a;
}

// ---- Quick sort – O(n log n) trung bình, O(n²) xấu nhất; pivot trung vị của 3, đoạn nhỏ dùng chèn ----
function insertionRange(a, lo, hi) {
  for (let i = lo + 1; i <= hi; i++) {
    const v = a[i];
    let j = i - 1;
    while (j >= lo && a[j] > v) { a[j + 1] = a[j]; j--; }
    a[j + 1] = v;
  }
}
export function quickSort(input) {
  const a = Float32Array.from(input);
  const stack = [0, a.length - 1];
  while (stack.length) {
    const hi = stack.pop();
    const lo = stack.pop();
    if (hi - lo < 16) { insertionRange(a, lo, hi); continue; }
    const mid = (lo + hi) >> 1;
    // Trung vị của a[lo], a[mid], a[hi] làm pivot → tránh O(n²) khi mảng đã gần có thứ tự.
    if (a[mid] < a[lo]) { const t = a[mid]; a[mid] = a[lo]; a[lo] = t; }
    if (a[hi] < a[lo]) { const t = a[hi]; a[hi] = a[lo]; a[lo] = t; }
    if (a[hi] < a[mid]) { const t = a[hi]; a[hi] = a[mid]; a[mid] = t; }
    const pivot = a[mid];
    let i = lo;
    let j = hi;
    while (i <= j) {
      while (a[i] < pivot) i++;
      while (a[j] > pivot) j--;
      if (i <= j) { const t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; }
    }
    // Đẩy đoạn lớn trước để đoạn nhỏ được xử lý trước → ngăn xếp chỉ sâu O(log n).
    if (j - lo > hi - i) { stack.push(lo, j, i, hi); } else { stack.push(i, hi, lo, j); }
  }
  return a;
}

// ---- Bitonic sort – O(n log² n) – mạng so sánh cố định, hợp GPU; n đệm lên lũy thừa của 2 bằng +∞ ----
export function bitonicSort(input) {
  const n = input.length;
  let size = 1;
  while (size < n) size *= 2;
  const a = new Float32Array(size).fill(Infinity);
  a.set(input);
  for (let k = 2; k <= size; k *= 2) {
    for (let j = k >> 1; j > 0; j >>= 1) {
      for (let i = 0; i < size; i++) {
        const l = i ^ j;
        if (l > i) {
          const up = (i & k) === 0;
          if ((a[i] > a[l]) === up) { const t = a[i]; a[i] = a[l]; a[l] = t; }
        }
      }
    }
  }
  return a.slice(0, n);
}

// ---- Shell sort – khoảng O(n^1.3) với dãy khoảng cách Ciura ----
const CIURA = [1, 4, 10, 23, 57, 132, 301, 701, 1750];
export function shellGaps(n) {
  const gaps = [...CIURA];
  while (gaps.at(-1) * 2.25 < n) gaps.push(Math.floor(gaps.at(-1) * 2.25));
  return gaps.filter((g) => g < n).reverse();
}
export function shellSort(input) {
  const a = Float32Array.from(input);
  for (const gap of shellGaps(a.length)) {
    for (let i = gap; i < a.length; i++) {
      const v = a[i];
      let j = i;
      while (j >= gap && a[j - gap] > v) { a[j] = a[j - gap]; j -= gap; }
      a[j] = v;
    }
  }
  return a;
}

// ---- Insertion sort – O(n²), O(n) khi mảng đã gần có thứ tự ----
export function insertionSort(input) {
  const a = Float32Array.from(input);
  insertionRange(a, 0, a.length - 1);
  return a;
}

// ---- Bubble sort – O(n²), dừng sớm khi một lượt không đổi chỗ lần nào ----
export function bubbleSort(input) {
  const a = Float32Array.from(input);
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; swapped = true; }
    }
    if (!swapped) break;
  }
  return a;
}

// Thông tin để hiện trên giao diện và trong báo cáo (bảng 9 thuật toán).
export const SORTS = [
  { id: 'counting', name: 'Counting sort', fn: countingSort, best: 'O(n + k)', avg: 'O(n + k)', worst: 'O(n + k)', space: 'O(n + k)', stable: true, note: 'Chỉ cho khóa nguyên trong khoảng nhỏ' },
  { id: 'radix', name: 'Radix sort', fn: radixSort, best: 'O(n·w)', avg: 'O(n·w)', worst: 'O(n·w)', space: 'O(n)', stable: true, note: 'Không so sánh; GPU làm theo [2]' },
  { id: 'merge', name: 'Merge sort', fn: mergeSort, best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true, note: 'Bước trộn dùng ở cách lai [3]' },
  { id: 'heap', name: 'Heap sort', fn: heapSort, best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false, note: 'Dùng heap – cũng dùng để trộn k nhánh' },
  { id: 'quick', name: 'Quick sort', fn: quickSort, best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false, note: 'Thường nhanh nhất trên CPU' },
  { id: 'bitonic', name: 'Bitonic sort', fn: bitonicSort, best: 'O(n log² n)', avg: 'O(n log² n)', worst: 'O(n log² n)', space: 'O(1)', stable: false, note: 'Mạng so sánh cố định → hợp GPU' },
  { id: 'shell', name: 'Shell sort', fn: shellSort, best: 'O(n log n)', avg: '≈ O(n^1.3)', worst: 'O(n²)', space: 'O(1)', stable: false, note: 'Chèn với khoảng cách giảm dần' },
  { id: 'insertion', name: 'Insertion sort', fn: insertionSort, best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true, note: 'Rất nhanh khi gần có thứ tự' },
  { id: 'bubble', name: 'Bubble sort', fn: bubbleSort, best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true, note: 'Dễ hiểu nhất, chậm nhất' },
];
