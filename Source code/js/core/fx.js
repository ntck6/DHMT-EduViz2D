// Hiệu ứng dùng chung cho các bài: chuyển động lò xo, khối có chiều sâu, gạch chéo, gợn sóng.
// Học từ các video trực quan hóa giải thuật: phần tử là "khối" có mặt bên và bóng đổ, phần tử
// đang xét được nhấc lên, phần bị loại phủ sọc chéo, kết quả bật nảy và tỏa gợn sóng.
// Không dùng DOM nên kiểm tra được bằng node --test (trừ các hàm vẽ nhận Graphics).
import { reducedMotion } from './theme.js';

// ---- Lò xo: chuyển động tự nhiên, có thể vượt đích một chút rồi về (overshoot) ----------------
// const s = spring(0); mỗi khung hình: stepSpring(s, đích, dt); dùng s.x.
// stiffness lớn → nhanh; damping nhỏ → nảy nhiều. Ngắt giữa chừng được: đổi đích là đi tiếp.
export function spring(x = 0) {
  return { x, v: 0 };
}

export function stepSpring(s, target, dt, { stiffness = 220, damping = 20 } = {}) {
  if (reducedMotion()) { s.x = target; s.v = 0; return s.x; }
  // Chia nhỏ bước thời gian để không nổ số khi khung hình chậm.
  const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a = stiffness * (target - s.x) - damping * s.v;
    s.v += a * h;
    s.x += s.v * h;
  }
  if (Math.abs(target - s.x) < 0.001 && Math.abs(s.v) < 0.001) { s.x = target; s.v = 0; }
  return s.x;
}

export const easeOutBack = (t) => {
  const c = 1.70158;
  const u = Math.min(Math.max(t, 0), 1) - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

// ---- Sọc chéo 45° trong một hình chữ nhật (phần tử đã bị loại) ---------------------------------
export function hatch(g, x, y, w, h, { spacing = 7, color, alpha = 0.35, width = 1.5, inset = 3 } = {}) {
  const x0 = x + inset;
  const y0 = y + inset;
  const ww = w - 2 * inset;
  const hh = h - 2 * inset;
  for (let c = -hh; c < ww; c += spacing) {
    const t0 = Math.max(0, -c);
    const t1 = Math.min(hh, ww - c);
    if (t1 <= t0) continue;
    g.moveTo(x0 + c + t0, y0 + hh - t0).lineTo(x0 + c + t1, y0 + hh - t1);
  }
  g.stroke({ width, color, alpha });
}

// ---- Khối có chiều sâu: bóng đổ + mặt bên + mặt trên ------------------------------------------
// lift: độ nhấc lên (px) – bóng nhỏ và nhạt đi khi khối càng cao.
export function block(g, x, y, w, h, { face, side, edge, edgeWidth = 1.5, depth = 7, radius = 9, alpha = 1, lift = 0, shadow = 0x000000 }) {
  const baseY = y + lift;
  const k = Math.max(0.35, 1 - lift / 60);
  g.ellipse(x + w / 2, baseY + h + depth + 5, (w / 2) * k, 4 * k).fill({ color: shadow, alpha: 0.16 * alpha * k });
  g.roundRect(x, y + depth, w, h, radius).fill({ color: side, alpha });
  g.roundRect(x, y, w, h, radius).fill({ color: face, alpha });
  if (edge !== undefined) g.roundRect(x, y, w, h, radius).stroke({ width: edgeWidth, color: edge, alpha });
}

// ---- Gợn sóng tỏa ra (khi tìm thấy / hoàn thành) ---------------------------------------------
// const ripples = []; addRipple(ripples, x, y); mỗi khung hình: drawRipples(g, ripples, dt, màu).
export function addRipple(list, x, y, { delay = 0, from = 20, to = 90, life = 0.9 } = {}) {
  if (reducedMotion()) return;
  list.push({ x, y, t: -delay, from, to, life });
}

export function drawRipples(g, list, dt, color) {
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    r.t += dt;
    if (r.t >= r.life) { list.splice(i, 1); continue; }
    if (r.t < 0) continue;
    const p = r.t / r.life;
    const radius = r.from + (r.to - r.from) * (1 - (1 - p) ** 3);
    g.circle(r.x, r.y, radius).stroke({ width: 3 * (1 - p) + 1, color, alpha: 0.55 * (1 - p) });
  }
  return list.length > 0;
}
