import QRCode from "qrcode";

export type SharePosterData = {
  title: string;
  summary: string;
  date: string;
  url: string;
};

const WIDTH = 1080;
const MARGIN = 76;
const TEXT_WIDTH = WIDTH - 2 * MARGIN;
const HERO_HEIGHT = 432;
const BLUE = "#123ea4";
const CREAM = "#f7f5ee";
const INK = "#172d44";
const YELLOW = "#f6e568";
const SANS = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Hiragino Sans GB", system-ui, sans-serif';
const SERIF = '"Songti SC", "Noto Serif CJK SC", "STSong", "SimSun", Georgia, serif';
const MONO = '"SFMono-Regular", Consolas, "Liberation Mono", monospace';

function cleanText(text: string) {
  return text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  // English words stay together when possible; Chinese wraps by character.
  const tokens = text.match(/[\p{Script=Latin}\p{N}]+|./gu) ?? [];
  const lines: string[] = [];
  let line = "";
  const flush = () => {
    if (line.trim()) lines.push(line.trimEnd());
    line = "";
  };
  for (const token of tokens) {
    if (!line && !token.trim()) continue;
    if (ctx.measureText(line + token).width <= maxWidth) {
      line += token;
      continue;
    }
    flush();
    if (ctx.measureText(token).width <= maxWidth) {
      line = token.trimStart();
      continue;
    }
    for (const char of Array.from(token)) {
      if (ctx.measureText(line + char).width > maxWidth) flush();
      line += char;
    }
  }
  flush();
  return lines;
}

function limitLines(ctx: CanvasRenderingContext2D, lines: string[], count: number, width: number) {
  if (lines.length <= count) return lines;
  const visible = lines.slice(0, count);
  let last = visible[count - 1].replace(/[…。；，、.\s]+$/, "");
  while (last && ctx.measureText(last + "…").width > width) {
    last = Array.from(last).slice(0, -1).join("");
  }
  visible[count - 1] = last + "…";
  return visible;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("图片加载失败"));
    image.src = src;
  });
}

function coverImage(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  const scale = Math.max(WIDTH / image.width, HERO_HEIGHT / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, WIDTH, HERO_HEIGHT);
  ctx.clip();
  ctx.drawImage(image, (WIDTH - w) / 2, (HERO_HEIGHT - h) / 2, w, h);
  ctx.restore();
}

function drawQr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) {
  const matrix = QRCode.create(url, { errorCorrectionLevel: "M" }).modules;
  const quiet = 4;
  const moduleSize = Math.floor(size / (matrix.size + 2 * quiet));
  if (moduleSize < 2) throw new Error("文章链接过长，无法生成清晰二维码");
  const total = moduleSize * (matrix.size + 2 * quiet);
  const inset = Math.floor((size - total) / 2) + quiet * moduleSize;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = "#101b2c";
  // Draw exact integer pixels and a four-module quiet zone for scanning.
  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (matrix.get(row, col)) {
        ctx.fillRect(x + inset + col * moduleSize, y + inset + row * moduleSize, moduleSize, moduleSize);
      }
    }
  }
}

function textLines(ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number, lineHeight: number) {
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
}

export async function createSharePoster(data: SharePosterData) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("当前浏览器不支持海报生成");

  const [cover, mark] = await Promise.all([
    loadImage("/images/landonblue-cover.jpg").catch(() => null),
    loadImage("/favicon.svg?v=2").catch(() => null),
    document.fonts.ready,
  ]);
  const title = data.title.replace(/\s+/g, " ").trim();
  let titleSize = 68;
  ctx.font = `800 ${titleSize}px ${SERIF}`;
  let titleLines = wrap(ctx, title, TEXT_WIDTH);
  while (titleLines.length > 3 && titleSize > 44) {
    titleSize -= 4;
    ctx.font = `800 ${titleSize}px ${SERIF}`;
    titleLines = wrap(ctx, title, TEXT_WIDTH);
  }
  const titleLineHeight = Math.ceil(titleSize * 1.35);
  ctx.font = `400 34px ${SANS}`;
  const summary = limitLines(ctx, wrap(ctx, cleanText(data.summary) || "扫码阅读完整文章。", TEXT_WIDTH), 5, TEXT_WIDTH);
  const titleY = HERO_HEIGHT + 106;
  const summaryY = titleY + titleLines.length * titleLineHeight + 32;
  const footerTop = Math.max(1120, summaryY + summary.length * 51 + 46);
  canvas.height = footerTop + 320;
  const height = canvas.height;

  // A paper editorial layout, with the existing personal cover as the artwork.
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, WIDTH, HERO_HEIGHT);
  if (cover) coverImage(ctx, cover);
  const overlay = ctx.createLinearGradient(0, 0, 0, 170);
  overlay.addColorStop(0, "rgba(8, 27, 72, .86)");
  overlay.addColorStop(1, "rgba(8, 27, 72, 0)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, WIDTH, 170);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(0, HERO_HEIGHT - 7, WIDTH, 7);
  if (mark) ctx.drawImage(mark, MARGIN, 46, 64, 64);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#fffdf7";
  ctx.font = `700 29px ${MONO}`;
  ctx.fillText("LANDONBLUE", MARGIN + 85, 48);
  ctx.font = `500 24px ${SANS}`;
  ctx.fillText("蓝色手记 · FIELD NOTES", MARGIN + 85, 87);

  ctx.fillStyle = BLUE;
  ctx.font = `600 27px ${MONO}`;
  ctx.fillText("FIELD NOTE / " + data.date, MARGIN, HERO_HEIGHT + 40);
  ctx.fillStyle = INK;
  ctx.font = `800 ${titleSize}px ${SERIF}`;
  textLines(ctx, titleLines, MARGIN, titleY, titleLineHeight);
  ctx.fillStyle = "#586573";
  ctx.font = `400 34px ${SANS}`;
  textLines(ctx, summary, MARGIN, summaryY, 51);

  ctx.fillStyle = BLUE;
  ctx.fillRect(MARGIN, footerTop, TEXT_WIDTH, 3);
  ctx.fillStyle = BLUE;
  ctx.font = `700 33px ${SANS}`;
  ctx.fillText("扫码阅读全文", MARGIN, footerTop + 58);
  ctx.fillStyle = INK;
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText("思考 · 记录 · 分享", MARGIN, footerTop + 111);
  ctx.font = `500 24px ${MONO}`;
  ctx.fillText("www.landonblue.cn", MARGIN, footerTop + 160);
  drawQr(ctx, data.url, WIDTH - MARGIN - 264, footerTop + 25, 264);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => result ? resolve(result) : reject(new Error("海报导出失败")), "image/png");
  });
  return { blob, width: WIDTH, height };
}
