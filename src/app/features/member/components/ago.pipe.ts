import { Pipe, PipeTransform } from '@angular/core';

/** « à l'instant », « il y a 3 h », « hier », « il y a 4 jours », puis la date. */
@Pipe({ name: 'ago' })
export class AgoPipe implements PipeTransform {
  transform(iso: string): string {
    const diff = (Date.now() - new Date(iso).getTime()) / 60_000;
    if (diff < 1) return 'à l’instant';
    if (diff < 60) return `il y a ${Math.round(diff)} min`;
    if (diff < 60 * 24) return `il y a ${Math.round(diff / 60)} h`;
    const days = Math.floor(diff / (60 * 24));
    if (days === 1) return 'hier';
    if (days < 7) return `il y a ${days} jours`;
    return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  }
}
