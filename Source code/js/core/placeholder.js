// Màn hình tạm cho bài chưa làm xong: khung vẽ hiện một thẻ "đang làm", thẻ giải thích bên
// phải liệt kê việc cần làm. Khi bắt đầu code thật, xóa lời gọi showPlaceholder() trong file bài học.
import { Container, Graphics, Text } from '../pixi.js';
import { COLOR, LABEL_STYLE } from './theme.js';

export function showPlaceholder({ root, panel, width, height }, { owner, todo, badges }) {
  const card = new Container();
  const box = new Graphics();
  const title = new Text({ text: 'Bài này đang được xây dựng', style: { ...LABEL_STYLE, fontSize: 18, fontWeight: '600' } });
  const sub = new Text({ text: `Phụ trách: ${owner}`, style: { ...LABEL_STYLE, fontSize: 14, fill: COLOR.axis } });
  title.anchor.set(0.5, 0);
  sub.anchor.set(0.5, 0);
  card.addChild(box, title, sub);
  root.addChild(card);

  // Ba cột nhỏ làm hình minh họa (gợi ý "trực quan hóa"), cột giữa màu nhấn.
  const bars = new Graphics();
  card.addChild(bars);

  function layout(w, h) {
    const cw = Math.min(380, w - 40);
    const ch = 170;
    box.clear().roundRect(-cw / 2, 0, cw, ch, 14).fill(COLOR.surface).stroke({ width: 1, color: COLOR.grid });
    bars.clear();
    [[-34, 34, COLOR.muted], [-10, 52, COLOR.accent], [14, 26, COLOR.muted]].forEach(([x, bh, color]) => {
      bars.roundRect(x, 78 - bh, 20, bh, 4).fill(color);
    });
    bars.position.set(0, 12);
    title.position.set(0, 102);
    sub.position.set(0, 132);
    card.position.set(w / 2, h / 2 - ch / 2);
  }
  layout(width, height);

  if (badges) panel.badges(badges);
  panel.explain({ tag: 'Đang làm', title: 'Việc cần làm', list: todo });

  return { resize: layout };
}
