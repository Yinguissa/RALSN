import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  signal,
  viewChild,
} from '@angular/core';
import { SITE } from '../../../../core/config/site.config';
import { Icon } from '../../../../shared/components';

type Format = 'portrait' | 'carre' | 'story';

const SIZES: Record<Format, [number, number]> = {
  portrait: [1080, 1350],
  carre: [1080, 1080],
  story: [1080, 1920],
};

// Générateur de visuel "J'y serai". Tout est dessiné dans le navigateur :
// la photo n'est jamais envoyée sur un serveur.
@Component({
  selector: 'app-jy-serai-page',
  imports: [Icon],
  templateUrl: './jy-serai.html',
  styleUrl: './jy-serai.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JySeraiPage {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly event = { title: 'Lancement officiel du réseau', date: '21 janvier 2027', place: '[VILLE]' };
  protected readonly formats: { id: Format; label: string }[] = [
    { id: 'portrait', label: 'Post 4:5' },
    { id: 'carre', label: 'Carré' },
    { id: 'story', label: 'Story' },
  ];

  protected readonly name = signal('');
  protected readonly role = signal('');
  protected readonly country = signal('');
  protected readonly format = signal<Format>('portrait');
  protected readonly photo = signal<HTMLImageElement | null>(null);
  protected readonly copied = signal(false);

  protected readonly shareText = () =>
    `J'y serai. Rendez-vous le ${this.event.date} pour le ${this.event.title.toLowerCase()} du ${SITE.shortName}, ${SITE.name}.`;

  protected readonly shareUrl = () => 'https://wa.me/?text=' + encodeURIComponent(this.shareText());

  constructor() {
    effect(() => this.draw());
    // Redessine quand les polices sont chargées.
    document.fonts?.ready.then(() => this.draw());
  }

  protected onFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => this.photo.set(img);
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  protected download() {
    const link = document.createElement('a');
    link.download = `jy-serai-${this.format()}.png`;
    link.href = this.canvas().nativeElement.toDataURL('image/png');
    link.click();
  }

  protected async copyText() {
    await navigator.clipboard?.writeText(this.shareText());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  private draw() {
    const [w, h] = SIZES[this.format()];
    const el = this.canvas().nativeElement;
    el.width = w;
    el.height = h;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    const name = this.name() || 'Votre nom';
    const role = this.role() || 'Votre fonction';
    const country = this.country();
    const photo = this.photo();

    ctx.fillStyle = '#0D1B2A';
    ctx.fillRect(0, 0, w, h);

    // Bandeau haut
    ctx.fillStyle = '#3DDC97';
    this.roundRect(ctx, 80, 80, 220, 72, 20);
    ctx.fill();
    ctx.fillStyle = '#0D1B2A';
    ctx.font = '700 40px "Space Grotesk", sans-serif';
    ctx.fillText(SITE.shortName, 104, 130);

    // Photo ronde
    const r = Math.min(w, h) * 0.2;
    const cx = w / 2;
    const cy = h * 0.4;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (photo) {
      const scale = Math.max((r * 2) / photo.width, (r * 2) / photo.height);
      const pw = photo.width * scale;
      const ph = photo.height * scale;
      ctx.drawImage(photo, cx - pw / 2, cy - ph / 2, pw, ph);
    } else {
      ctx.fillStyle = '#2F5F8F';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 ${r * 0.6}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(this.initials(name), cx, cy + r * 0.2);
    }
    ctx.restore();
    ctx.strokeStyle = '#3DDC97';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.stroke();

    // Textes
    ctx.textAlign = 'center';
    let y = cy + r + 140;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 110px "Space Grotesk", sans-serif';
    ctx.fillText("J'y serai.", cx, y);
    y += 80;
    ctx.font = '600 46px Inter, sans-serif';
    ctx.fillText(name, cx, y);
    y += 56;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '400 36px Inter, sans-serif';
    ctx.fillText(country ? `${role}, ${country}` : role, cx, y);

    // Pied
    ctx.fillStyle = '#F4B400';
    this.roundRect(ctx, 80, h - 240, w - 160, 160, 32);
    ctx.fill();
    ctx.fillStyle = '#0D1B2A';
    ctx.textAlign = 'left';
    ctx.font = '700 44px "Space Grotesk", sans-serif';
    ctx.fillText(this.event.title, 120, h - 165);
    ctx.font = '500 34px Inter, sans-serif';
    ctx.fillText(`${this.event.date}, ${this.event.place}`, 120, h - 115);
    ctx.textAlign = 'start';
  }

  private initials(name: string) {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
}
