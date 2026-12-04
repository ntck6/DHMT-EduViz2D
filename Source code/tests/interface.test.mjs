// Giữ đúng giao diện hàm giữa 3 người (KE_HOACH_DSA.md mục 2: một bộ vẽ Lai dùng thư viện NetV.js).
// Mỗi file phải xuất đúng tên đã thống nhất. File nào còn là khung (READY = false) thì gọi phải báo "chưa làm".
import test from 'node:test';
import assert from 'node:assert/strict';

const INTERFACE = {
  '../js/dsa/cpu/sort.js': ['countingSort', 'radixSort', 'mergeSort', 'heapSort', 'quickSort', 'bitonicSort', 'shellSort', 'insertionSort', 'bubbleSort', 'SORTS'],
  '../js/dsa/cpu/steps.js': ['STEP_SORTS', 'CODE', 'applyStep'],
  '../js/dsa/cpu/heap.js': ['createMinHeap'],
  '../js/render/hybrid.js': ['createHybridRenderer', 'MARK_FLOATS', 'LAYERS', 'markCounts', 'createScene', 'writeRectMark', 'writeCircleMark', 'writeLinkMark', 'READY'],
  '../js/render/cpu-part.js': ['createCpuPart', 'READY'],
  '../js/render/netv-part.js': ['createNetVPart', 'READY'],
};

for (const [file, names] of Object.entries(INTERFACE)) {
  test(`${file.replace('../js/', '')} xuất đúng tên hàm đã thống nhất`, async () => {
    const mod = await import(file);
    for (const name of names) assert.ok(name in mod, `thiếu ${name}`);
    if (mod.READY === false) {
      const fn = mod[names[0]];
      assert.throws(() => fn({}, {}), /chưa làm/, 'file khung phải báo rõ "chưa làm"');
    }
  });
}
