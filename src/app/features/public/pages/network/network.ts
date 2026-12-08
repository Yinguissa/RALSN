import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SITE, SUB_REGIONS } from '../../../../core/config/site.config';
import { ContentService } from '../../../../core/services/content.service';
import { Reveal } from '../../../../shared/directives';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-network-page',
  imports: [RouterLink, Reveal, TranslatePipe],
  templateUrl: './network.html',
  styleUrl: './network.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NetworkPage {
  private readonly content = inject(ContentService);
  protected readonly site = SITE;
  protected readonly subRegions = SUB_REGIONS;
  private readonly board = toSignal(this.content.board(), { initialValue: [] });

  // Postes du bureau regroupés par fonction.
  protected readonly boardGroups = computed(() => {
    const groups = new Map<string, string[]>();
    for (const seat of this.board()) {
      groups.set(seat.group, [...(groups.get(seat.group) ?? []), seat.title]);
    }
    return [...groups.entries()].map(([name, seats]) => ({ name, seats }));
  });

  protected readonly timeline = [
    { year: '2018', text: 'Premiers échanges entre pays pour créer une association continentale.' },
    { year: '2026', text: "Assemblée générale constitutive à Addis-Abeba, les 19 et 20 novembre. Élection du premier bureau." },
    { year: '2027', text: 'Démarrage officiel des travaux en janvier. Feuille de route et règlement intérieur.' },
    { year: '2028', text: "Mise en œuvre du plan d'actions 2028 et 2029." },
  ];

  protected readonly objectives = [
    'Partager les expériences en santé numérique entre pays.',
    'Améliorer les relations entre partenaires et gouvernements.',
    'Créer la communauté des anciens directeurs de santé numérique du continent.',
    "Collaborer avec l'Africa CDC, l'OMS et tous les partenaires.",
  ];

  protected readonly rules = [
    { title: 'Élection', text: 'Le président et les vice-présidents sont élus par tous les États membres. Chaque sous-région désigne deux représentants qui élisent les autres membres du bureau.' },
    { title: 'Mandat', text: 'Deux ans, non renouvelable, pour tous les postes.' },
    { title: 'Présidence tournante', text: 'La présidence tourne entre les cinq sous-régions du continent.' },
    { title: 'Vacance', text: 'Un président qui quitte ses fonctions nationales est remplacé par le premier vice-président, puis par le suivant.' },
    { title: 'Sessions', text: 'Le bureau se réunit tous les trois mois. Les membres se réunissent une fois par an.' },
    { title: 'Financement', text: 'Cotisations des membres et contributions des donateurs.' },
  ];
}
