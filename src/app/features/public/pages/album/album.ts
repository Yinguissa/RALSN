import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DOCUMENT, computed, effect, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContentService } from '../../../../core/services/content.service';
import { I18nService, TranslatePipe } from '../../../../core/i18n';
import { Icon, Youtube } from '../../../../shared/components';
import { Reveal } from '../../../../shared/directives';
import { Cover } from '../../components/cover';

const TONES = ['forest', 'ink', 'leaf', 'laurel'] as const;

@Component({
  selector: 'app-album-page',
  imports: [RouterLink, DatePipe, Icon, Reveal, Cover, TranslatePipe, Youtube],
  templateUrl: './album.html',
  styleUrl: './album.scss',
  host: { '(document:keydown)': 'onKey($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlbumPage {
  private readonly content = inject(ContentService);
  private readonly doc = inject(DOCUMENT);
  protected readonly i18n = inject(I18nService);
  readonly slug = input.required<string>();

  protected readonly album = toSignal(toObservable(this.slug).pipe(switchMap((slug) => this.content.album(slug))));
  protected readonly tones = TONES;

  /** Photo ouverte dans la visionneuse (null : fermée). */
  protected readonly current = signal<number | null>(null);
  protected readonly photo = computed(() => {
    const i = this.current();
    return i === null ? null : (this.album()?.photos[i] ?? null);
  });

  constructor() {
    // Bloque le défilement de la page pendant que la visionneuse est ouverte.
    effect(() => {
      this.doc.body.style.overflow = this.current() === null ? '' : 'hidden';
    });
  }

  protected open(i: number) {
    this.current.set(i);
  }

  protected close() {
    this.current.set(null);
  }

  protected step(delta: number) {
    const total = this.album()?.photos.length ?? 0;
    const i = this.current();
    if (i === null || !total) return;
    this.current.set((i + delta + total) % total);
  }

  protected onKey(e: KeyboardEvent) {
    if (this.current() === null) return;
    if (e.key === 'Escape') this.close();
    else if (e.key === 'ArrowRight') this.step(1);
    else if (e.key === 'ArrowLeft') this.step(-1);
  }

  // Glisser du doigt sur mobile.
  private touchX = 0;
  protected touchStart(e: TouchEvent) {
    this.touchX = e.changedTouches[0].clientX;
  }
  protected touchEnd(e: TouchEvent) {
    const dx = e.changedTouches[0].clientX - this.touchX;
    if (Math.abs(dx) > 50) this.step(dx < 0 ? 1 : -1);
  }

  ngOnDestroy() {
    this.doc.body.style.overflow = '';
  }
}
