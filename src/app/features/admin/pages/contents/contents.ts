import { ConfirmService } from '../../../../shared/components/confirm-dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { GalleryAlbum, NewsItem, ResourceItem } from '../../../../core/models';
import { AdminContentService, AlbumInput, NewsInput } from '../../../../core/services/admin-content.service';
import { errorMessage } from '../../../../core/services/api';
import { ContentService } from '../../../../core/services/content.service';
import { Icon, Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';

type Tab = 'actualites' | 'ressources' | 'galerie' | 'poles' | 'chiffres';

const EMPTY_NEWS: NewsInput = { title: '', category: 'Vie du réseau', excerpt: '', body: '', tone: '', publish: true };
const EMPTY_DOC = { title: '', category: 'Guide', access: 'membres', pole: '', summary: '', pages: '', date: '' };
const emptyAlbum = (): AlbumInput => ({ title: '', date: new Date().toISOString().slice(0, 10), place: '', summary: '', published: true });

// Gestion des contenus publiés sur le site : actualités, documents, galerie photo.
@Component({
  selector: 'app-contents-page',
  imports: [DatePipe, FormsModule, Icon, Pagination],
  templateUrl: './contents.html',
  styles: `
    .thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; margin: 14px 0; }
    .thumb { position: relative; aspect-ratio: 4 / 3; border-radius: 10px; overflow: hidden; background: var(--cream, #f4f1e8); }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .thumb .bar { position: absolute; inset: auto 0 0 0; display: flex; justify-content: space-between; gap: 4px; padding: 4px;
      background: linear-gradient(transparent, rgba(0,0,0,.65)); }
    .thumb button { border: 0; border-radius: 6px; padding: 2px 6px; font-size: .72rem; cursor: pointer; background: rgba(255,255,255,.9); }
    .thumb.is-cover { outline: 3px solid var(--laurel); }
    .drop { display: block; border: 2px dashed var(--line); border-radius: 12px; padding: 18px; text-align: center; cursor: pointer; }
    .drop input { display: none; }
    .album-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentsPage {
  private readonly dlg = inject(ConfirmService);
  private readonly content = inject(ContentService);
  private readonly admin = inject(AdminContentService);

  protected readonly tab = signal<Tab>('actualites');
  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'actualites', label: 'Actualités' },
    { id: 'ressources', label: 'Documents' },
    { id: 'galerie', label: 'Galerie photo' },
    { id: 'poles', label: 'Commissions' },
    { id: 'chiffres', label: 'Chiffres clés' },
  ];
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  // ---------- Actualités
  protected readonly news = signal<NewsItem[]>([]);
  protected readonly newsPager = new Pager(this.news, 8);
  protected readonly editing = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected draft: NewsInput = { ...EMPTY_NEWS };
  protected cover: File | null = null;

  // ---------- Documents
  protected readonly resources = signal<ResourceItem[]>([]);
  protected readonly resourcesPager = new Pager(this.resources, 8);
  protected readonly uploading = signal(false);
  protected doc = { ...EMPTY_DOC };
  protected docFile: File | null = null;
  protected readonly categories = ['Stratégie', 'Compte rendu', 'Guide', 'Statuts', 'Étude'];

  // ---------- Galerie
  protected readonly albums = signal<GalleryAlbum[]>([]);
  protected readonly openAlbum = signal<string | null>(null);
  protected readonly albumForm = signal(false);
  protected album: AlbumInput = emptyAlbum();
  protected readonly current = computed(() => this.albums().find((a) => a.slug === this.openAlbum()) ?? null);

  protected readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  protected readonly figures = toSignal(this.content.keyFigures());

  constructor() {
    this.loadNews();
    this.loadResources();
    this.loadAlbums();
  }

  private loadNews() {
    this.admin.news().subscribe((l) => this.news.set(l));
  }
  private loadResources() {
    this.content.resources().subscribe((l) => this.resources.set(l));
  }
  private loadAlbums() {
    this.admin.albums().subscribe((l) => this.albums.set(l));
  }

  private done(message: string) {
    this.busy.set(false);
    this.error.set('');
    this.notice.set(message);
    setTimeout(() => this.notice.set(''), 5000);
  }
  private fail(e: unknown) {
    this.busy.set(false);
    this.uploading.set(false);
    this.error.set(errorMessage(e));
  }

  // ---------- Actualités
  newNews() {
    this.draft = { ...EMPTY_NEWS };
    this.cover = null;
    this.editingId.set(null);
    this.editing.set(!this.editing());
  }

  edit(n: NewsItem) {
    this.draft = {
      title: n.title,
      category: n.category,
      excerpt: n.excerpt,
      body: n.body.join('\n\n'),
      tone: n.tone,
      publish: n.status !== 'BROUILLON',
      video: n.video ? 'https://youtu.be/' + n.video : '',
    };
    this.cover = null;
    this.editingId.set(n.id ?? null);
    this.editing.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  pickCover(e: Event) {
    this.cover = (e.target as HTMLInputElement).files?.[0] ?? null;
  }

  saveNews() {
    if (!this.draft.title.trim()) return;
    this.busy.set(true);
    const id = this.editingId();
    const req = id ? this.admin.updateNews(id, this.draft) : this.admin.createNews(this.draft);
    req.subscribe({
      next: (saved) => {
        const finish = () => {
          this.editing.set(false);
          this.loadNews();
          this.done(this.draft.publish ? 'Actualité publiée sur le site.' : 'Brouillon enregistré.');
        };
        if (this.cover && saved.id) this.admin.newsCover(saved.id, this.cover).subscribe({ next: finish, error: (e) => this.fail(e) });
        else finish();
      },
      error: (e) => this.fail(e),
    });
  }

  async removeNews(n: NewsItem) {
    if (!n.id || !(await this.dlg.ask({ title: 'Retirer cette actualité ?', message: `« ${n.title} » ne sera plus visible sur le site.`, confirmLabel: 'Retirer', tone: 'danger', icon: 'megaphone' }))) return;
    this.admin.removeNews(n.id).subscribe({ next: () => (this.loadNews(), this.done('Actualité retirée.')), error: (e) => this.fail(e) });
  }

  // ---------- Documents
  pickDoc(e: Event) {
    this.docFile = (e.target as HTMLInputElement).files?.[0] ?? null;
    if (this.docFile && !this.doc.title) this.doc.title = this.docFile.name.replace(/\.[^.]+$/, '');
  }

  uploadDoc() {
    if (!this.docFile || !this.doc.title.trim()) return;
    this.uploading.set(true);
    const fields: Record<string, string> = { title: this.doc.title, category: this.doc.category, access: this.doc.access };
    if (this.doc.pole) fields['pole'] = this.doc.pole;
    if (this.doc.summary) fields['summary'] = this.doc.summary;
    if (this.doc.pages) fields['pages'] = String(this.doc.pages);
    if (this.doc.date) fields['date'] = this.doc.date;
    this.admin.uploadResource(this.docFile, fields).subscribe({
      next: () => {
        this.uploading.set(false);
        this.doc = { ...EMPTY_DOC };
        this.docFile = null;
        this.loadResources();
        this.done('Document mis en ligne.');
      },
      error: (e) => this.fail(e),
    });
  }

  async removeDoc(r: ResourceItem) {
    if (!(await this.dlg.ask({ title: 'Retirer ce document ?', message: `« ${r.title} » ne sera plus téléchargeable.`, confirmLabel: 'Retirer', tone: 'danger', icon: 'file' }))) return;
    this.admin.removeResource(r.id).subscribe({ next: () => (this.loadResources(), this.done('Document retiré.')), error: (e) => this.fail(e) });
  }

  open(r: ResourceItem) {
    this.content.download(r);
  }

  // ---------- Galerie
  newAlbum() {
    this.album = emptyAlbum();
    this.albumForm.set(!this.albumForm());
  }

  editAlbum(a: GalleryAlbum) {
    this.album = {
      title: a.title,
      date: a.date,
      place: a.place,
      summary: a.summary ?? '',
      published: a.published !== false,
      video: a.video ? 'https://youtu.be/' + a.video : '',
    };
    this.albumForm.set(true);
  }

  saveAlbum() {
    if (!this.album.title.trim()) return;
    this.busy.set(true);
    const slug = this.albumForm() && this.openAlbum() && this.current()?.title ? this.openAlbum() : null;
    const req = slug ? this.admin.updateAlbum(slug, this.album) : this.admin.createAlbum(this.album);
    req.subscribe({
      next: (a) => {
        this.albumForm.set(false);
        this.upsert(a);
        this.openAlbum.set(a.slug);
        this.done(slug ? 'Album mis à jour.' : 'Album créé. Ajoutez maintenant les photos.');
      },
      error: (e) => this.fail(e),
    });
  }

  addPhotos(e: Event) {
    const input = e.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const slug = this.openAlbum();
    if (!files.length || !slug) return;
    this.uploading.set(true);
    // Envoi par paquets de 5 : une connexion lente ne bloque pas tout l'album.
    const batches: File[][] = [];
    for (let i = 0; i < files.length; i += 5) batches.push(files.slice(i, i + 5));
    const next = (i: number) => {
      if (i >= batches.length) {
        this.uploading.set(false);
        input.value = '';
        this.done(`${files.length} photo(s) ajoutée(s), réduites et optimisées automatiquement.`);
        return;
      }
      this.admin.addPhotos(slug, batches[i]).subscribe({ next: (a) => (this.upsert(a), next(i + 1)), error: (err) => this.fail(err) });
    };
    next(0);
  }

  setCover(photoId?: string) {
    const slug = this.openAlbum();
    if (!slug || !photoId) return;
    this.admin.setCover(slug, photoId).subscribe({ next: (a) => this.upsert(a), error: (e) => this.fail(e) });
  }

  async removePhoto(photoId?: string) {
    if (!photoId || !(await this.dlg.ask({ title: 'Supprimer cette photo ?', message: 'Elle sera retirée de l’album. Cette action est définitive.', confirmLabel: 'Supprimer', tone: 'danger', icon: 'image' }))) return;
    this.admin.removePhoto(photoId).subscribe({ next: () => this.loadAlbums(), error: (e) => this.fail(e) });
  }

  async removeAlbum(a: GalleryAlbum) {
    if (!(await this.dlg.ask({ title: 'Supprimer cet album ?', message: `« ${a.title} » et ses ${a.photos.length} photos seront supprimés définitivement.`, confirmLabel: 'Supprimer l’album', tone: 'danger', icon: 'image' }))) return;
    this.admin.removeAlbum(a.slug).subscribe({
      next: () => {
        this.openAlbum.set(null);
        this.loadAlbums();
        this.done('Album supprimé.');
      },
      error: (e) => this.fail(e),
    });
  }

  private upsert(a: GalleryAlbum) {
    this.albums.update((list) => (list.some((x) => x.slug === a.slug) ? list.map((x) => (x.slug === a.slug ? a : x)) : [a, ...list]));
  }
}
