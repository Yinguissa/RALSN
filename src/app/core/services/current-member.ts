import { computed, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { MembersService } from './members.service';

// Fiche du membre connecté, à utiliser dans un composant de l'espace membre.
export function injectCurrentMember() {
  const auth = inject(AuthService);
  const members = inject(MembersService);
  return computed(() => {
    const id = auth.user()?.memberId;
    return (id ? members.members().find((m) => m.id === id) : undefined) ?? members.members()[0];
  });
}
