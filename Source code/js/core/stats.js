// Số đo nhỏ về một mảng, dùng để hiện cho người học. Không dùng DOM nên kiểm tra được bằng node --test.

// Số cặp sai thứ tự (nghịch thế): số cặp i < j mà a[i] > a[j]. Mảng đã sắp tăng dần có 0 cặp.
// Mỗi lần đổi chỗ hai phần tử KỀ NHAU đang sai thứ tự giảm đúng 1 cặp – đó là lý do Bubble sort
// cần đúng bằng số nghịch thế lần đổi chỗ. Đếm bằng trộn (merge) trong O(n log n).
export function countInversions(values) {
  const a = Array.from(values);
  const tmp = new Array(a.length);
  let count = 0;
  for (let width = 1; width < a.length; width *= 2) {
    for (let lo = 0; lo < a.length; lo += 2 * width) {
      const mid = Math.min(lo + width, a.length);
      const hi = Math.min(lo + 2 * width, a.length);
      let i = lo;
      let j = mid;
      let k = lo;
      while (i < mid && j < hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { tmp[k++] = a[j++]; count += mid - i; }
      }
      while (i < mid) tmp[k++] = a[i++];
      while (j < hi) tmp[k++] = a[j++];
      for (let t = lo; t < hi; t++) a[t] = tmp[t];
    }
  }
  return count;
}
