import test from 'node:test';
import assert from 'node:assert/strict';
import { parseList, parseIntIn, sortedSlot, firstDescent } from '../js/core/value-input.js';

test('parseList: tách theo dấu phẩy, khoảng trắng, chấm phẩy', () => {
  assert.deepEqual(parseList('5, 12 8;3', { min: 1, max: 100 }).values, [5, 12, 8, 3]);
});

test('parseList: báo lỗi mục sai đầu tiên, số ngoài khoảng, số thực, quá ít số', () => {
  assert.match(parseList('5, a, 7', { min: 1, max: 100 }).error, /"a"/);
  assert.ok(parseList('0, 5', { min: 1, max: 100 }).error);
  assert.ok(parseList('2.5, 3', { min: 1, max: 100 }).error);
  assert.ok(parseList('5', { min: 1, max: 100 }).error);
  assert.ok(parseList('   ', { min: 1, max: 100 }).error);
});

test('parseIntIn: số nguyên trong khoảng', () => {
  assert.equal(parseIntIn('20', 2, 65536).value, 20);
  assert.equal(parseIntIn(' 7 ', 2, 10).value, 7);
  assert.ok(parseIntIn('1', 2, 10).error);
  assert.ok(parseIntIn('abc', 2, 10).error);
  assert.ok(parseIntIn('3.5', 2, 10).error);
});

test('sortedSlot: khoảng giá trị giữ mảng tăng dần', () => {
  assert.deepEqual(sortedSlot([1, 5, 9], 1), [1, 9]);
  assert.deepEqual(sortedSlot([1, 5, 9], 0), [-Infinity, 5]);
  assert.deepEqual(sortedSlot([1, 5, 9], 2), [5, Infinity]);
});

test('firstDescent: vị trí đầu tiên sai thứ tự tăng dần', () => {
  assert.equal(firstDescent([1, 3, 2]), 2);
  assert.equal(firstDescent([1, 1, 2]), -1);
});
