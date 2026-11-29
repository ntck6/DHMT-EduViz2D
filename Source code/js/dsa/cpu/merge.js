// Trộn k khối đã sắp thành một mảng – A. Không dùng DOM → kiểm tra bằng node --test.
//
// Đây là bước "CPU trộn" của cách lai CPU+GPU (KE_HOACH_DSA.md, bài 1; cách làm theo [3]):
// GPU (C) sắp từng khối → chép về → B gọi kWayMerge để trộn trên CPU.
//
//   kWayMerge([Float32Array.of(1, 4, 9), Float32Array.of(2, 3), Float32Array.of()])  // → [1, 2, 3, 4, 9]
//
// Cách làm: min-heap giữ CHỈ SỐ các khối còn phần tử, so theo phần tử đầu của khối. Mỗi lần lấy khối
// ở đỉnh heap, chép phần tử đầu của nó ra, tiến con trỏ, rồi đẩy khối đó xuống đúng chỗ trong heap.
// Thời gian O(N log k) với N tổng số phần tử; bộ nhớ thêm O(k) ngoài mảng kết quả.
// Hai phần tử bằng nhau thì khối có chỉ số nhỏ ra trước → trộn ổn định.
//
// Vì sao không dùng createMinHeap (heap.js) ở đây: bước trộn nằm trong T_trộn – con số cần đo của
// cách lai – nên viết heap riêng cho số: phần tử đầu mỗi khối để sẵn trong heads (Float64Array),
// "thay đỉnh rồi đẩy xuống" một lần thay cho pop + push, không gọi hàm so sánh. Nhanh hơn ~3 lần.
// k = 2 trộn thẳng không cần heap.
//
// Mỗi khối PHẢI đã sắp tăng dần (hàm không kiểm tra để giữ tốc độ; test kiểm tra thay).
// Khối có thể rỗng, dài ngắn khác nhau; phần tử +∞ (bitonic trên GPU đệm cho đủ 2ᵏ) cũng trộn đúng.

function mergeTwo(a, b, out) {
  let i = 0;
  let j = 0;
  let k = 0;
  while (i < a.length && j < b.length) out[k++] = a[i] <= b[j] ? a[i++] : b[j++];
  while (i < a.length) out[k++] = a[i++];
  while (j < b.length) out[k++] = b[j++];
  return out;
}

export function kWayMerge(blocks) {
  let total = 0;
  for (const block of blocks) total += block.length;
  const out = new Float32Array(total);
  const live = [];
  for (let b = 0; b < blocks.length; b++) if (blocks[b].length > 0) live.push(blocks[b]);
  if (live.length === 0) return out;
  if (live.length === 1) { out.set(live[0]); return out; }
  if (live.length === 2) return mergeTwo(live[0], live[1], out);

  const k = live.length;
  const pos = new Int32Array(k); // con trỏ tới phần tử đầu còn lại của mỗi khối
  const heads = new Float64Array(k); // phần tử đầu hiện tại của mỗi khối
  const heap = new Int32Array(k); // chỉ số khối, sắp theo heads (bằng nhau thì chỉ số nhỏ trước)
  let size = k;
  for (let b = 0; b < k; b++) { heads[b] = live[b][0]; heap[b] = b; }
  // less(x, y): khối x ra trước khối y?
  const less = (x, y) => heads[x] < heads[y] || (heads[x] === heads[y] && x < y);

  function siftDown(i) {
    const x = heap[i];
    for (;;) {
      let c = 2 * i + 1;
      if (c >= size) break;
      if (c + 1 < size && less(heap[c + 1], heap[c])) c++;
      if (!less(heap[c], x)) break;
      heap[i] = heap[c];
      i = c;
    }
    heap[i] = x;
  }
  for (let i = (size >> 1) - 1; i >= 0; i--) siftDown(i);

  let o = 0;
  while (size > 1) {
    const b = heap[0];
    out[o++] = heads[b];
    const p = ++pos[b];
    if (p < live[b].length) heads[b] = live[b][p]; // khối còn phần tử: thay đỉnh bằng phần tử kế
    else heap[0] = heap[--size]; // khối hết: đưa phần tử cuối heap lên đỉnh
    siftDown(0);
  }
  // Chỉ còn một khối: chép thẳng phần còn lại.
  const b = heap[0];
  out.set(live[b].subarray ? live[b].subarray(pos[b]) : live[b].slice(pos[b]), o);
  return out;
}

// Trộn TỪNG CẶP theo vòng: vòng 1 trộn khối 0+1, 2+3, …; vòng 2 trộn các kết quả lại theo cặp; …
// đến khi còn một mảng. Mỗi vòng đọc và ghi lại toàn bộ dữ liệu → ⌈log₂ k⌉ lượt qua bộ nhớ, so với
// MỘT lượt của kWayMerge. Đây là MỐC SO SÁNH cho giả thuyết G1 (Ch4): [1] chỉ ra trộn nhiều nhánh
// một lượt tiết kiệm băng thông bộ nhớ (mục 6.2). Kết quả giống hệt kWayMerge (cũng ổn định).
export function pairwiseMerge(blocks) {
  let round = blocks.filter((b) => b.length > 0).map((b) => Float32Array.from(b));
  if (round.length === 0) return new Float32Array(0);
  while (round.length > 1) {
    const next = [];
    for (let i = 0; i < round.length; i += 2) {
      if (i + 1 === round.length) { next.push(round[i]); continue; } // khối lẻ đi thẳng sang vòng sau
      next.push(mergeTwo(round[i], round[i + 1], new Float32Array(round[i].length + round[i + 1].length)));
    }
    round = next;
  }
  return round[0];
}

// Chia mảng thành k khối gần bằng nhau (khối đầu dài hơn tối đa 1 phần tử). Dùng cho cách lai:
// mỗi khối gửi lên GPU sắp riêng. Mảng kiểu TypedArray thì trả về các view (subarray) – không chép
// dữ liệu; Array thường thì trả về các bản chép (slice).
export function splitBlocks(a, k) {
  const n = a.length;
  const cut = a.subarray ? (s, e) => a.subarray(s, e) : (s, e) => a.slice(s, e);
  const parts = Math.max(1, Math.min(k, n || 1));
  const blocks = [];
  let start = 0;
  for (let b = 0; b < parts; b++) {
    const len = Math.floor(n / parts) + (b < n % parts ? 1 : 0);
    blocks.push(cut(start, start + len));
    start += len;
  }
  return blocks;
}
