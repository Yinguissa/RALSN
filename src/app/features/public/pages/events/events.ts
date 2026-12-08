import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EventsService } from '../../../../core/services/events.service';
import { EventRow } from '../../components/event-row';
import { TranslatePipe } from '../../../../core/i18n';

type Tab = 'avenir' | 'passes' | 'tous';

@Component({
  selector: 'app-events-page',
  imports: [EventRow, TranslatePipe],
  templateUrl: './events.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventsPage {
  private readonly all = toSignal(inject(EventsService).list(), { initialValue: [] });

  protected readonly tab = signal<Tab>('avenir');
  protected readonly type = signal('');
  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'avenir', label: 'À venir' },
    { id: 'passes', label: 'Passés' },
    { id: 'tous', label: 'Tous' },
  ];
  protected readonly types = ['Assemblée générale', 'Forum', 'Webinaire', 'Atelier', 'Session du bureau'];

  protected readonly events = computed(() => {
    const now = Date.now();
    return this.all()
      .filter((e) => {
        const future = new Date(e.date).getTime() >= now;
        if (this.tab() === 'avenir' && !future) return false;
        if (this.tab() === 'passes' && future) return false;
        return !this.type() || e.type === this.type();
      })
      .sort((a, b) => (this.tab() === 'passes' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  });
}
