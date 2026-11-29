// Giữ đúng giao diện hàm giữa 3 người (KE_HOACH_DSA.md mục 2): mỗi file trong js/dsa/ phải xuất đúng
// tên hàm đã thống nhất. File nào còn là khung (READY = false) thì gọi phải báo "chưa làm".
// Khi B / C làm xong và đặt READY = true, test này vẫn đạt; test đúng-sai của từng hàm nằm ở file riêng.
import test from 'node:test';
import assert from 'node:assert/strict';

const INTERFACE = {
  '../js/dsa/cpu/sort.js': ['countingSort', 'radixSort', 'mergeSort', 'heapSort', 'quickSort', 'bitonicSort', 'shellSort', 'insertionSort', 'bubbleSort', 'SORTS'],
  '../js/dsa/cpu/steps.js': ['STEP_SORTS', 'CODE', 'applyStep'],
  '../js/dsa/cpu/heap.js': ['createMinHeap'],
  '../js/dsa/cpu/merge.js': ['kWayMerge', 'pairwiseMerge', 'splitBlocks'],
  '../js/dsa/gpu/sort.js': ['createGpuSorter', 'READY'],
  '../js/dsa/gpu/search.js': ['createGpuSearch', 'READY'],
  '../js/dsa/gpu/grid.js': ['createGridPaths', 'READY'],
  '../js/dsa/gpu/floyd.js': ['createGpuFloyd', 'READY'],
  '../js/dsa/gpu/scan.js': ['createGpuScan', 'READY'],
  '../js/dsa/hybrid/sort.js': ['hybridSort', 'READY'],
  '../js/dsa/hybrid/search.js': ['hybridSearch', 'READY'],
};

for (const [file, names] of Object.entries(INTERFACE)) {
  test(`${file.replace('../js/dsa/', '')} xuất đúng tên hàm đã thống nhất`, async () => {
    const mod = await import(file);
    for (const name of names) assert.ok(name in mod, `thiếu ${name}`);
    if (mod.READY === false) {
      const fn = mod[names[0]];
      assert.throws(() => fn({}, {}), /chưa làm/, 'file khung phải báo rõ "chưa làm"');
    }
  });
}
