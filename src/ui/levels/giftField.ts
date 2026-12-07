export const field = { width: 360, height: 440, basketTop: 382, basketWidth: 74 };
export type FallingItem = { kind: 'red' | 'green' | 'snow' | 'coal'; x: number; y: number; size: number; speed: number };
export type CatchMark = { x: number; start: number; value: 1 | -1 };

const flakes = [[14, 63], [53, 28], [80, 95], [128, 48], [171, 83], [215, 25], [252, 81], [305, 43], [341, 103],
  [32, 167], [105, 150], [197, 138], [277, 170], [329, 216], [73, 240], [152, 254], [228, 223], [290, 274], [27, 316], [185, 325], [330, 334]];

export function drawField(ctx: CanvasRenderingContext2D, basket: number, items: FallingItem[], art: HTMLImageElement[], mark: CatchMark | null, now: number) {
  const { width, height, basketTop, basketWidth } = field;
  ctx.fillStyle = '#203b32';
  ctx.fillRect(0, 0, width, height);
  flakes.forEach(([x, y], index) => {
    ctx.fillStyle = index % 4 === 0 ? '#bcb58c' : '#567264';
    ctx.beginPath();
    ctx.arc(x, y, index % 4 === 0 ? 1.4 : 0.8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#2c4b40';
  ctx.beginPath();
  ctx.moveTo(0, 407);
  ctx.bezierCurveTo(100, 362, 215, 438, 360, 378);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();
  ctx.fillStyle = '#e6d7b8';
  ctx.beginPath();
  ctx.moveTo(0, 423);
  ctx.bezierCurveTo(117, 392, 259, 445, 360, 410);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();

  for (const item of items) drawItem(ctx, item, art);

  const left = basket - basketWidth / 2;
  ctx.fillStyle = '#81343a';
  ctx.strokeStyle = '#d6ac74';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left + 3, basketTop + 4);
  ctx.lineTo(left + basketWidth - 3, basketTop + 4);
  ctx.lineTo(left + basketWidth - 10, basketTop + 35);
  ctx.lineTo(left + 10, basketTop + 35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a64b45';
  ctx.fillRect(left, basketTop, basketWidth, 8);
  ctx.strokeRect(left, basketTop, basketWidth, 8);
  ctx.fillStyle = '#e1be83';
  ctx.fillRect(basket - 5, basketTop, 10, 35);
  ctx.fillStyle = '#f2d6a1';
  ctx.fillRect(basket - 3, basketTop, 2, 35);

  if (mark && now - mark.start < 410) {
    const progress = (now - mark.start) / 410;
    ctx.globalAlpha = 1 - progress;
    ctx.fillStyle = mark.value === 1 ? '#f5daa0' : '#f5bfb3';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(mark.value === 1 ? '+1' : '−1', mark.x, basketTop - 8 - 28 * progress);
    ctx.globalAlpha = 1;
  }
}

function drawItem(ctx: CanvasRenderingContext2D, item: FallingItem, art: HTMLImageElement[]) {
  const { kind, x, y, size } = item;
  const radius = size / 2;
  if (kind === 'red' || kind === 'green') {
    const image = art[kind === 'red' ? 0 : 1];
    if (image?.naturalWidth) {
      ctx.drawImage(image, x - radius, y - radius, size, size);
      return;
    }
    ctx.fillStyle = kind === 'red' ? '#b65750' : '#79916b';
    ctx.fillRect(x - radius * .78, y - radius * .66, size * .78, size * .75);
    ctx.fillStyle = '#ead3a0';
    ctx.fillRect(x - 2, y - radius * .82, 4, size * .83);
    ctx.fillRect(x - radius * .78, y - 2, size * .78, 4);
    return;
  }

  ctx.beginPath();
  if (kind === 'snow') {
    ctx.fillStyle = '#eee9d9';
    ctx.arc(x, y, radius * .85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b9c9b9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 1, y + 1, radius * .63, .2, 2);
    ctx.stroke();
    return;
  }

  ctx.fillStyle = '#302e2b';
  ctx.strokeStyle = '#9b9a7d';
  ctx.lineWidth = 1.25;
  ctx.moveTo(x - radius * .82, y - radius * .16);
  ctx.lineTo(x - radius * .29, y - radius * .84);
  ctx.lineTo(x + radius * .59, y - radius * .49);
  ctx.lineTo(x + radius * .85, y + radius * .31);
  ctx.lineTo(x + radius * .12, y + radius * .79);
  ctx.lineTo(x - radius * .65, y + radius * .46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - radius * .8, y - radius * .16);
  ctx.lineTo(x + radius * .08, y - radius * .03);
  ctx.lineTo(x + radius * .59, y - radius * .49);
  ctx.stroke();
}
