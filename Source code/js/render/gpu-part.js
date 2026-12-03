// Phần GPU của bộ vẽ Lai (js/render/hybrid.js) – cài theo [2] Stardust (Ren, Lee, Höllerer, EuroVis 2017),
// Hình 3 và mục 4: dữ liệu mark nằm sẵn trong buffer trên GPU, mỗi khung chỉ đổi uniform uT (tiến độ chuyển
// động), vertex shader tự tính vị trí mới → không tải lại buffer khi đang chuyển động.
// Người phụ trách: C. A viết bản đầu ngày 01/12/2026.
//
// Vẽ trên canvas WebGL 2 nằm DƯỚI canvas 2D của phần CPU. Không vẽ chữ (WebGL không có sẵn chữ).
// Đi theo 8 bước của [5] Parisi chương 2, áp dụng cho 2D:
//   1–3. canvas, context 'webgl2', viewport – do core/gl-layer.js lo;
//   4.   buffer: mỗi lớp mark một buffer theo thể hiện (vertexAttribDivisor = 1), định dạng MARK_FLOATS;
//   5.   ma trận: ortho2D – điểm ảnh CSS (gốc trên trái) → clip space;
//   6.   shader: hình mẫu là hình vuông đơn vị, co giãn theo kích thước mark, nội suy mix(p0, p1, uT);
//   7.   uniform: uProjection, uT;
//   8.   vẽ: mỗi lớp MỘT lệnh drawArraysInstanced – thứ tự lines → rects → circles (cạnh nằm dưới nút).
import { createBuffer, createProgram } from '../webgl/gl-utils.js';
import { ortho2D } from '../webgl/matrix.js';
import { MARK_FLOATS } from './hybrid.js';

export const READY = true;

const UNIT_SQUARE = new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]);

// Màu đã nhân alpha (premultiplied) để trộn đúng với nền trong suốt của canvas.
const FRAGMENT_SOLID = /* glsl */ `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vec4(vColor.rgb * vColor.a, vColor.a);
}`;

// Hình chữ nhật: góc trên trái đi từ (x0, y0) tới (x1, y1) theo uT.
const VERTEX_RECT = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aMove;   // x0, y0, x1, y1
layout(location = 2) in vec2 aSize;   // w, h
layout(location = 3) in vec4 aColor;
uniform mat3 uProjection;
uniform float uT;
out vec4 vColor;
void main() {
  vec2 p = mix(aMove.xy, aMove.zw, uT) + aCorner * aSize;
  gl_Position = vec4((uProjection * vec3(p, 1.0)).xy, 0.0, 1.0);
  vColor = aColor;
}`;

// Đoạn thẳng: hình chữ nhật mỏng nằm dọc theo a → b, dày `width` điểm ảnh.
const VERTEX_LINE = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aEnds;   // ax, ay, bx, by
layout(location = 2) in float aWidth;
layout(location = 3) in vec4 aColor;
uniform mat3 uProjection;
out vec4 vColor;
void main() {
  vec2 d = aEnds.zw - aEnds.xy;
  float len = max(length(d), 1e-6);
  vec2 n = vec2(-d.y, d.x) / len;
  vec2 p = aEnds.xy + d * aCorner.x + n * (aCorner.y - 0.5) * aWidth;
  gl_Position = vec4((uProjection * vec3(p, 1.0)).xy, 0.0, 1.0);
  vColor = aColor;
}`;

// Hình tròn: hình vuông bao quanh tâm, fragment shader bỏ điểm ngoài bán kính (mép mịn bằng fwidth).
const VERTEX_CIRCLE = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aMove;   // tâm x0, y0 → x1, y1
layout(location = 2) in float aRadius;
layout(location = 3) in vec4 aColor;
uniform mat3 uProjection;
uniform float uT;
out vec4 vColor;
out vec2 vLocal;
void main() {
  vLocal = aCorner * 2.0 - 1.0;
  vec2 p = mix(aMove.xy, aMove.zw, uT) + vLocal * aRadius;
  gl_Position = vec4((uProjection * vec3(p, 1.0)).xy, 0.0, 1.0);
  vColor = aColor;
}`;

const FRAGMENT_CIRCLE = /* glsl */ `#version 300 es
precision mediump float;
in vec4 vColor;
in vec2 vLocal;
out vec4 outColor;
void main() {
  float d = length(vLocal);
  float edge = fwidth(d);
  float a = vColor.a * (1.0 - smoothstep(1.0 - edge, 1.0, d));
  if (a <= 0.0) discard;
  outColor = vec4(vColor.rgb * a, a);
}`;

// attributes: [location, số float, vị trí bắt đầu (float)] sau aCorner.
const LAYERS = {
  lines: { vertex: VERTEX_LINE, fragment: FRAGMENT_SOLID, attributes: [[1, 4, 0], [2, 1, 4], [3, 4, 5]] },
  rects: { vertex: VERTEX_RECT, fragment: FRAGMENT_SOLID, attributes: [[1, 4, 0], [2, 2, 4], [3, 4, 6]] },
  circles: { vertex: VERTEX_CIRCLE, fragment: FRAGMENT_CIRCLE, attributes: [[1, 4, 0], [2, 1, 4], [3, 4, 5]] },
};
const ORDER = ['lines', 'rects', 'circles'];

function createLayer(gl, name) {
  const { vertex, fragment, attributes } = LAYERS[name];
  const floats = MARK_FLOATS[name];
  const program = createProgram(gl, vertex, fragment); // bước 6
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const corner = createBuffer(gl, gl.ARRAY_BUFFER, UNIT_SQUARE);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const instances = createBuffer(gl, gl.ARRAY_BUFFER, 4 * floats, gl.DYNAMIC_DRAW); // bước 4
  for (const [location, size, offset] of attributes) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, floats * 4, offset * 4);
    gl.vertexAttribDivisor(location, 1); // mỗi mark (thể hiện) lấy một bộ giá trị
  }
  gl.bindVertexArray(null);
  return {
    program,
    vao,
    corner,
    instances,
    floats,
    count: 0,
    uProjection: gl.getUniformLocation(program, 'uProjection'),
    uT: gl.getUniformLocation(program, 'uT'),
  };
}

/**
 * @param {WebGL2RenderingContext} gl
 */
export function createGpuPart(gl) {
  const layers = Object.fromEntries(ORDER.map((name) => [name, createLayer(gl, name)]));

  return {
    // Bước 4: tải mark lên GPU. Chỉ gọi khi cảnh hoặc gpuShare đổi.
    upload(marks) {
      for (const name of ORDER) {
        const layer = layers[name];
        const data = marks[name] ?? new Float32Array(0);
        layer.count = Math.floor(data.length / layer.floats);
        if (layer.count === 0) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, layer.instances);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      }
    },

    // Bước 5–8, gọi mỗi khung: chỉ đổi uniform uT, không đụng tới buffer.
    draw(t) {
      const canvas = gl.canvas;
      const projection = ortho2D(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const name of ORDER) {
        const layer = layers[name];
        if (layer.count === 0) continue;
        gl.useProgram(layer.program);
        gl.uniformMatrix3fv(layer.uProjection, false, projection);
        if (layer.uT) gl.uniform1f(layer.uT, t);
        gl.bindVertexArray(layer.vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, layer.count);
      }
      gl.bindVertexArray(null);
    },

    destroy() {
      for (const layer of Object.values(layers)) {
        gl.deleteBuffer(layer.corner);
        gl.deleteBuffer(layer.instances);
        gl.deleteVertexArray(layer.vao);
        gl.deleteProgram(layer.program);
      }
    },
  };
}
