import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { Icon } from '../../../../shared/components';

// Commissions du membre : fil d'échanges, documents et réunions.
@Component({
  selector: 'app-my-poles-page',
  imports: [Icon],
  templateUrl: './my-poles.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyPolesPage {
  private readonly content = inject(ContentService);
  private readonly membersService = inject(MembersService);
  protected readonly member = injectCurrentMember();
  protected readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  protected readonly activities = toSignal(this.content.activities(), { initialValue: [] });

  protected readonly mine = computed(() => this.poles().filter((p) => this.member().poles.includes(p.slug)));
  protected readonly others = computed(() => this.poles().filter((p) => !this.member().poles.includes(p.slug)));
  protected readonly active = signal('');
  protected readonly current = computed(() => this.mine().find((p) => p.slug === this.active()) ?? this.mine()[0]);

  protected readonly draft = signal('');
  protected readonly posts = signal<{ text: string; when: string }[]>([]);

  join(slug: string) {
    const m = this.member();
    this.membersService.update(m.id, { poles: [...m.poles, slug] });
    this.active.set(slug);
  }

  post() {
    const text = this.draft().trim();
    if (!text) return;
    this.posts.update((list) => [{ text, when: "à l'instant" }, ...list]);
    this.draft.set('');
  }
}
