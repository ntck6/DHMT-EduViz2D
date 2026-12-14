// 9 thuật toán sắp xếp – bản TỪNG BƯỚC để minh họa. Không dùng DOM / PixiJS → kiểm tra bằng node --test.
//
// Mỗi hàm là generator nhận mảng số (không sửa mảng vào) và yield các bước:
//   { t: 'cmp',    i, j, line, msg?, names?, title? }  so sánh a[i] với a[j]
//   { t: 'swap',   i, j, line, msg?, names? }          đổi chỗ a[i] và a[j]
//   { t: 'write',  i, v, line, msg?, names? }          ghi giá trị v vào a[i] (merge, counting, radix)
//   { t: 'pivot',  i, line, msg? }                     chọn a[i] làm pivot (quick)
//   { t: 'range',  lo, hi, line, msg? }                đoạn đang xử lý là a[lo..hi] (merge, quick, heap)
//   { t: 'sorted', i, line, msg? }                     a[i] đã nằm đúng chỗ cuối cùng
//   { t: 'read',   i, line, msg? }                     đọc a[i] (counting, radix: đếm / phân lô)
//   { t: 'phase',  line, msg }                         sang giai đoạn mới (chỉ để giải thích)
// Trường chung:
//   line   dòng mã giả (đếm từ 1) đang chạy – giao diện tô sáng, có mũi tên ▶
//   via    các dòng vừa chạy qua để tới `line` (đầu vòng lặp, khởi tạo, i ← i + 1…) – tô vệt nhạt.
//          Nhờ via, mỗi dòng mã giả đều được đi qua mà không phải thêm bước (test kiểm tra).
//   names  tên hai con trỏ như trong mã giả (mặc định ['i', 'j']) – hiện dưới cột và ở dải biến
//   title  câu tóm tắt khi giá trị đang so sánh KHÔNG nằm trên cột (merge: L[i] đã chép ra mảng phụ)
//   vars   biến hiện ở dải dưới mã giả, khi tên con trỏ trên cột khác biến trong mã giả (merge: i, j, k)
// Áp lần lượt các bước 'swap' và 'write' lên một bản sao của mảng vào thì được mảng đã sắp.
//
// MÃ GIẢ (CODE): viết theo kiểu giáo trình, thống nhất cho cả 9 thuật toán:
//   gán bằng ←, so sánh bằng = < > ≤ ≥; vòng lặp "for i ← a to b" / "downto"; swap(x, y) đổi chỗ;
//   chú thích tiếng Việt sau //; thụt lề 4 dấu cách cho mỗi mức.
// Sửa mã giả thì phải sửa `line` / `via` trong generator tương ứng. tests/sort.test.mjs kiểm tra:
// bước đổi chỗ rơi vào dòng có swap, bước ghi vào dòng có ←, bước so sánh vào dòng có < > ≤ ≥,
// giá trị nói trong câu giải thích khớp giá trị trên cột, và mọi dòng mã giả đều được đi qua.

export const CODE = {
  counting: [
    'countingSort(a):                       // a: số nguyên',
    '    lo ← min(a)',
    '    hi ← max(a)',
    '    đếm[lo..hi] ← 0',
    '    for i ← 0 to n − 1:                // đếm số lần xuất hiện',
    '        đếm[a[i]] ← đếm[a[i]] + 1',
    '    k ← 0',
    '    for v ← lo to hi:                  // ghi lại theo thứ tự',
    '        repeat đếm[v] times:',
    '            a[k] ← v',
    '            k ← k + 1',
  ],
  radix: [
    'radixSort(a):                          // a: số nguyên ≥ 0',
    '    exp ← 1',
    '    while max(a) / exp ≥ 1:            // mỗi lượt một chữ số',
    '        lô[0..9] ← rỗng',
    '        for i ← 0 to n − 1:',
    '            d ← ⌊a[i] / exp⌋ mod 10',
    '            thêm a[i] vào cuối lô[d]   // giữ thứ tự cũ → ổn định',
    '        k ← 0',
    '        for d ← 0 to 9:                // nối các lô theo thứ tự',
    '            for mỗi v trong lô[d]:',
    '                a[k] ← v',
    '                k ← k + 1',
    '        exp ← exp × 10',
  ],
  merge: [
    'mergeSort(a, lo, hi):                  // gọi đầu: mergeSort(a, 0, n − 1)',
    '    if lo ≥ hi:',
    '        return                         // đoạn 1 phần tử: đã sắp',
    '    mid ← ⌊(lo + hi) / 2⌋',
    '    mergeSort(a, lo, mid)',
    '    mergeSort(a, mid + 1, hi)',
    '    L ← a[lo..mid]                     // chép hai nửa ra mảng phụ',
    '    R ← a[mid + 1..hi]',
    '    i ← 0',
    '    j ← 0',
    '    k ← lo',
    '    while i < |L| and j < |R|:',
    '        if L[i] ≤ R[j]:',
    '            a[k] ← L[i]',
    '            i ← i + 1',
    '        else:',
    '            a[k] ← R[j]',
    '            j ← j + 1',
    '        k ← k + 1',
    '    while i < |L|:                     // R đã hết: chép nốt L',
    '        a[k] ← L[i]',
    '        i ← i + 1',
    '        k ← k + 1',
    '    while j < |R|:                     // L đã hết: chép nốt R',
    '        a[k] ← R[j]',
    '        j ← j + 1',
    '        k ← k + 1',
  ],
  heap: [
    'heapSort(a):',
    '    for i ← ⌊n/2⌋ − 1 downto 0:        // dựng max-heap',
    '        siftDown(a, i, n − 1)',
    '    for end ← n − 1 downto 1:',
    '        swap(a[0], a[end])             // lớn nhất về cuối',
    '        siftDown(a, 0, end − 1)',
    'siftDown(a, root, end):',
    '    while 2·root + 1 ≤ end:',
    '        c ← 2·root + 1                 // con trái',
    '        if c + 1 ≤ end:                // có con phải',
    '            if a[c] < a[c + 1]:',
    '                c ← c + 1              // chọn con lớn hơn',
    '        if a[root] ≥ a[c]: return      // đã đúng thứ tự heap',
    '        swap(a[root], a[c])',
    '        root ← c',
  ],
  quick: [
    'quickSort(a, lo, hi):                    // gọi đầu: quickSort(a, 0, n − 1)',
    '    if lo ≥ hi: return',
    '    p ← a[hi]                            // pivot: phần tử cuối',
    '    i ← lo',
    '    for j ← lo to hi − 1:',
    '        if a[j] < p:',
    '            swap(a[i], a[j])',
    '            i ← i + 1',
    '    swap(a[i], a[hi])                    // pivot về đúng chỗ',
    '    quickSort(a, lo, i − 1)',
    '    quickSort(a, i + 1, hi)',
  ],
  bitonic: [
    'bitonicSort(a):                        // n là lũy thừa của 2',
    '    for k ← 2, 4, 8, …, n:             // độ dài dãy bitonic',
    '        for j ← k/2, k/4, …, 1:        // khoảng cách so sánh',
    '            for i ← 0 to n − 1 in parallel:',
    '                l ← i XOR j',
    '                if l > i:',
    '                    tăng ← (i AND k) = 0',
    '                    if (a[i] > a[l]) = tăng:',
    '                        swap(a[i], a[l])',
  ],
  shell: [
    'shellSort(a):',
    '    for gap in (57, 23, 10, 4, 1):       // dãy Ciura, chỉ lấy gap < n',
    '        for i ← gap to n − 1:',
    '            j ← i',
    '            while j ≥ gap and a[j − gap] > a[j]:',
    '                swap(a[j − gap], a[j])',
    '                j ← j − gap',
  ],
  insertion: [
    'insertionSort(a):',
    '    for i ← 1 to n − 1:',
    '        j ← i',
    '        while j > 0 and a[j − 1] > a[j]:',
    '            swap(a[j − 1], a[j])',
    '            j ← j − 1',
  ],
  bubble: [
    'bubbleSort(a):',
    '    for end ← n − 1 downto 1:',
    '        swapped ← false',
    '        for i ← 0 to end − 1:',
    '            if a[i] > a[i + 1]:',
    '                swap(a[i], a[i + 1])',
    '                swapped ← true',
    '        // a[end] đã đúng chỗ',
    '        if not swapped: return           // dừng sớm',
  ],
};

export function* countingSortSteps(input) {
  const a = Array.from(input);
  const n = a.length;
  if (!n) return;
  const min = Math.min(...a);
  const max = Math.max(...a);
  const count = new Array(max - min + 1).fill(0);
  yield { t: 'phase', line: 4, via: [1, 2, 3], msg: `lo = ${min}, hi = ${max}: tạo ${count.length} ô đếm, tất cả bằng 0.` };
  for (let i = 0; i < n; i++) {
    count[a[i] - min]++;
    yield { t: 'read', i, line: 6, via: [5], msg: `Đọc a[${i}] = ${a[i]} → đếm[${a[i]}] thành ${count[a[i] - min]}.` };
  }
  yield { t: 'phase', line: 7, msg: 'Đếm xong. Giờ đi từ giá trị nhỏ đến lớn, ghi mỗi giá trị đúng bằng số lần đếm được.' };
  let k = 0;
  for (let v = 0; v < count.length; v++) {
    for (let c = 0; c < count[v]; c++) {
      a[k] = v + min;
      yield { t: 'write', i: k, v: v + min, names: ['k'], line: 10, via: c === 0 ? [8, 9] : [9], msg: `Giá trị ${v + min} xuất hiện ${count[v]} lần → ghi vào a[${k}].` };
      yield { t: 'sorted', i: k, line: 11 };
      k++;
    }
  }
}

export function* radixSortSteps(input) {
  const a = Array.from(input);
  const n = a.length;
  const max = Math.max(...a, 0);
  const names = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn'];
  for (let exp = 1, d = 0; Math.floor(max / exp) > 0; exp *= 10, d++) {
    const digit = (v) => Math.floor(v / exp) % 10;
    const place = names[d] ?? `10^${d}`;
    yield { t: 'phase', line: 4, via: d === 0 ? [1, 2, 3] : [13, 3], msg: `exp = ${exp}: lượt theo chữ số hàng ${place}. Tạo 10 lô rỗng.` };
    const buckets = Array.from({ length: 10 }, () => []);
    for (let i = 0; i < n; i++) {
      buckets[digit(a[i])].push(a[i]);
      yield { t: 'read', i, line: 7, via: [5, 6], msg: `a[${i}] = ${a[i]}: chữ số hàng ${place} là ${digit(a[i])} → cuối lô ${digit(a[i])}.` };
    }
    let k = 0;
    for (let b = 0; b < 10; b++) {
      for (const v of buckets[b]) {
        a[k] = v;
        yield { t: 'write', i: k, v, names: ['k'], line: 11, via: k === 0 ? [8, 9, 10] : [12, 9, 10], msg: `Nối các lô theo thứ tự 0 → 9: lấy ${v} từ lô ${b}, ghi vào a[${k}].` };
        k++;
      }
    }
  }
  for (let i = 0; i < n; i++) yield { t: 'sorted', i, line: 3, via: i === 0 ? [13] : undefined, msg: i === 0 ? 'Đã hết chữ số của số lớn nhất → mảng đã sắp.' : undefined };
}

export function* mergeSortSteps(input) {
  const a = Array.from(input);
  // from: dòng gọi đệ quy dẫn tới lần gọi này (5 hoặc 6) – để vệt "via" chỉ đúng lời gọi.
  function* sort(lo, hi, from) {
    if (lo >= hi) return; // đoạn 1 phần tử: dòng 2–3 được tô qua via của bước trộn kế tiếp
    const mid = (lo + hi) >> 1;
    yield { t: 'range', lo, hi, line: 4, via: from ? [from, 1, 2] : [1, 2], msg: `Chia a[${lo}..${hi}] làm hai nửa tại mid = ${mid}.` };
    yield* sort(lo, mid, 5);
    yield* sort(mid + 1, hi, 6);
    const single = lo === mid || mid + 1 === hi; // có nửa chỉ 1 phần tử → lời gọi đó dừng ở dòng 2–3
    yield { t: 'range', lo, hi, line: 7, via: single ? [5, 6, 2, 3] : [5, 6], msg: `Hai nửa a[${lo}..${mid}] và a[${mid + 1}..${hi}] đã sắp. Chép ra L, R rồi trộn.` };
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;
    let tail = [8, 9, 10, 11]; // các dòng vừa chạy qua trước bước kế tiếp
    while (i < left.length && j < right.length) {
      // L[i] đã chép ra mảng phụ (ô a[lo + i] có thể đã bị ghi đè) → tô ô k sắp ghi và ô của R[j]
      // (ô này chưa bị ghi đè vì k < mid + 1 + j), còn giá trị thật nằm ở title / msg.
      yield {
        t: 'cmp', i: k, j: mid + 1 + j, names: ['k', 'R[j]'], line: 13, via: [...tail, 12], vars: { i, j, k },
        title: `L[${i}] = ${left[i]} và R[${j}] = ${right[j]}`,
        msg: `So sánh hai phần tử đầu: L[${i}] = ${left[i]} và R[${j}] = ${right[j]}; số nhỏ hơn sẽ ghi vào a[${k}].`,
      };
      if (left[i] <= right[j]) {
        a[k] = left[i];
        yield { t: 'write', i: k, v: left[i], names: ['k'], line: 14, msg: `${left[i]} ≤ ${right[j]} → ghi L[${i}] = ${left[i]} vào a[${k}].` };
        i++;
        tail = [15, 19];
      } else {
        a[k] = right[j];
        yield { t: 'write', i: k, v: right[j], names: ['k'], line: 17, via: [16], msg: `${left[i]} > ${right[j]} → ghi R[${j}] = ${right[j]} vào a[${k}].` };
        j++;
        tail = [18, 19];
      }
      k++;
    }
    while (i < left.length) {
      a[k] = left[i];
      yield { t: 'write', i: k, v: left[i], names: ['k'], line: 21, via: [...tail, 12, 20], msg: `R đã hết → chép tiếp ${left[i]} từ L vào a[${k}].` };
      k++;
      i++;
      tail = [22, 23];
    }
    while (j < right.length) {
      a[k] = right[j];
      yield { t: 'write', i: k, v: right[j], names: ['k'], line: 25, via: [...tail, 12, 20, 24], msg: `L đã hết → chép tiếp ${right[j]} từ R vào a[${k}].` };
      k++;
      j++;
      tail = [26, 27];
    }
  }
  yield* sort(0, a.length - 1, 0);
  for (let i = 0; i < a.length; i++) yield { t: 'sorted', i, line: 1 };
}

export function* heapSortSteps(input) {
  const a = Array.from(input);
  const n = a.length;
  // from: dòng gọi siftDown (3 khi dựng heap, 6 khi sửa heap) – cho vệt "via" của bước đầu tiên.
  function* siftDown(start, end, from) {
    let root = start;
    let via = [from, 7, 8, 9];
    while (2 * root + 1 <= end) {
      let child = 2 * root + 1;
      if (child + 1 <= end) {
        yield { t: 'cmp', i: child, j: child + 1, names: ['c', 'c+1'], line: 11, via: [...via, 10], msg: `Chọn con lớn hơn của a[${root}]: a[${child}] = ${a[child]} hay a[${child + 1}] = ${a[child + 1]}.` };
        via = [];
        if (a[child] < a[child + 1]) { child++; via = [12]; }
      } else via = [...via, 10];
      yield { t: 'cmp', i: root, j: child, names: ['root', 'c'], line: 13, via, msg: `Cha a[${root}] = ${a[root]} so với con lớn hơn a[${child}] = ${a[child]}.` };
      if (a[root] >= a[child]) return;
      [a[root], a[child]] = [a[child], a[root]];
      yield { t: 'swap', i: root, j: child, names: ['root', 'c'], line: 14, msg: 'Con lớn hơn cha → đổi chỗ, rồi đi xuống tiếp (root ← c).' };
      root = child;
      via = [15, 8, 9];
    }
  }
  yield { t: 'phase', line: 2, via: [1], msg: 'Dựng max-heap: mỗi cha lớn hơn hai con. Con của i là 2i+1 và 2i+2.' };
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* siftDown(i, n - 1, 3);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    yield { t: 'swap', i: 0, j: end, names: ['0', 'end'], line: 5, via: [4], msg: `Gốc a[0] là số lớn nhất còn lại → đổi về cuối a[${end}].` };
    yield { t: 'sorted', i: end, line: 5 };
    yield { t: 'range', lo: 0, hi: end - 1, line: 6, msg: `Sửa lại heap trong a[0..${end - 1}].` };
    yield* siftDown(0, end - 1, 6);
  }
  if (n) yield { t: 'sorted', i: 0, line: 4, msg: 'Chỉ còn a[0] – số nhỏ nhất – đã đúng chỗ.' };
}

export function* quickSortSteps(input) {
  const a = Array.from(input);
  // from: dòng gọi đệ quy dẫn tới lần gọi này (10 hoặc 11).
  function* sort(lo, hi, from) {
    if (lo > hi) return; // đoạn rỗng: không có gì để vẽ
    if (lo === hi) { yield { t: 'sorted', i: lo, line: 2, via: from ? [from, 1] : [1], msg: `Đoạn a[${lo}..${hi}] chỉ có 1 phần tử → đã đúng chỗ.` }; return; }
    yield { t: 'range', lo, hi, line: 1, via: from ? [from] : undefined, msg: `Phân hoạch đoạn a[${lo}..${hi}].` };
    const p = a[hi];
    yield { t: 'pivot', i: hi, line: 3, via: [2], msg: `Chọn pivot là phần tử cuối: p = a[${hi}] = ${p}.` };
    let i = lo;
    let via = [4, 5];
    for (let j = lo; j < hi; j++) {
      yield { t: 'cmp', i: j, j: hi, names: ['j', 'p'], line: 6, via, msg: `a[${j}] = ${a[j]} ${a[j] < p ? '<' : '≥'} p = ${p}${a[j] < p ? ' → đưa sang vùng bên trái.' : ' → để yên.'}` };
      via = [5];
      if (a[j] < p) {
        if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; yield { t: 'swap', i, j, line: 7, msg: `swap(a[${i}], a[${j}]): vùng nhỏ hơn pivot dài thêm 1, i ← ${i + 1}.` }; }
        i++;
        via = [8, 5]; // i ← i + 1 rồi quay lại đầu vòng for
      }
    }
    if (i !== hi) { [a[i], a[hi]] = [a[hi], a[i]]; yield { t: 'swap', i, j: hi, names: ['i', 'hi'], line: 9, msg: `Đưa pivot ${p} về a[${i}]: bên trái nhỏ hơn, bên phải lớn hơn hoặc bằng.` }; }
    yield { t: 'sorted', i, line: 9, msg: `Pivot ${p} đã đúng chỗ ở a[${i}]. Làm tiếp hai đoạn hai bên.` };
    yield* sort(lo, i - 1, 10);
    yield* sort(i + 1, hi, 11);
  }
  yield* sort(0, a.length - 1, 0);
}

export function* bitonicSortSteps(input) {
  const a = Array.from(input);
  const n = a.length;
  if (n & (n - 1)) throw new RangeError('Bản từng bước của bitonic sort cần n là lũy thừa của 2');
  for (let k = 2; k <= n; k *= 2) {
    for (let j = k >> 1; j > 0; j >>= 1) {
      yield { t: 'phase', line: 3, via: j === k >> 1 ? (k === 2 ? [1, 2] : [2]) : undefined, msg: `k = ${k}, j = ${j}: mọi cặp (i, i XOR ${j}) so sánh cùng lúc – trên GPU đây là MỘT lượt vẽ.` };
      for (let i = 0; i < n; i++) {
        const l = i ^ j;
        if (l <= i) continue;
        const up = (i & k) === 0;
        yield { t: 'cmp', i, j: l, names: ['i', 'l'], line: 8, via: [4, 5, 6, 7], msg: `Cặp (${i}, ${l}) cần ${up ? 'tăng' : 'giảm'} dần: a[${i}] = ${a[i]} và a[${l}] = ${a[l]}.` };
        if ((a[i] > a[l]) === up) { [a[i], a[l]] = [a[l], a[i]]; yield { t: 'swap', i, j: l, names: ['i', 'l'], line: 9, msg: 'Sai chiều → đổi chỗ.' }; }
      }
    }
  }
  for (let i = 0; i < n; i++) yield { t: 'sorted', i, line: 1 };
}

export function* shellSortSteps(input, gaps) {
  const a = Array.from(input);
  const n = a.length;
  const list = gaps ?? [57, 23, 10, 4, 1].filter((g) => g < n);
  for (const gap of list) {
    yield { t: 'phase', line: 2, via: gap === list[0] ? [1] : undefined, msg: `gap = ${gap}: sắp xếp chèn các phần tử cách nhau ${gap} ô${gap === 1 ? ' – lượt cuối chính là insertion sort, nhưng mảng đã gần có thứ tự' : ''}.` };
    for (let i = gap; i < n; i++) {
      let j = i;
      let via = [3, 4];
      while (j >= gap) {
        yield { t: 'cmp', i: j - gap, j, names: ['j−gap', 'j'], line: 5, via, msg: `a[${j - gap}] = ${a[j - gap]} và a[${j}] = ${a[j]} (cách ${gap} ô).` };
        if (a[j - gap] <= a[j]) break;
        [a[j - gap], a[j]] = [a[j], a[j - gap]];
        yield { t: 'swap', i: j - gap, j, names: ['j−gap', 'j'], line: 6, msg: `Số lớn hơn đứng trước → đổi chỗ, j ← ${j - gap}.` };
        j -= gap;
        via = [7];
      }
    }
  }
  for (let i = 0; i < n; i++) yield { t: 'sorted', i, line: 1 };
}

export function* insertionSortSteps(input) {
  const a = Array.from(input);
  const n = a.length;
  for (let i = 1; i < n; i++) {
    let j = i;
    let via = i === 1 ? [1, 2, 3] : [2, 3];
    while (j > 0) {
      yield { t: 'cmp', i: j - 1, j, names: ['j−1', 'j'], line: 4, via, msg: `Chèn ${a[j]} vào phần đã sắp bên trái: so với a[${j - 1}] = ${a[j - 1]}.` };
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      yield { t: 'swap', i: j - 1, j, names: ['j−1', 'j'], line: 5, msg: `${a[j]} > ${a[j - 1]} → đổi chỗ, j ← ${j - 1}.` };
      j--;
      via = [6];
    }
  }
  for (let i = 0; i < n; i++) yield { t: 'sorted', i, line: 1 };
}

export function* bubbleSortSteps(input) {
  const a = Array.from(input);
  const n = a.length;
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    let via = end === n - 1 ? [1, 2, 3, 4] : [2, 3, 4];
    for (let i = 0; i < end; i++) {
      yield { t: 'cmp', i, j: i + 1, names: ['i', 'i+1'], line: 5, via, msg: `So sánh hai ô kề nhau: a[${i}] = ${a[i]} và a[${i + 1}] = ${a[i + 1]}.` };
      via = [4];
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swapped = true;
        yield { t: 'swap', i, j: i + 1, names: ['i', 'i+1'], line: 6, msg: `${a[i + 1]} > ${a[i]} → đổi chỗ; số lớn "nổi" dần về cuối.` };
        via = [7, 4]; // swapped ← true rồi quay lại đầu vòng for i
      }
    }
    yield { t: 'sorted', i: end, line: 8, msg: `Hết lượt: số lớn nhất còn lại ${a[end]} đã về a[${end}].` };
    if (!swapped) {
      yield { t: 'phase', line: 9, msg: 'Cả lượt không đổi chỗ lần nào (swapped = false) → mảng đã có thứ tự, dừng sớm.' };
      for (let i = 0; i < end; i++) yield { t: 'sorted', i, line: 9 };
      return;
    }
  }
  if (n) yield { t: 'sorted', i: 0, line: 2, msg: 'Hết các lượt: a[0] còn lại là số nhỏ nhất, đã đúng chỗ.' };
}

export const STEP_SORTS = {
  counting: countingSortSteps,
  radix: radixSortSteps,
  merge: mergeSortSteps,
  heap: heapSortSteps,
  quick: quickSortSteps,
  bitonic: bitonicSortSteps,
  shell: shellSortSteps,
  insertion: insertionSortSteps,
  bubble: bubbleSortSteps,
};

// Áp một bước lên mảng (dùng chung cho giao diện và cho test).
export function applyStep(a, s) {
  if (s.t === 'swap') { const x = a[s.i]; a[s.i] = a[s.j]; a[s.j] = x; }
  else if (s.t === 'write') a[s.i] = s.v;
}
