import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { api } from './api';

export type CardStatus = 'valide' | 'a-regulariser' | 'suspendue';

export interface MemberCard {
  number: string;
  firstName: string;
  lastName: string;
  title: string;
  organization: string;
  country: string;
  category: string;
  photo?: string;
  joinedAt: string;
  validYear?: number;
  verifyCode: string;
  status: CardStatus;
}

export interface CardCheck {
  number: string;
  name: string;
  title: string;
  organization: string;
  country: string;
  category: string;
  photo?: string;
  joinedAt: string;
  validYear?: number;
  status: CardStatus;
}

/** Carte de membre : données du membre connecté, photo pleine qualité, vérification publique. */
@Injectable({ providedIn: 'root' })
export class CardService {
  private readonly http = inject(HttpClient);

  mine() {
    return this.http.get<MemberCard>(api('/me/card'));
  }

  /** Photo servie par l'API : le navigateur peut la dessiner dans la carte sans restriction. */
  photo() {
    return this.http.get(api('/me/card/photo'), { responseType: 'blob' });
  }

  verify(code: string) {
    return this.http.get<CardCheck>(api(`/verify/${encodeURIComponent(code)}`));
  }
}
