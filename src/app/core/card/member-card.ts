import qrcode from 'qrcode-generator';

// Carte de membre au format carte bancaire (85,6 × 54 mm), dessinée à 300 dpi : 1012 × 638 px.
// La même image sert à l'aperçu, au PNG et au PDF : ce que le membre voit est ce qu'il imprime.

export const CARD_W = 1012;
export const CARD_H = 638;

export interface CardData {
  firstName: string;
  lastName: string;
  title: string;
  organization: string;
  country: string;
  category: string;
  number: string;
  joinedYear: number;
  validYear?: number;
  verifyUrl: string;
  verifyLabel: string;
  networkName: string;
  photo?: HTMLImageElement | null;
  logo?: HTMLImageElement | null;
  colors: { primary: string; deep: string; accent: string; accentLight: string };
}

const TITLE = '"Space Grotesk", system-ui, sans-serif';
const TEXT = 'Inter, system-ui, sans-serif';

/** Attend les polices du site : sinon le canvas dessine avec une police de secours. */
export async function cardFontsReady() {
  await Promise.all([
    document.fonts.load(`700 40px ${TITLE}`),
    document.fonts.load(`600 20px ${TITLE}`),
    document.fonts.load(`400 20px ${TEXT}`),
    document.fonts.load(`600 20px ${TEXT}`),
  ]).catch(() => undefined);
}

export function loadImage(src: string, crossOrigin = false): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function canvas() {
  const c = document.createElement('canvas');
  c.width = CARD_W;
  c.height = CARD_H;
  return c;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** Texte réduit jusqu'à tenir dans la largeur donnée. */
function fit(g: CanvasRenderingContext2D, text: string, weight: string, size: number, family: string, maxW: number, min = 14) {
  let s = size;
  g.font = `${weight} ${s}px ${family}`;
  while (g.measureText(text).width > maxW && s > min) {
    s -= 1;
    g.font = `${weight} ${s}px ${family}`;
  }
  if (g.measureText(text).width > maxW) {
    let t = text;
    while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  return text;
}

function rays(g: CanvasRenderingContext2D, cx: number, cy: number, r1: number, r2: number, color: string, alpha: number) {
  g.save();
  g.strokeStyle = color;
  g.globalAlpha = alpha;
  g.lineWidth = 2;
  for (let a = 0; a < 360; a += 7.5) {
    const t = (a * Math.PI) / 180;
    g.beginPath();
    g.moveTo(cx + Math.cos(t) * r1, cy + Math.sin(t) * r1);
    g.lineTo(cx + Math.cos(t) * r2, cy + Math.sin(t) * r2);
    g.stroke();
  }
  g.beginPath();
  g.arc(cx, cy, r1 - 14, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function qr(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, dark: string) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const pad = 10;
  g.fillStyle = '#ffffff';
  roundRect(g, x, y, size, size, 14);
  g.fill();
  const cell = (size - pad * 2) / n;
  g.fillStyle = dark;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (q.isDark(r, c)) g.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
}

function initials(d: CardData) {
  return ((d.firstName[0] ?? '') + (d.lastName[0] ?? '')).toUpperCase();
}

/** Recto : photo, nom, fonction, pays, catégorie, validité, QR de vérification. */
export function drawFront(d: CardData): HTMLCanvasElement {
  const c = canvas();
  const g = c.getContext('2d')!;
  const { primary, deep, accent, accentLight } = d.colors;

  // Fond crème
  g.fillStyle = '#f4f7fa';
  g.fillRect(0, 0, CARD_W, CARD_H);

  // Bande verte à gauche
  const band = 330;
  const grad = g.createLinearGradient(0, 0, band, CARD_H);
  grad.addColorStop(0, primary);
  grad.addColorStop(1, deep);
  g.fillStyle = grad;
  g.fillRect(0, 0, band, CARD_H);
  g.save();
  g.beginPath();
  g.rect(0, 0, band, CARD_H);
  g.clip();
  rays(g, band - 20, CARD_H + 10, 150, 330, accent, 0.22);
  g.restore();
  // Filet or
  g.fillStyle = accent;
  g.fillRect(band, 0, 6, CARD_H);

  // Photo
  const px = 55;
  const py = 70;
  const pw = 220;
  const ph = 270;
  g.save();
  roundRect(g, px - 6, py - 6, pw + 12, ph + 12, 30);
  g.fillStyle = accent;
  g.fill();
  roundRect(g, px, py, pw, ph, 24);
  g.clip();
  if (d.photo) {
    const ratio = Math.max(pw / d.photo.width, ph / d.photo.height);
    const w = d.photo.width * ratio;
    const h = d.photo.height * ratio;
    g.drawImage(d.photo, px + (pw - w) / 2, py + (ph - h) / 2, w, h);
  } else {
    g.fillStyle = '#ffffff';
    g.fillRect(px, py, pw, ph);
    g.fillStyle = primary;
    g.font = `700 92px ${TITLE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(initials(d), px + pw / 2, py + ph / 2);
  }
  g.restore();

  // Numéro sous la photo
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillStyle = accentLight;
  g.font = `600 17px ${TEXT}`;
  g.fillText('N° DE MEMBRE', px + pw / 2, 400);
  g.fillStyle = '#ffffff';
  g.font = `700 40px ${TITLE}`;
  g.fillText(`RALSN-${d.number}`, px + pw / 2, 445);

  // Membre depuis
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.font = `400 17px ${TEXT}`;
  g.fillText(`Membre depuis ${d.joinedYear}`, px + pw / 2, 580);

  // En-tête : logo + réseau
  const x0 = band + 50;
  const right = CARD_W - 50;
  g.textAlign = 'left';
  if (d.logo) {
    // Pastille blanche arrondie, comme dans l'en-tête du site
    g.save();
    g.shadowColor = 'rgba(1, 26, 54, 0.18)';
    g.shadowBlur = 14;
    g.shadowOffsetY = 4;
    roundRect(g, x0, 36, 84, 72, 16);
    g.fillStyle = '#ffffff';
    g.fill();
    g.restore();
    const lh = 58;
    const lw = Math.min((d.logo.width / d.logo.height) * lh, 76);
    g.drawImage(d.logo, x0 + (84 - lw) / 2, 36 + (72 - lh) / 2, lw, lh);
  }
  const tx = x0 + 100;
  g.fillStyle = primary;
  g.font = `700 30px ${TITLE}`;
  g.fillText('RALSN', tx, 72);
  g.fillStyle = '#6b7785';
  g.font = `500 14.5px ${TEXT}`;
  g.fillText(fit(g, d.networkName.toUpperCase(), '500', 14.5, TEXT, right - tx), tx, 96);

  // Pastille « Carte de membre »
  g.font = `700 16px ${TEXT}`;
  const label = 'CARTE DE MEMBRE';
  const lw2 = g.measureText(label).width + 36;
  roundRect(g, x0, 136, lw2, 36, 18);
  g.fillStyle = accent;
  g.fill();
  g.fillStyle = deep;
  g.fillText(label, x0 + 18, 160);

  // Nom
  const maxW = right - x0;
  g.fillStyle = '#0b1d33';
  g.fillText('', 0, 0);
  const first = fit(g, d.firstName, '600', 34, TITLE, maxW);
  g.fillText(first, x0, 225);
  const last = fit(g, d.lastName.toUpperCase(), '700', 46, TITLE, maxW);
  g.fillStyle = primary;
  g.fillText(last, x0, 276);

  // Fonction / organisation
  g.fillStyle = '#3a4a5c';
  g.fillText(fit(g, d.title, '500', 21, TEXT, maxW), x0, 318);
  g.fillStyle = '#6b7785';
  g.fillText(fit(g, d.organization, '400', 19, TEXT, maxW), x0, 346);

  // Champs bas
  const qrSize = 170;
  const qx = right - qrSize;
  const qy = CARD_H - qrSize - 42;
  const fields: [string, string][] = [
    ['PAYS', d.country],
    ['CATÉGORIE', d.category],
    ['VALABLE JUSQU’AU', d.validYear ? `31/12/${d.validYear}` : 'Cotisation à régler'],
  ];
  let fy = 410;
  const fw = qx - x0 - 24;
  for (const [k, v] of fields) {
    g.fillStyle = accent;
    g.font = `700 14px ${TEXT}`;
    g.fillText(k, x0, fy);
    g.fillStyle = '#0b1d33';
    g.fillText(fit(g, v, '600', 21, TEXT, fw), x0, fy + 27);
    fy += 66;
  }

  // QR
  qr(g, d.verifyUrl, qx, qy, qrSize, '#0b1d33');
  g.fillStyle = '#6b7785';
  g.font = `500 13px ${TEXT}`;
  g.textAlign = 'center';
  g.fillText('Scanner pour vérifier', qx + qrSize / 2, qy + qrSize + 24);
  g.textAlign = 'left';

  return c;
}

/** Verso : identité du réseau, mentions, adresse de vérification. */
export function drawBack(d: CardData): HTMLCanvasElement {
  const c = canvas();
  const g = c.getContext('2d')!;
  const { primary, deep, accent, accentLight } = d.colors;

  const grad = g.createLinearGradient(0, 0, CARD_W, CARD_H);
  grad.addColorStop(0, primary);
  grad.addColorStop(1, deep);
  g.fillStyle = grad;
  g.fillRect(0, 0, CARD_W, CARD_H);
  rays(g, CARD_W - 60, 60, 170, 420, accent, 0.16);
  rays(g, 40, CARD_H + 40, 120, 260, accent, 0.1);

  // Logo dans un médaillon blanc
  const cx = CARD_W / 2;
  g.save();
  g.beginPath();
  g.arc(cx, 150, 78, 0, Math.PI * 2);
  g.fillStyle = '#ffffff';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = accent;
  g.stroke();
  if (d.logo) {
    // Découpé dans le médaillon : le fond blanc du logo ne dépasse pas.
    g.beginPath();
    g.arc(cx, 150, 75, 0, Math.PI * 2);
    g.clip();
    const lh = 92;
    const lw = (d.logo.width / d.logo.height) * lh;
    g.drawImage(d.logo, cx - lw / 2, 150 - lh / 2, lw, lh);
  }
  g.restore();

  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.fillText(fit(g, d.networkName, '700', 30, TITLE, CARD_W - 140), cx, 285);
  g.fillStyle = accentLight;
  g.font = `600 17px ${TEXT}`;
  g.fillText('DES RESPONSABLES DE LA SANTÉ NUMÉRIQUE, RÉUNIS', cx, 318);

  g.fillStyle = 'rgba(255,255,255,0.82)';
  g.font = `400 19px ${TEXT}`;
  g.fillText('Cette carte est personnelle. Elle atteste de l’appartenance', cx, 380);
  g.fillText('de son titulaire au réseau pour l’année indiquée au recto.', cx, 406);

  // Signature
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(cx - 150, 486);
  g.lineTo(cx + 150, 486);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.font = `500 16px ${TEXT}`;
  g.fillText('Le Secrétariat général', cx, 510);

  // Bandeau bas : vérification
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.fillRect(0, CARD_H - 72, CARD_W, 72);
  g.fillStyle = accentLight;
  g.font = `700 14px ${TEXT}`;
  g.fillText('VÉRIFIER CETTE CARTE', cx, CARD_H - 44);
  g.fillStyle = '#ffffff';
  g.font = `500 17px ${TEXT}`;
  g.fillText(d.verifyLabel, cx, CARD_H - 20);
  g.textAlign = 'left';
  return c;
}

// --- PDF minimal : une page par face, au format exact de la carte, image JPEG pleine page. ---

export function cardPdf(faces: HTMLCanvasElement[]): Blob {
  const W = 242.65; // 85,6 mm en points
  const H = 153.07; // 54 mm
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (p: string | Uint8Array) => {
    const b = typeof p === 'string' ? enc.encode(p) : p;
    parts.push(b);
    length += b.length;
  };
  const obj = (n: number, body: (string | Uint8Array)[]) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    body.forEach(push);
    push('\nendobj\n');
  };

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const pageIds = faces.map((_, i) => 3 + i * 3);
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2, [`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${faces.length} >>`]);
  faces.forEach((face, i) => {
    const page = 3 + i * 3;
    const content = page + 1;
    const image = page + 2;
    const jpeg = dataUrlBytes(face.toDataURL('image/jpeg', 0.95));
    const draw = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
    obj(page, [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${image} 0 R >> >> /Contents ${content} 0 R >>`,
    ]);
    obj(content, [`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`]);
    obj(image, [
      `<< /Type /XObject /Subtype /Image /Width ${face.width} /Height ${face.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      '\nendstream',
    ]);
  });
  const count = 3 + faces.length * 3;
  const xref = length;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let n = 1; n < count; n++) push(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

function dataUrlBytes(url: string): Uint8Array {
  const bin = atob(url.split(',')[1]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
