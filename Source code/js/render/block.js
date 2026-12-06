// Khối bo góc dùng chung cho mọi bài (cột của Sắp xếp, ô của Tìm kiếm, đĩa của Tháp Hà Nội). Tách từ
// js/cs/sorting.js ngày 06/12/2026. Chỉ ghi số vào cảnh của js/render/hybrid.js → thư viện NetV.js vẽ.
//
// NetV.js không có hình chữ nhật bo góc, nên một khối gồm: mép dưới (màu đậm, tạo độ dày) + thân + dải trên
// giữa hai góc bo + 2 hình tròn ở góc. Mọi mảnh cùng trượt x0 → x1, cùng nảy `arc` nên luôn khít nhau.
//   - Các mảnh CHỒNG lên nhau OV = 1 px: NetV.js cắt cạnh hình chữ nhật cứng (step, không khử răng cưa),
//     hai mảnh chỉ chạm mép thì ở tọa độ lẻ có thể hở một hàng điểm ảnh.
//   - Hình tròn góc: NetV.js làm mờ mép tròn vào trong khoảng 2 px (smoothstep), mép đậm 50 % ở r − 1.
//     Bán kính rr + 1 đưa mép đó trùng mép hình chữ nhật → góc bo liền với cạnh.
//   - Hình tròn vẽ ngay sau hình chữ nhật cuối của chính khối (circleAfter) để khối vẽ sau che được góc của nó.
import { writeCircleMark, writeRectMark } from './hybrid.js';

const OV = 1;

/** Pha màu a về phía màu b theo tỉ lệ k (0..1); màu là số 0xrrggbb. */
export function mixColor(a, b, k) {
  const ch = (c, sh) => (c >> sh) & 255;
  const m = (sh) => Math.round(ch(a, sh) + (ch(b, sh) - ch(a, sh)) * k);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}

/**
 * Ghi một khối vào cảnh. `at = { nr, nc }`: số hình chữ nhật, hình tròn đã ghi – hàm tăng hai số này.
 * b: { x0, x1, top0, top1, w, h0, h1, face, side?, depth, radius, arc = 0 }
 *   mép trái đi từ x0 tới x1, đỉnh khối từ top0 tới top1, chiều cao h0 → h1 (theo t của bộ vẽ);
 *   depth: độ dày mép dưới (0 = khối phẳng, chỉ 1 hình chữ nhật); radius: bán kính góc bo tối đa;
 *   side: màu mép dưới, mặc định = face pha đen 28 %.
 */
export function writeBlock(scene, at, { x0, x1, top0, top1, w, h0, h1, face, side, depth, radius, arc = 0 }) {
  const R = scene.rects;
  const C = scene.circles;
  const Hmin = Math.min(h0, h1);
  if (depth <= 0 || Hmin <= depth + 2) {
    writeRectMark(R, at.nr++, x0, top0, x1, top1, w, h1, face, 1, h0, arc);
    return;
  }
  const edge = side ?? mixColor(face, 0x000000, 0.28);
  const bottom0 = top0 + h0;
  const bottom1 = top1 + h1;
  writeRectMark(R, at.nr++, x0, bottom0 - depth - OV, x1, bottom1 - depth - OV, w, depth + OV, edge, 1, depth + OV, arc);
  const rr = Math.min(radius, w * 0.3, (Hmin - depth) / 2);
  if (rr < 1.5) {
    writeRectMark(R, at.nr++, x0, top0, x1, top1, w, h1 - depth, face, 1, h0 - depth, arc);
    return;
  }
  writeRectMark(R, at.nr++, x0, top0 + rr - OV, x1, top1 + rr - OV, w, h1 - depth - rr + OV, face, 1, h0 - depth - rr + OV, arc);
  writeRectMark(R, at.nr++, x0 + rr, top0, x1 + rr, top1, w - 2 * rr, rr, face, 1, rr, arc);
  for (const cx of [rr, w - rr]) {
    scene.circleAfter[at.nc] = at.nr - 1;
    writeCircleMark(C, at.nc++, x0 + cx, top0 + rr, x1 + cx, top1 + rr, rr + 1, face, 1, arc);
  }
}
