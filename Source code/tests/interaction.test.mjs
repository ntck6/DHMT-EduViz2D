import test from 'node:test';
import assert from 'node:assert/strict';
import { createDoubleTap, createSelection, dragAction, nearestEdge, wheelZoomFactor } from '../js/core/interaction.js';
import { isTextEntry } from '../js/core/input.js';

test('createSelection: chọn, bỏ chọn và chỉ báo khi thật sự đổi', () => {
  const changes = [];
  const selection = createSelection((id) => changes.push(id));
  assert.equal(selection.has, false);
  selection.set(3);
  selection.set(3); // chọn lại đúng phần tử đang chọn: không báo
  assert.equal(selection.id, 3);
  selection.clear();
  assert.equal(selection.id, -1);
  assert.deepEqual(changes, [3, -1]);
});

test('createSelection: tách clear ra dùng riêng vẫn đúng', () => {
  const selection = createSelection();
  const { clear } = selection;
  selection.set(2);
  clear();
  assert.equal(selection.id, -1);
});

test('isTextEntry: Esc / Delete chỉ bị bỏ qua khi đang gõ chữ', () => {
  const at = (target) => isTextEntry({ target });
  assert.equal(at({ tagName: 'INPUT', type: 'text' }), true);
  assert.equal(at({ tagName: 'INPUT', type: 'number' }), true);
  assert.equal(at({ tagName: 'TEXTAREA' }), true);
  assert.equal(at({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(at({ tagName: 'INPUT', type: 'range' }), false); // vừa kéo thanh trượt
  assert.equal(at({ tagName: 'BUTTON' }), false); // vừa bấm nút
  assert.equal(at({ tagName: 'SELECT' }), false);
  assert.equal(at({ tagName: 'CANVAS' }), false);
});

test('dragAction: chuột trái di chuyển, chuột phải đổi giá trị, cảm ứng theo chế độ đã chọn', () => {
  assert.equal(dragAction({ button: 0, pointerType: 'mouse' }), 'move');
  assert.equal(dragAction({ button: 2, pointerType: 'mouse' }), 'value');
  assert.equal(dragAction({ button: 1, pointerType: 'mouse' }), null); // nút giữa: không làm gì
  assert.equal(dragAction({ button: 0, pointerType: 'touch' }, 'value'), 'value');
  assert.equal(dragAction({ button: 0, pointerType: 'pen' }, 'move'), 'move');
  assert.equal(dragAction({ button: 2, pointerType: 'pen' }, 'move'), 'value'); // nút bên thân bút
});

test('createDoubleTap: hai lần nhấn gần nhau là bấm đúp, lần thứ ba thì không', () => {
  const isDouble = createDoubleTap({ maxMs: 300, maxPx: 8 });
  assert.equal(isDouble(100, 100, 0), false);
  assert.equal(isDouble(103, 102, 200), true);
  assert.equal(isDouble(103, 102, 250), false); // bắt đầu lại từ đầu
});

test('createDoubleTap: quá lâu hoặc quá xa thì không phải bấm đúp', () => {
  const isDouble = createDoubleTap({ maxMs: 300, maxPx: 8 });
  isDouble(0, 0, 0);
  assert.equal(isDouble(0, 0, 500), false); // quá 300 ms
  assert.equal(isDouble(30, 0, 600), false); // lệch 30 px
});

test('wheelZoomFactor: lăn lên phóng to, lăn xuống thu nhỏ, hai chiều triệt tiêu', () => {
  assert.ok(wheelZoomFactor(-100) > 1);
  assert.ok(wheelZoomFactor(100) < 1);
  assert.ok(Math.abs(wheelZoomFactor(100) * wheelZoomFactor(-100) - 1) < 1e-12);
  assert.equal(wheelZoomFactor(3, 1), wheelZoomFactor(48, 0)); // 3 dòng = 48 px
  assert.equal(wheelZoomFactor(5000), wheelZoomFactor(200)); // chặn giá trị quá lớn
});

test('nearestEdge: tìm đúng cạnh và điểm chiếu của hình vuông', () => {
  const square = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
  const right = nearestEdge(square, { x: 12, y: 4 });
  assert.equal(right.index, 1); // cạnh nối đỉnh 1 và đỉnh 2
  assert.deepEqual(right.point, { x: 10, y: 4 });
  assert.equal(right.distance, 2);
  assert.equal(nearestEdge(square, { x: -1, y: 5 }).index, 3); // cạnh khép kín: đỉnh 3 → đỉnh 0
});
