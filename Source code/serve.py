# Máy chủ tĩnh để chạy EduViz2D khi phát triển: giống `python -m http.server`, nhưng
# báo trình duyệt KHÔNG giữ bản cũ (Cache-Control: no-store). Nhờ vậy sửa file .js xong
# chỉ cần F5 là chạy code mới, không phải Ctrl+F5 (trình duyệt hay dùng lại module cũ,
# ví dụ vẫn hiện menu chuột phải dù main.js đã chặn).
#
# Chạy trong thư mục "Source code":   python serve.py        (mặc định cổng 5173)
#                                       python serve.py 8000   (cổng khác)
import http.server
import os
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))  # luôn phục vụ thư mục chứa file này
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    # Chữ không dấu: cửa sổ dòng lệnh Windows (bảng mã cp1252) không in được tiếng Việt có dấu.
    print(f'EduViz2D: http://localhost:{port}  (Ctrl+C de dung)', flush=True)
    # Ctrl+C sinh KeyboardInterrupt: bắt lại để dừng gọn (không in traceback) và đóng socket.
    with http.server.ThreadingHTTPServer(('', port), NoCacheHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nEduViz2D: da dung may chu.', flush=True)
