import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from './core/i18n';
import { AppearanceService } from './core/services/appearance.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  // Démarrés dès le lancement : couleurs, animations et langue s'appliquent à toutes les pages.
  private readonly appearance = inject(AppearanceService);
  private readonly i18n = inject(I18nService);
}
