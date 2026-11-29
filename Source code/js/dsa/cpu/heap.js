// Hàng đợi ưu tiên bằng heap nhị phân (min-heap) – A. Không dùng DOM → kiểm tra bằng node --test.
//
// Dùng ở:
//   - merge.js: trộn k khối đã sắp (cách lai CPU+GPU của B, theo [3]);
//   - bài Đồ thị: Dijkstra, A*, Prim lấy đỉnh có khoảng cách nhỏ nhất.
//
//   const heap = createMinHeap((a, b) => a.dist - b.dist);   // compare < 0 nghĩa là a ưu tiên hơn b
//   heap.push({ node: 3, dist: 7 });
//   heap.peek();   // phần tử nhỏ nhất, không lấy ra
//   heap.pop();    // lấy ra phần tử nhỏ nhất (undefined nếu rỗng)
//   heap.size;
//
// Mảng items lưu cây nhị phân đầy đủ: con của ô i là 2i+1 và 2i+2, cha của ô i là ⌊(i−1)/2⌋.
// push và pop là O(log n), peek là O(1).
export function createMinHeap(compare = (a, b) => a - b) {
  const items = [];

  function siftUp(i) {
    const x = items[i];
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (compare(x, items[parent]) >= 0) break;
      items[i] = items[parent]; // dời cha xuống thay vì đổi chỗ từng cặp → ít phép gán hơn
      i = parent;
    }
    items[i] = x;
  }

  function siftDown(i) {
    const n = items.length;
    const x = items[i];
    for (;;) {
      let child = 2 * i + 1;
      if (child >= n) break;
      if (child + 1 < n && compare(items[child + 1], items[child]) < 0) child++;
      if (compare(items[child], x) >= 0) break;
      items[i] = items[child];
      i = child;
    }
    items[i] = x;
  }

  return {
    get size() { return items.length; },
    peek() { return items[0]; },
    push(x) {
      items.push(x);
      siftUp(items.length - 1);
    },
    pop() {
      if (items.length === 0) return undefined;
      const top = items[0];
      const last = items.pop();
      if (items.length > 0) {
        items[0] = last;
        siftDown(0);
      }
      return top;
    },
    clear() { items.length = 0; },
  };
}
