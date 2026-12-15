import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../../core/config/site.config';
import { I18nService, TranslatePipe, TranslationKey } from '../../../../core/i18n';
import { ContentService } from '../../../../core/services/content.service';
import { EventsService } from '../../../../core/services/events.service';
import { Countdown, Icon, QrBadge } from '../../../../shared/components';
import { CountUp, Reveal } from '../../../../shared/directives';
import { NewsCard } from '../../components/news-card';
import { PoleCard } from '../../components/pole-card';
import { PresidentWord } from '../../components/president-word';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, DatePipe, Countdown, Icon, QrBadge, PoleCard, NewsCard, PresidentWord, CountUp, Reveal, TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly content = inject(ContentService);
  private readonly events = inject(EventsService);

  protected readonly i18n = inject(I18nService);
  protected readonly site = SITE;
  protected readonly figures = toSignal(this.content.keyFigures());
  protected readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  protected readonly news = toSignal(this.content.news(), { initialValue: [] });
  protected readonly upcoming = toSignal(this.events.upcoming(), { initialValue: [] });
  protected readonly nextEvent = computed(() => this.upcoming()[0]);
  protected readonly goalPercent = computed(() =>
    Math.round(((this.figures()?.countries ?? 0) / SITE.memberGoal) * 100),
  );

  /** Chiffres clés affichés sous le bandeau d'accueil, animés à l'apparition. */
  protected readonly figureItems = computed(() => {
    const f = this.figures();
    const items: { value: number | undefined; label: TranslationKey }[] = [
      { value: f?.countries, label: 'home.fig.countries' },
      { value: f?.members, label: 'home.fig.members' },
      { value: f?.subRegions, label: 'home.fig.regions' },
      { value: f?.boardSeats, label: 'home.fig.board' },
    ];
    return items;
  });

  // Les textes sont dans core/i18n (fr.ts et en.ts).
  protected readonly commitments = ([1, 2, 3, 4] as const).map((n) => ({
    title: `home.commit.${n}.title` as TranslationKey,
    text: `home.commit.${n}.text` as TranslationKey,
  }));

  protected readonly benefits: TranslationKey[] = ['home.benefit.1', 'home.benefit.2', 'home.benefit.3', 'home.benefit.4'];
}
