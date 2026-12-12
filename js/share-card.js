function palette() {
  const styles = getComputedStyle(document.body);
  const color = name => styles.getPropertyValue(`--${name}`).trim();
  return {
    ink: color('ink'), white: color('white'), paper: color('paper'), border: color('border'),
    accent: color('accent'), banner: color('banner'), soft: color('soft'),
    orb: color('orb'), edge: color('orb-edge'), muted: color('muted'),
    head: color('head'), sans: color('sans'),
  };
}

// Draw in a 240-unit square so the report and its export share the same artwork.
function mascot(ctx, x, y, size, colors, theme) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 240, size / 240);
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  function path(shape, fill) {
    const outline = new Path2D(shape);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(outline);
    }
    ctx.stroke(outline);
  }
  function circle(cx, cy, radius, fill) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(119, 118);
  ctx.rotate(-.16);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    path('M -9 -86 L 0 -106 L 9 -86 Z', colors.orb);
  }
  circle(3, 5, 78, colors.ink);
  circle(0, 0, 78, colors.edge);
  ctx.clip();
  ctx.fillStyle = colors.orb;
  ctx.beginPath();
  ctx.arc(-9, -11, 79, 0, Math.PI * 2);
  ctx.fill();
  for (const offset of [-43, 6]) {
    ctx.save();
    ctx.translate(offset, -6);
    path('M 0 0 C 2 26 32 26 33 0 Z', colors.white);
    circle(12, 7, 5, colors.ink);
    path('M -2 0 H 35');
    ctx.restore();
  }
  path('M -44 -18 L -16 -12 M 8 -12 L 36 -18 M -17 40 Q -10 32 11 37');
  ctx.restore();
  path('M 35 21 Q 35 38 19 38 Q 35 38 35 55 Q 35 38 51 38 Q 35 38 35 21', colors.ink);
  path('M 205 23 V 44 M 195 34 H 215 M 38 188 V 206 M 29 197 H 47');
  if (['rain', 'haze', 'cold'].includes(theme)) {
    path('M 141 192 C 110 192 116 153 143 155 C 149 121 200 124 203 158 C 237 147 247 192 218 192 Z', colors.soft);
    if (theme === 'rain') path('M 154 202 l -7 14 M 180 202 l -7 14 M 206 202 l -7 14');
    if (theme === 'haze') path('M 146 203 H 203 M 171 213 H 212');
  }
  ctx.restore();
}

export function drawMascot(canvas, theme) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  mascot(ctx, 0, 0, canvas.width, palette(), theme);
}

export function roastText({ name, region, source, temp, condition, feels, metrics, roast }) {
  return [
    `${name} · ${region} · ${source}`,
    `${temp} · ${condition} · ${feels}`,
    metrics.map(([label, value]) => `${label} ${value}`).join(' · '),
    roast.line, roast.detail, `Should you leave your house? ${roast.verdict}.`,
    ...roast.advice, 'Dramatic Weather Roaster · Weather data by Open-Meteo',
  ].join('\n');
}

function wrap(ctx, text, font, width) {
  ctx.font = font;
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const char of word) {
      if (ctx.measureText(line + char).width > width) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function renderCard({ name, region, source, temp, condition, feels, metrics, roast }) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const colors = palette();
  const serif = size => `700 ${size}px ${colors.head}`;
  const sans = (size, weight = 700) => `${weight} ${size}px ${colors.sans}`;
  const blocks = [];
  let y = 92;
  function block(text, font, leading, width, color = colors.ink) {
    for (const line of wrap(ctx, text, font, width)) {
      blocks.push({ line, y, font, color });
      y += leading;
    }
  }
  block(name, serif(48), 54, 407);
  block(region, sans(16), 22, 407);
  const temperatureY = y + 4;
  y += 96;
  block(`${condition} · ${feels}`, sans(17), 24, 407);
  const metricsY = y + 24;
  const roastY = metricsY + 94;
  y = roastY + 31;
  block(roast.line, serif(36), 41, 618);
  y += 10;
  block(roast.detail, sans(17, 500), 25, 618, colors.muted);
  const bottom = y + 23;
  canvas.width = 720 * 2;
  canvas.height = (bottom + 60) * 2;
  ctx.scale(2, 2);
  ctx.textBaseline = 'top';

  function box(x, top, width, height, radius, fill, border) {
    ctx.beginPath();
    ctx.roundRect(x, top, width, height, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.stroke();
    }
  }
  function print(text, x, top, font, color = colors.ink) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, top);
  }

  box(0, 0, 720, bottom + 60, 0, colors.paper);
  box(28, 29, 672, bottom - 24, 13, colors.ink);
  box(24, 24, 672, bottom - 24, 13, colors.white);
  ctx.save();
  ctx.clip();
  box(24, 24, 672, metricsY - 24, 0, colors.banner);
  mascot(ctx, 461, (metricsY + 24 - 211) / 2, 211, colors, roast.theme);
  box(50, 49, 155, 26, 13, colors.soft, colors.ink);
  box(61, 59, 6, 6, 3, colors.accent);
  print(source, 75, 55, sans(12, 850));
  print(temp, 50, temperatureY, serif(78));
  for (const [index, [label, value]] of metrics.entries()) {
    const x = 24 + index * 168;
    box(x, metricsY, 168, 73, 0, colors.soft, colors.border);
    ctx.textAlign = 'center';
    print(label.toUpperCase(), x + 84, metricsY + 13, sans(12, 850), colors.muted);
    print(value, x + 84, metricsY + 32, sans(21, 850));
    ctx.textAlign = 'left';
  }
  box(24, metricsY, 672, 1, 0, colors.ink);
  print('✷  THE ROAST', 50, roastY, sans(14, 850), colors.accent);
  for (const item of blocks) print(item.line, 50, item.y, item.font, item.color);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(24, 24, 672, bottom - 24, 13);
  ctx.strokeStyle = colors.ink;
  ctx.stroke();
  print('Dramatic Weather Roaster', 25, bottom + 21, sans(15, 850));
  ctx.textAlign = 'right';
  print('Weather data by Open-Meteo', 696, bottom + 22, sans(13, 500), colors.muted);
  return canvas;
}

export async function downloadCard(card) {
  const canvas = renderCard(card);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG creation failed');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  const name = card.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  link.download = `${name || 'weather'}-roast.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
