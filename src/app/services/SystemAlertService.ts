import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SystemAlertItem } from '../shared/components/system-alert-strip/system-alert-strip.component';

export interface LicenseUiState {
  active: boolean;
  level: 'ok' | 'warning' | 'critical';
  code?: string;
  message?: string;
  readonlyMode: boolean;
  blocked: boolean;
  daysLeft?: number | null;
}

@Injectable({ providedIn: 'root' })
export class SystemAlertService {
  private alerts$ = new BehaviorSubject<SystemAlertItem[]>([]);

  private licenseState$ = new BehaviorSubject<LicenseUiState>({
    active: false,
    level: 'ok',
    readonlyMode: false,
    blocked: false,
  });

  get alerts() {
    return this.alerts$.asObservable();
  }

  get licenseState() {
    return this.licenseState$.asObservable();
  }

  get value() {
    return this.alerts$.value;
  }

  get currentLicenseState() {
    return this.licenseState$.value;
  }

  setAlerts(alerts: SystemAlertItem[]) {
    this.alerts$.next(alerts);
  }

  add(alert: SystemAlertItem) {
    const filtered = this.value.filter(a => a.id !== alert.id);
    this.alerts$.next([...filtered, alert].sort((a, b) => (a.priority || 99) - (b.priority || 99)));
  }

  remove(id: string) {
    this.alerts$.next(this.value.filter(a => a.id !== id));
  }

  setLicenseState(state: LicenseUiState) {
    this.licenseState$.next(state);
  }

  clearLicenseState() {
    this.licenseState$.next({
      active: false,
      level: 'ok',
      readonlyMode: false,
      blocked: false,
    });

    this.remove('license-warning');
    this.remove('license-critical');
  }
}