import { computed, inject } from '@angular/core';
import { Member } from '../models';
import { AuthService } from './auth.service';
import { MembersService } from './members.service';

/** Fiche vide affichée le temps que l'annuaire arrive (évite les erreurs d'affichage au premier rendu). */
const LOADING: Member = {
  id: '',
  number: '',
  firstName: '',
  lastName: '',
  title: '',
  organization: '',
  country: '',
  subRegion: "Afrique de l'Ouest",
  category: 'titulaire',
  poles: [],
  email: '',
  joinedAt: new Date().toISOString().slice(0, 10),
  status: 'actif',
  feeStatus: 'a-jour',
  color: '#0FA968',
};

// Fiche du membre connecté, à utiliser dans un composant de l'espace membre.
export function injectCurrentMember() {
  const auth = inject(AuthService);
  const members = inject(MembersService);
  return computed(() => {
    const user = auth.user();
    const id = user?.memberId;
    const found = id ? members.members().find((m) => m.id === id) : undefined;
    return found ?? { ...LOADING, firstName: user?.firstName ?? '', lastName: user?.lastName ?? '', email: user?.email ?? '' };
  });
}
