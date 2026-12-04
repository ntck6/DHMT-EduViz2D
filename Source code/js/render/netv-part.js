// Phần GPU của bộ vẽ Lai (js/render/hybrid.js): GỌI THƯ VIỆN NetV.js [3] (lib/netv.min.js, giấy phép MIT,
// bản 1.2.0-alpha.0, nhánh dev của github.com/ZJUVAG/NetV.js). Người phụ trách: C.
// Ngày 05/12/2026 thay cho phần GPU tự viết trước đây (shader + instancing viết tay).
//
// Thư viện làm những gì (bài [3], Reference/Han-et-al-2021.pdf, và mã nguồn NetV.js):
//   (N1) Mục 3.2.2, trang 3: Rendering Engine đổi kiểu, vị trí phần tử thành biến shader → nạp buffer WebGL
//        → chuyển lên GPU rồi vẽ.
//   (N2) Mục 3.2.2, trang 3: cập nhật buffer BỊ ĐỘNG – mã nguồn: khi sửa hơn 100 phần tử, vị trí chỉ được
//        ghi lại buffer một lần lúc vẽ (renderer/index.ts, shouldLazyUpdate).
//   (N3) Mã nguồn renderer/ (bài báo không ghi): context 'webgl2', GLSL ES 3.00; mọi nút dùng chung một hình
//        chữ nhật 4 đỉnh, thuộc tính riêng lưu một lần (vertexAttribDivisor = 1), mỗi loại (cạnh, nút) MỘT
//        lệnh drawArraysInstanced; fragment shader cắt hình chữ nhật thành hình tròn.
//   Ứng với 8 bước của [6] Parisi chương 2: bước 1–2 (canvas, context WebGL 2) và 3–8 (viewport, buffer,
//   ma trận 3×3 pixel → clip, shader, uniform, vẽ) đều nằm TRONG thư viện; phần này chỉ đưa dữ liệu vào.
//
// Phần này làm gì:
//   - upload(scene, counts): đổi cảnh của hybrid.js thành nút / cạnh của NetV.js:
//       rects → nút shape 'rect' (tâm = góc trên trái + nửa kích thước), circles → nút shape 'circle',
//       links → cạnh nối hai nút tròn. Mọi hình strokeWidth = 0 (không viền).
//     Cảnh đổi ít (vài cột đổi màu, đổi chỗ) → chỉ gọi hàm đặt kiểu của đúng các phần tử đó (node.fill(),
//     node.position() …). Đổi nhiều (> 1/4 số phần tử) hoặc đổi số phần tử → nạp lại toàn bộ bằng netv.data().
//   - draw(t): dời các hình đang trượt tới vị trí lúc t rồi gọi netv.draw().
//     NetV.js KHÔNG có nội suy trên GPU: mỗi khung CPU tính vị trí mới, thư viện ghi lại buffer vị trí.
//
// Ghi chú về thư viện:
//   - NetV.js không đổi được kích thước sau khi tạo (ma trận chiếu đặt một lần) và số phần tử tối đa
//     (nodeLimit, linkLimit cấp sẵn buffer). Khung đổi cỡ hoặc cảnh vượt sức chứa → tạo lại NetV.js.
//   - NetV.js không cho truyền tùy chọn context. Nút "Xuất PNG" / "Quay video" cần đọc lại hình đã vẽ nên lúc
//     tạo NetV.js, getContext('webgl2') được bọc để thêm preserveDrawingBuffer: true (xem withPreservedBuffer).
//   - Đo trên trình duyệt (05/12/2026): hình chữ nhật hẹp dưới khoảng 0,5 điểm ảnh bị NetV.js bỏ mất (4.096 cột
//     trên khung ~600 px chỉ hiện 1/3, từ 16.384 cột trở lên không hiện gì). Vì vậy kích thước khác 0 được nâng
//     lên ít nhất MIN_SIZE điểm ảnh, giữ nguyên tâm: nhiều cột chồng lên nhau trong cùng một cột điểm ảnh.
//   - finish() gọi gl.finish() qua thuộc tính nội bộ netv.$_renderer.gl – chỉ để đo thời gian cho Ch4.
export const READY = true;

const REBUILD_SHARE = 0.25; // đổi quá 1/4 số phần tử thì nạp lại toàn bộ (nhanh hơn gọi từng hàm đặt kiểu)
const MIN_SIZE = 1; // điểm ảnh CSS, xem ghi chú ở đầu file
const TRANSPARENT = { r: 0, g: 0, b: 0, a: 0 }; // nền trong suốt: thấy nền khung vẽ (CSS) bên dưới

const visible = (v) => (v > 0 ? Math.max(MIN_SIZE, v) : 0);
const nextPow2 = (n) => 2 ** Math.ceil(Math.log2(Math.max(1, n)));
const colorAt = (data, o) => ({ r: data[o], g: data[o + 1], b: data[o + 2], a: data[o + 3] });
const sameFloats = (a, b, o, n) => { for (let k = 0; k < n; k++) if (a[o + k] !== b[o + k]) return false; return true; };

// Tâm hình chữ nhật thứ o lúc t (dữ liệu lưu góc trên trái).
function rectCenter(d, o, t) {
  return { x: d[o] + (d[o + 2] - d[o]) * t + d[o + 4] / 2, y: d[o + 1] + (d[o + 3] - d[o + 1]) * t + d[o + 5] / 2 };
}
function circleCenter(d, o, t) {
  return { x: d[o] + (d[o + 2] - d[o]) * t, y: d[o + 1] + (d[o + 3] - d[o + 1]) * t };
}

/** Thêm preserveDrawingBuffer khi thư viện gọi getContext('webgl2') trong fn(). */
function withPreservedBuffer(fn) {
  const proto = globalThis.HTMLCanvasElement?.prototype;
  if (!proto) return fn(); // node --test: không có DOM
  const original = proto.getContext;
  proto.getContext = function getContext(type, options) {
    return original.call(this, type, type === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options);
  };
  try { return fn(); } finally { proto.getContext = original; }
}

/**
 * @param {{ div: HTMLDivElement, width: number, height: number }} layer  lớp từ core/netv-layer.js
 * @param {{ NetV?: Function, minCapacity?: number }} [options]  NetV: lớp của thư viện (test truyền lớp giả)
 */
export function createNetVPart(layer, { NetV = globalThis.NetV, minCapacity = 1024 } = {}) {
  if (typeof NetV !== 'function') throw new Error('createNetVPart: chưa nạp lib/netv.min.js (thẻ <script> trong index.html)');
  let netv = null;
  let made = { width: 0, height: 0, nodes: 0, links: 0 }; // kích thước và sức chứa lúc tạo NetV.js
  let rectNodes = [];
  let circleNodes = [];
  let linkItems = [];
  let shown = null; // bản chép dữ liệu NetV.js đang giữ, để so khi cảnh đổi
  let moving = []; // [kind, chỉ số mark] của các hình có vị trí đầu khác vị trí cuối
  let current = null; // cảnh đang vẽ

  function create(needNodes, needLinks) {
    netv?.dispose();
    made = {
      width: layer.width,
      height: layer.height,
      nodes: nextPow2(Math.max(needNodes, minCapacity)),
      links: nextPow2(Math.max(needLinks, minCapacity)),
    };
    netv = withPreservedBuffer(() => new NetV({
      container: layer.div,
      width: Math.max(1, made.width),
      height: Math.max(1, made.height),
      backgroundColor: TRANSPARENT,
      nodeLimit: made.nodes,
      linkLimit: made.links,
      enablePanZoom: false,
    }));
  }

  // Nạp lại toàn bộ cảnh bằng netv.data().
  function rebuild(scene, counts) {
    const nodes = [];
    const { rects, circles, links } = scene;
    for (let i = 0, o = 0; i < counts.rects; i++, o += 10) {
      const { x, y } = rectCenter(rects, o, 1);
      nodes.push({ id: `r${i}`, x, y, style: { shape: 'rect', width: visible(rects[o + 4]), height: visible(rects[o + 5]), fill: colorAt(rects, o + 6), strokeWidth: 0 } });
    }
    for (let i = 0, o = 0; i < counts.circles; i++, o += 9) {
      const { x, y } = circleCenter(circles, o, 1);
      nodes.push({ id: `c${i}`, x, y, style: { shape: 'circle', r: visible(circles[o + 4] * 2) / 2, fill: colorAt(circles, o + 5), strokeWidth: 0 } });
    }
    const linkData = [];
    for (let i = 0, o = 0; i < counts.links; i++, o += 7) {
      linkData.push({ source: `c${links[o]}`, target: `c${links[o + 1]}`, style: { strokeWidth: links[o + 2], strokeColor: colorAt(links, o + 3) } });
    }
    netv.data({ nodes, links: linkData });
    const all = netv.nodes(); // cùng thứ tự đã thêm
    rectNodes = all.slice(0, counts.rects);
    circleNodes = all.slice(counts.rects, counts.rects + counts.circles);
    linkItems = linkData.map((link) => netv.getLinkByEnds(link.source, link.target));
  }

  // Cảnh đổi ít: chỉ gọi hàm đặt kiểu của các phần tử khác đi. Trả về false nếu nên nạp lại toàn bộ.
  function patch(scene, counts) {
    const changed = { rects: [], circles: [], links: [] };
    const sizes = { rects: 10, circles: 9, links: 7 };
    let total = 0;
    for (const name of ['rects', 'circles', 'links']) {
      const f = sizes[name];
      for (let i = 0; i < counts[name]; i++) if (!sameFloats(scene[name], shown[name], i * f, f)) changed[name].push(i);
      total += changed[name].length;
    }
    const all = counts.rects + counts.circles + counts.links;
    if (total > REBUILD_SHARE * all) return false;
    const { rects, circles, links } = scene;
    for (const i of changed.links) {
      const o = i * 7;
      if (links[o] !== shown.links[o] || links[o + 1] !== shown.links[o + 1]) return false; // đổi đầu cạnh: nạp lại
    }
    for (const i of changed.rects) {
      const o = i * 10;
      const node = rectNodes[i];
      if (rects[o + 4] !== shown.rects[o + 4]) node.width(visible(rects[o + 4]));
      if (rects[o + 5] !== shown.rects[o + 5]) node.height(visible(rects[o + 5]));
      if (!sameFloats(rects, shown.rects, o + 6, 4)) node.fill(colorAt(rects, o + 6));
      node.position(rectCenter(rects, o, 1));
    }
    for (const i of changed.circles) {
      const o = i * 9;
      const node = circleNodes[i];
      if (circles[o + 4] !== shown.circles[o + 4]) node.r(visible(circles[o + 4] * 2) / 2);
      if (!sameFloats(circles, shown.circles, o + 5, 4)) node.fill(colorAt(circles, o + 5));
      node.position(circleCenter(circles, o, 1));
    }
    for (const i of changed.links) {
      const o = i * 7;
      linkItems[i].strokeWidth(links[o + 2]);
      linkItems[i].strokeColor(colorAt(links, o + 3));
    }
    return true;
  }

  return {
    upload(scene, counts) {
      const needNodes = counts.rects + counts.circles;
      const fresh = !netv || made.width !== layer.width || made.height !== layer.height
        || needNodes > made.nodes || counts.links > made.links;
      if (fresh) create(needNodes, counts.links);
      const sameCounts = shown && ['rects', 'circles', 'links'].every((name) => shown[name].length === counts[name] * { rects: 10, circles: 9, links: 7 }[name]);
      if (fresh || !sameCounts || !patch(scene, counts)) rebuild(scene, counts);
      else {
        // Hình đang trượt dở ở cảnh trước mà cảnh mới không đổi dữ liệu: patch() bỏ qua, nên đặt lại về vị trí cuối.
        for (const [kind, i] of moving) {
          if (kind === 'rects' && i < counts.rects) rectNodes[i].position(rectCenter(scene.rects, i * 10, 1));
          if (kind === 'circles' && i < counts.circles) circleNodes[i].position(circleCenter(scene.circles, i * 9, 1));
        }
      }
      shown = {
        rects: scene.rects.slice(0, counts.rects * 10),
        circles: scene.circles.slice(0, counts.circles * 9),
        links: scene.links.slice(0, counts.links * 7),
      };
      moving = [];
      for (let i = 0, o = 0; i < counts.rects; i++, o += 10) if (shown.rects[o] !== shown.rects[o + 2] || shown.rects[o + 1] !== shown.rects[o + 3]) moving.push(['rects', i]);
      for (let i = 0, o = 0; i < counts.circles; i++, o += 9) if (shown.circles[o] !== shown.circles[o + 2] || shown.circles[o + 1] !== shown.circles[o + 3]) moving.push(['circles', i]);
      current = shown;
    },
    draw(t) {
      if (!netv || !current) return;
      for (const [kind, i] of moving) {
        if (kind === 'rects') rectNodes[i].position(rectCenter(current.rects, i * 10, t));
        else circleNodes[i].position(circleCenter(current.circles, i * 9, t));
      }
      netv.draw();
    },
    finish() {
      netv?.$_renderer?.gl?.finish();
    },
    /** Thư viện NetV.js đang dùng (để bài học gọi thêm API của thư viện nếu cần). */
    get netv() { return netv; },
    destroy() {
      netv?.dispose();
      netv = null;
      shown = null;
      current = null;
      moving = [];
    },
  };
}
