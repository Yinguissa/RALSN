import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DOCUMENT, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ResourceItem } from '../../../../core/models';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { Icon, Skeleton } from '../../../../shared/components';
import { Search } from '../../../../shared/utils';
import { Watermark } from '../../components/watermark';

// Documents réservés : comptes rendus et documents de travail, avec liseuse en filigrane.
@Component({
  selector: 'app-documents-page',
  imports: [DatePipe, RouterLink, Icon, Skeleton, Watermark],
  templateUrl: './documents.html',
  styleUrl: './documents.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
})
export class DocumentsPage {
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly content = inject(ContentService);
  protected readonly me = injectCurrentMember();
  private readonly all = toSignal(this.content.resources());
  private readonly poles = toSignal(this.content.poles(), { initialValue: [] });

  /** ?doc=r3 ouvre directement la liseuse. */
  readonly docId = input<string>(undefined, { alias: 'doc' });

  protected readonly search = new Search(250);
  protected readonly category = signal('');
  protected readonly reading = signal<ResourceItem | null>(null);
  protected readonly now = new Date();

  protected readonly loaded = computed(() => this.all() !== undefined);
  private readonly reserved = computed(() =>
    (this.all() ?? []).filter((d) => d.access === 'membres').sort((a, b) => b.date.localeCompare(a.date)),
  );
  protected readonly categories = computed(() => [...new Set(this.reserved().map((d) => d.category))]);
  protected readonly results = computed(() => {
    const q = this.search.query();
    return this.reserved().filter(
      (d) => (!q || d.title.toLowerCase().includes(q)) && (!this.category() || d.category === this.category()),
    );
  });

  constructor() {
    effect(() => {
      const id = this.docId();
      const found = (this.all() ?? []).find((d) => d.id === id);
      if (found) this.reading.set(found);
    });
    effect(() => {
      this.doc.body.style.overflow = this.reading() ? 'hidden' : '';
    });
  }

  protected poleName(slug?: string) {
    return slug ? this.poles().find((p) => p.slug === slug)?.short : undefined;
  }

  protected isNew(d: ResourceItem) {
    return Date.now() - new Date(d.date).getTime() < 8 * 86_400_000;
  }

  protected close() {
    if (!this.reading()) return;
    this.reading.set(null);
    if (this.docId()) this.router.navigate([], { queryParams: { doc: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected pages(d: ResourceItem) {
    return Array.from({ length: Math.min(d.pages ?? 3, 3) }, (_, i) => i + 1);
  }

  ngOnDestroy() {
    this.doc.body.style.overflow = '';
  }

  protected download(d: import('../../../../core/models').ResourceItem) {
    this.content.download(d);
  }
}
