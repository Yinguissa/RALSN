import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE } from '../../../../core/config/site.config';

@Component({
  selector: 'app-legal-page',
  template: `
    <section class="section">
      <div class="container" style="max-width: 760px">
        <h1 style="font-size: clamp(2rem, 5vw, 2.6rem)">Mentions légales</h1>
        <h3>Éditeur</h3>
        <p>{{ site.name }} ({{ site.shortName }}). Siège : {{ site.headquarters }}. Contact : {{ site.email }}.</p>
        <h3>Hébergement</h3>
        <p>[HÉBERGEUR], [ADRESSE].</p>
        <h3>Données personnelles</h3>
        <p>
          Les données transmises par les formulaires servent uniquement à traiter les demandes. Elles ne sont jamais
          revendues. Chaque personne peut demander leur consultation, leur correction ou leur suppression en écrivant à
          {{ site.email }}.
        </p>
        <h3>Annuaire des membres</h3>
        <p>L'annuaire est réservé aux membres connectés. Un membre peut à tout moment retirer sa fiche depuis son profil.</p>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalPage {
  protected readonly site = SITE;
}
