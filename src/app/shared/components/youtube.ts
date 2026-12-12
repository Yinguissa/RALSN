import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { inject } from '@angular/core';

/**
 * Vidéo YouTube « légère » : seule l'image d'aperçu (≈30 Ko) est chargée avec la page.
 * Le lecteur YouTube (≈1 Mo de scripts) ne se charge qu'au clic sur « lecture ».
 * Version youtube-nocookie : pas de cookies de suivi avant la lecture.
 */
@Component({
  selector: 'app-youtube',
  template: `
    @if (playing()) {
      <iframe
        [src]="embed()"
        [title]="title()"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    } @else {
      <button type="button" class="yt" (click)="playing.set(true)" [attr.aria-label]="'Lire la vidéo : ' + title()">
        <img [src]="'https://i.ytimg.com/vi/' + id() + '/hqdefault.jpg'" [alt]="''" loading="lazy" decoding="async" (error)="$any($event.target).style.display = 'none'" />
        <span class="yt__play" aria-hidden="true">
          <svg viewBox="0 0 68 48" width="68" height="48"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.3.3 34 .3 34 .3s-21.3 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 12.9.1 24 .1 24s0 11.1 1.4 16.3a8.5 8.5 0 0 0 6 6C12.7 47.7 34 47.7 34 47.7s21.3 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35.1 67.9 24 67.9 24s0-11.1-1.4-16.3z" fill="#0b3b26" fill-opacity=".9"/><path d="M45 24 27 14v20z" fill="#fff"/></svg>
        </span>
      </button>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      aspect-ratio: 16 / 9;
      border-radius: 16px;
      overflow: hidden;
      background: #0b3b26;
    }
    iframe,
    .yt,
    .yt img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
    }
    .yt {
      padding: 0;
      cursor: pointer;
      background: none;
    }
    .yt img {
      object-fit: cover;
      transition: transform 0.4s ease;
    }
    .yt:hover img {
      transform: scale(1.03);
    }
    .yt__play {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Youtube {
  private readonly sanitizer = inject(DomSanitizer);
  readonly id = input.required<string>();
  readonly title = input('Vidéo');
  protected readonly playing = signal(false);
  protected readonly embed = computed<SafeResourceUrl>(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.id())}?autoplay=1&rel=0`),
  );
}
