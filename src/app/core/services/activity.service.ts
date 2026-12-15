import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { api } from './api';

export interface ActivityUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  color: string;
  lastLogin?: string;
  lastSeen?: string;
  online: boolean;
  actions: number;
  logins: number;
  failed: number;
  calls: number;
}

/** Activité sur une heure (début de l'heure en UTC). */
export interface ActivityHour {
  at: string;
  count: number;
}

export interface ActivityView {
  days: number;
  users: ActivityUser[];
  hours: ActivityHour[];
  online: number;
  activeToday: number;
  activeInPeriod: number;
  logins: number;
  failed: number;
}

export interface ActivityAction {
  at: string;
  category: string;
  action: string;
  target: string;
  status: 'ok' | 'refus' | 'erreur';
  ip: string;
}

export interface ActivityDevice {
  label: string;
  type: string;
  ip: string;
  lastSeen: string;
  validUntil: string;
}

export interface ActivityDetail {
  user: ActivityUser;
  timeline: ActivityAction[];
  devices: ActivityDevice[];
  hours: ActivityHour[];
}

/** Activité des utilisateurs (Back-office > Audit). */
@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly http = inject(HttpClient);

  view(days: number) {
    return this.http.get<ActivityView>(api(`/admin/activity?jours=${days}`));
  }

  detail(id: string, days: number) {
    return this.http.get<ActivityDetail>(api(`/admin/activity/${id}?jours=${days}`));
  }
}
