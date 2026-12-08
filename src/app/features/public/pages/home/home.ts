import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../../core/config/site.config';
import { ContentService } from '../../../../core/services/content.service';
import { EventsService } from '../../../../core/services/events.service';
import { Countdown, Icon, QrBadge } from '../../../../shared/components';
import { CountUp, Reveal } from '../../../../shared/directives';
import { NewsCard } from '../../components/news-card';
import { PoleCard } from '../../components/pole-card';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, DatePipe, Countdown, Icon, QrBadge, PoleCard, NewsCard, CountUp, Reveal],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly content = inject(ContentService);
  private readonly events = inject(EventsService);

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
    return [
      { value: f?.countries, label: 'pays représentés' },
      { value: f?.members, label: 'membres actifs' },
      { value: f?.subRegions, label: 'sous-régions' },
      { value: f?.boardSeats, label: 'postes au bureau' },
    ];
  });

  protected readonly commitments = [
    { title: 'Partager', text: 'Les réussites et les échecs de chaque pays, pour gagner du temps.' },
    { title: 'Coopérer', text: 'Faire vivre la coopération Sud-Sud entre responsables de santé numérique.' },
    { title: 'Aligner', text: 'Rapprocher les appuis des partenaires des stratégies nationales.' },
    { title: 'Transmettre', text: "Garder l'expérience des anciens directeurs au service du continent." },
  ];

  protected readonly benefits = [
    'Annuaire des responsables de santé numérique du continent',
    'Comptes rendus, études et modèles de documents',
    'Pôles de travail et échanges entre pays',
    'Inscription prioritaire aux événements',
  ];
}
