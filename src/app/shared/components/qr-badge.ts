import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

// Motif de QR code décoratif généré à partir d'un texte.
// En production, utiliser un vrai générateur de QR code côté serveur ou une bibliothèque dédiée.
@Component({
  selector: 'app-qr-badge',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 21 21" role="img" [attr.aria-label]="'Code ' + value()">
      <rect width="21" height="21" fill="#fff" />
      @for (c of cells(); track $index) {
        <rect [attr.x]="c[0]" [attr.y]="c[1]" width="1" height="1" fill="#0D1B2A" />
      }
      @for (p of corners; track $index) {
        <rect [attr.x]="p[0]" [attr.y]="p[1]" width="7" height="7" fill="#0D1B2A" />
        <rect [attr.x]="p[0] + 1" [attr.y]="p[1] + 1" width="5" height="5" fill="#fff" />
        <rect [attr.x]="p[0] + 2" [attr.y]="p[1] + 2" width="3" height="3" fill="#0D1B2A" />
      }
    </svg>
  `,
  styles: `
    svg {
      display: block;
      border-radius: 6px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QrBadge {
  readonly value = input.required<string>();
  readonly size = input(120);
  protected readonly corners = [
    [0, 0],
    [14, 0],
    [0, 14],
  ];

  protected readonly cells = computed(() => {
    let seed = [...this.value()].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const out: [number, number][] = [];
    for (let y = 0; y < 21; y++) {
      for (let x = 0; x < 21; x++) {
        const inCorner = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        seed = (seed * 1103515245 + 12345) >>> 0;
        if (!inCorner && seed % 100 < 45) {
          out.push([x, y]);
        }
      }
    }
    return out;
  });
}
