import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NewsItem } from '../../../../core/models';
import { ContentService } from '../../../../core/services/content.service';
import { Icon, Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';

type Tab = 'actualites' | 'ressources' | 'poles' | 'chiffres';

// Gestion des contenus publiés sur le site.
@Component({
  selector: 'app-contents-page',
  imports: [DatePipe, FormsModule, Icon, Pagination],
  templateUrl: './contents.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentsPage {
  private readonly content = inject(ContentService);
  private readonly loadedNews = toSignal(this.content.news(), { initialValue: [] });
  private readonly drafts = signal<NewsItem[]>([]);
  protected readonly news = computed(() => [...this.drafts(), ...this.loadedNews()]);
  protected readonly newsPager = new Pager(this.news, 8);
  protected readonly resources = toSignal(this.content.resources(), { initialValue: [] });
  protected readonly resourcesPager = new Pager(this.resources, 8);
  protected readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  protected readonly figures = toSignal(this.content.keyFigures());

  protected readonly tab = signal<Tab>('actualites');
  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'actualites', label: 'Actualités' },
    { id: 'ressources', label: 'Ressources' },
    { id: 'poles', label: 'Commissions' },
    { id: 'chiffres', label: 'Chiffres clés' },
  ];

  protected readonly editing = signal(false);
  protected draft = { title: '', category: 'Vie du réseau', excerpt: '' };
  protected readonly saved = signal('');

  publish() {
    if (!this.draft.title.trim()) return;
    this.drafts.update((list) => [
      {
        slug: 'brouillon-' + Date.now(),
        title: this.draft.title,
        category: this.draft.category,
        excerpt: this.draft.excerpt,
        date: new Date().toISOString().slice(0, 10),
        body: [this.draft.excerpt],
        tone: '',
      },
      ...list,
    ]);
    this.draft = { title: '', category: 'Vie du réseau', excerpt: '' };
    this.editing.set(false);
  }

  saveFigures() {
    this.saved.set('Chiffres clés mis à jour sur la page d’accueil.');
  }
}
