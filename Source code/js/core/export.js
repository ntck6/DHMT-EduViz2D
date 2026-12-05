// Xuất khung vẽ ra file (tác vụ 2D tĩnh và động), dùng các API của HTML5:
//   - PNG: Canvas 2D ghép lớp, canvas.toBlob mã hóa PNG.
//   - Video WebM: canvas.captureStream lấy luồng hình, MediaRecorder mã hóa video.
//   - Tải về: URL.createObjectURL + thẻ <a download>.
//
// Ghép theo đúng thứ tự hiển thị: màu nền khung vẽ → canvas WebGL 2 của NetV.js → canvas chữ 2D → canvas PixiJS.
// Canvas NetV.js (render/netv-part.js) và PixiJS (core/stage.js) đều bật preserveDrawingBuffer nên đọc lại được hình đã vẽ.
// Dòng chú thích bước (setCaption trong main.js) vẽ bằng PixiJS nên có sẵn trong ảnh và video;
// chữ HTML ở bảng điều khiển thì không.

function composeInto(host, out) {
  const ctx = out.getContext('2d');
  ctx.fillStyle = getComputedStyle(host).backgroundColor || '#ffffff'; // nền theo chủ đề sáng / tối
  ctx.fillRect(0, 0, out.width, out.height);
  for (const layer of host.querySelectorAll('canvas')) ctx.drawImage(layer, 0, 0, out.width, out.height);
}

function newCanvasLike(host) {
  const top = [...host.querySelectorAll('canvas')].at(-1);
  const out = document.createElement('canvas');
  out.width = top.width;
  out.height = top.height;
  return out;
}

export async function exportPNG(host, fileName) {
  const out = newCanvasLike(host);
  composeInto(host, out);
  const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
  downloadBlob(blob, fileName);
  return blob;
}

// Quay video khung vẽ. Kích thước video chốt lúc bắt đầu quay; khung vẽ đổi cỡ giữa chừng
// thì hình được co giãn cho vừa. Mỗi khung hình ghép lại các lớp vào một canvas riêng vì
// captureStream chỉ chụp được một canvas.
//   const rec = startRecording(host, { fps: 30 });  …  const blob = await rec.stop();
export function startRecording(host, { fps = 30 } = {}) {
  const out = newCanvasLike(host);
  composeInto(host, out);
  const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    .find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(out.captureStream(fps), { mimeType: type, videoBitsPerSecond: 5_000_000 });
  const chunks = [];
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
  recorder.start(1000); // gom dữ liệu mỗi giây, đỡ mất hết nếu tab bị đóng

  // setInterval thay vì requestAnimationFrame: rAF gần như dừng khi trang bị che / ở nền,
  // video sẽ trống; setInterval vẫn chạy (chậm hơn) nên luôn có hình.
  const timer = setInterval(() => composeInto(host, out), 1000 / fps);
  const startedAt = performance.now();

  return {
    get seconds() { return (performance.now() - startedAt) / 1000; },
    stop() {
      clearInterval(timer);
      return new Promise((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
        recorder.stop();
      });
    },
  };
}

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
