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
//   - draw(t): đặt các hình đang chuyển động về trạng thái lúc t (vị trí, độ nảy arc·sin(πt), chiều cao h0 → h1)
//     rồi gọi netv.draw().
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
//   - finish() chỉ để đo thời gian cho Ch4. Mặc định gọi gl.finish(), nhưng trình duyệt KHÔNG chờ GPU vẽ xong
//     (đo 19/12/2026, đồ thị 5.000 nút: gl.finish() 0,1 ms, readPixels 138 ms). Trang đo bật waitGpu: đọc lại
//     1 điểm ảnh, buộc chờ GPU. Ứng dụng không bật vì việc chờ làm chậm mỗi khung.
//   - netv.data() không xóa hai bảng tra phần tử của bộ vẽ (elementToRenderId, renderIdToElement), nên mỗi lần
//     nạp lại thư viện giữ luôn mọi phần tử cũ: 100.000 cột nạp lại khoảng 20 lần là hết bộ nhớ của tab (E3).
//     forgetOldElements() xóa hai bảng này trước khi nạp lại.
export const READY = true;

const REBUILD_SHARE = 0.25; // đổi quá 1/4 số phần tử thì nạp lại toàn bộ (nhanh hơn gọi từng hàm đặt kiểu)
const MIN_SIZE = 1; // điểm ảnh CSS, xem ghi chú ở đầu file
const TRANSPARENT = { r: 0, g: 0, b: 0, a: 0 }; // nền trong suốt: thấy nền khung vẽ (CSS) bên dưới

const nextPow2 = (n) => 2 ** Math.ceil(Math.log2(Math.max(1, n)));
const colorAt = (data, o) => ({ r: data[o], g: data[o + 1], b: data[o + 2], a: data[o + 3] });
const sameFloats = (a, b, o, n) => { for (let k = 0; k < n; k++) if (a[o + k] !== b[o + k]) return false; return true; };

// Số float mỗi mark (khớp MARK_FLOATS trong hybrid.js; test kiểm hai bên bằng nhau).
const R = 12; // rects: x0, y0, x1, y1, w, h0, h1, arc, r, g, b, a
const C = 10; // circles: x0, y0, x1, y1, radius, arc, r, g, b, a
const L = 7; //  links: a, b, width, r, g, b, a

// Độ nảy lúc t: lên cao nhất ở giữa chừng, t = 0 và t = 1 thì bằng 0.
const lift = (arc, t) => (arc ? arc * Math.sin(Math.PI * t) : 0);
// Chiều cao hình chữ nhật thứ o lúc t.
const rectHeight = (d, o, t) => d[o + 5] + (d[o + 6] - d[o + 5]) * t;
// Tâm hình chữ nhật thứ o lúc t (dữ liệu lưu góc trên trái).
function rectCenter(d, o, t) {
  return {
    x: d[o] + (d[o + 2] - d[o]) * t + d[o + 4] / 2,
    y: d[o + 1] + (d[o + 3] - d[o + 1]) * t + rectHeight(d, o, t) / 2 - lift(d[o + 7], t),
  };
}
function circleCenter(d, o, t) {
  return { x: d[o] + (d[o + 2] - d[o]) * t, y: d[o + 1] + (d[o + 3] - d[o + 1]) * t - lift(d[o + 5], t) };
}
// Mark có chuyển động (vị trí, chiều cao hoặc độ nảy đổi theo t)?
const rectMoves = (d, o) => d[o] !== d[o + 2] || d[o + 1] !== d[o + 3] || d[o + 5] !== d[o + 6] || d[o + 7] !== 0;
const circleMoves = (d, o) => d[o] !== d[o + 2] || d[o + 1] !== d[o + 3] || d[o + 5] !== 0;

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
 * @param {{ NetV?: Function, minCapacity?: number, rebuildShare?: number, minSize?: number, waitGpu?: boolean }} [options]
 *   NetV: lớp của thư viện (test truyền lớp giả).
 *   waitGpu: chỉ trang đo bật – finish() chờ GPU vẽ xong thật.
 *   rebuildShare, minSize: chỉ trang đo (benchmark/) đổi – rebuildShare = 0 ép nạp lại toàn bộ mỗi lần cảnh đổi,
 *   Infinity ép luôn sửa từng phần tử (Ch4, G3); minSize = 0 tắt việc nâng hình hẹp lên 1 điểm ảnh (Ch4, 4.6.1).
 */
export function createNetVPart(layer, {
  NetV = globalThis.NetV, minCapacity = 1024, rebuildShare = REBUILD_SHARE, minSize = MIN_SIZE, waitGpu = false,
} = {}) {
  if (typeof NetV !== 'function') throw new Error('createNetVPart: chưa nạp lib/netv.min.js (thẻ <script> trong index.html)');
  const visible = (v) => (v > 0 ? Math.max(minSize, v) : 0);
  const pixel = new Uint8Array(4); // chỗ chứa điểm ảnh đọc lại của waitGpu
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

  // Thứ tự thêm nút = thứ tự vẽ (NetV.js vẽ mọi nút bằng một lệnh, nút sau nằm trên). Mặc định mọi hình
  // chữ nhật rồi mọi hình tròn; circleAfter[k] = i đặt hình tròn k ngay sau hình chữ nhật i (xem hybrid.js).
  // Trả về danh sách [kind, chỉ số].
  function drawOrder(after, counts) {
    const order = [];
    const tail = [];
    const byRect = new Map();
    for (let k = 0; k < counts.circles; k++) {
      const i = after ? after[k] : -1;
      if (i >= 0 && i < counts.rects) {
        if (!byRect.has(i)) byRect.set(i, []);
        byRect.get(i).push(k);
      } else tail.push(k);
    }
    for (let i = 0; i < counts.rects; i++) {
      order.push(['rects', i]);
      for (const k of byRect.get(i) ?? []) order.push(['circles', k]);
    }
    for (const k of tail) order.push(['circles', k]);
    return order;
  }

  // Xóa bảng tra phần tử cũ của thư viện, nếu không chúng không bao giờ được thu hồi (xem ghi chú đầu file).
  function forgetOldElements() {
    for (const manager of [netv.$_renderer?.nodeManager, netv.$_renderer?.linkManager]) {
      if (!manager) continue;
      manager.elementToRenderId = new Map();
      manager.renderIdToElement = {};
    }
  }

  // Nạp lại toàn bộ cảnh bằng netv.data().
  function rebuild(scene, counts) {
    const nodes = [];
    const { rects, circles, links } = scene;
    const order = drawOrder(scene.circleAfter, counts);
    for (const [kind, i] of order) {
      if (kind === 'rects') {
        const o = i * R;
        const { x, y } = rectCenter(rects, o, 1);
        nodes.push({ id: `r${i}`, x, y, style: { shape: 'rect', width: visible(rects[o + 4]), height: visible(rects[o + 6]), fill: colorAt(rects, o + 8), strokeWidth: 0 } });
      } else {
        const o = i * C;
        const { x, y } = circleCenter(circles, o, 1);
        nodes.push({ id: `c${i}`, x, y, style: { shape: 'circle', r: visible(circles[o + 4] * 2) / 2, fill: colorAt(circles, o + 6), strokeWidth: 0 } });
      }
    }
    const linkData = [];
    for (let i = 0, o = 0; i < counts.links; i++, o += L) {
      linkData.push({ source: `c${links[o]}`, target: `c${links[o + 1]}`, style: { strokeWidth: links[o + 2], strokeColor: colorAt(links, o + 3) } });
    }
    forgetOldElements();
    netv.data({ nodes, links: linkData });
    const all = netv.nodes(); // cùng thứ tự đã thêm
    rectNodes = new Array(counts.rects);
    circleNodes = new Array(counts.circles);
    order.forEach(([kind, i], at) => { (kind === 'rects' ? rectNodes : circleNodes)[i] = all[at]; });
    linkItems = linkData.map((link) => netv.getLinkByEnds(link.source, link.target));
  }

  // Thứ tự vẽ có đổi không (đổi thì phải nạp lại, NetV.js không đổi thứ tự nút được)?
  function sameOrder(scene, counts) {
    const a = scene.circleAfter;
    const b = shown.circleAfter;
    for (let k = 0; k < counts.circles; k++) if ((a ? a[k] : -1) !== (b ? b[k] : -1)) return false;
    return true;
  }

  // Cảnh đổi ít: chỉ gọi hàm đặt kiểu của các phần tử khác đi. Trả về false nếu nên nạp lại toàn bộ.
  function patch(scene, counts) {
    const changed = { rects: [], circles: [], links: [] };
    const sizes = { rects: R, circles: C, links: L };
    let total = 0;
    for (const name of ['rects', 'circles', 'links']) {
      const f = sizes[name];
      for (let i = 0; i < counts[name]; i++) if (!sameFloats(scene[name], shown[name], i * f, f)) changed[name].push(i);
      total += changed[name].length;
    }
    const all = counts.rects + counts.circles + counts.links;
    if (total > rebuildShare * all) return false;
    const { rects, circles, links } = scene;
    for (const i of changed.links) {
      const o = i * L;
      if (links[o] !== shown.links[o] || links[o + 1] !== shown.links[o + 1]) return false; // đổi đầu cạnh: nạp lại
    }
    for (const i of changed.rects) {
      const o = i * R;
      const node = rectNodes[i];
      if (rects[o + 4] !== shown.rects[o + 4]) node.width(visible(rects[o + 4]));
      if (rects[o + 6] !== shown.rects[o + 6]) node.height(visible(rects[o + 6]));
      if (!sameFloats(rects, shown.rects, o + 8, 4)) node.fill(colorAt(rects, o + 8));
      node.position(rectCenter(rects, o, 1));
    }
    for (const i of changed.circles) {
      const o = i * C;
      const node = circleNodes[i];
      if (circles[o + 4] !== shown.circles[o + 4]) node.r(visible(circles[o + 4] * 2) / 2);
      if (!sameFloats(circles, shown.circles, o + 6, 4)) node.fill(colorAt(circles, o + 6));
      node.position(circleCenter(circles, o, 1));
    }
    for (const i of changed.links) {
      const o = i * L;
      linkItems[i].strokeWidth(links[o + 2]);
      linkItems[i].strokeColor(colorAt(links, o + 3));
    }
    return true;
  }

  // Đặt hình đang chuyển động về trạng thái lúc t: vị trí, và chiều cao nếu chiều cao đổi.
  // settle: chốt về trạng thái cuối của cảnh MỚI – luôn đặt lại chiều cao, vì hình có thể đang cao dở dang
  // từ cảnh trước trong khi cảnh mới không còn đổi chiều cao nữa.
  function place(kind, i, data, t, settle = false) {
    if (kind === 'rects') {
      const o = i * R;
      rectNodes[i].position(rectCenter(data, o, t));
      if (settle || data[o + 5] !== data[o + 6]) rectNodes[i].height(visible(rectHeight(data, o, t)));
    } else circleNodes[i].position(circleCenter(data, i * C, t));
  }

  return {
    upload(scene, counts) {
      const needNodes = counts.rects + counts.circles;
      const fresh = !netv || made.width !== layer.width || made.height !== layer.height
        || needNodes > made.nodes || counts.links > made.links;
      if (fresh) create(needNodes, counts.links);
      const sameCounts = shown && shown.rects.length === counts.rects * R
        && shown.circles.length === counts.circles * C && shown.links.length === counts.links * L;
      if (fresh || !sameCounts || !sameOrder(scene, counts) || !patch(scene, counts)) rebuild(scene, counts);
      else {
        // Hình đang chuyển động dở ở cảnh trước (vị trí, chiều cao lúc t) mà patch() không đụng tới:
        // đặt lại về trạng thái cuối của cảnh mới.
        for (const [kind, i] of moving) if (i < counts[kind]) place(kind, i, kind === 'rects' ? scene.rects : scene.circles, 1, true);
      }
      shown = {
        rects: scene.rects.slice(0, counts.rects * R),
        circles: scene.circles.slice(0, counts.circles * C),
        links: scene.links.slice(0, counts.links * L),
        circleAfter: scene.circleAfter ? scene.circleAfter.slice(0, counts.circles) : null,
      };
      moving = [];
      for (let i = 0; i < counts.rects; i++) if (rectMoves(shown.rects, i * R)) moving.push(['rects', i]);
      for (let i = 0; i < counts.circles; i++) if (circleMoves(shown.circles, i * C)) moving.push(['circles', i]);
      current = shown;
    },
    draw(t) {
      if (!netv || !current) return;
      for (const [kind, i] of moving) place(kind, i, kind === 'rects' ? current.rects : current.circles, t);
      netv.draw();
    },
    finish() {
      const gl = netv?.$_renderer?.gl;
      if (!gl) return;
      if (waitGpu) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      else gl.finish();
    },
    /** GPU đã ngừng vẽ (mất context WebGL)? Khi đó draw() không vẽ gì nên mọi số đo đều vô nghĩa. */
    get contextLost() { return netv?.$_renderer?.gl?.isContextLost?.() ?? false; },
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
