import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

import { SystemAlertService } from '../../services/SystemAlertService';

@Injectable()
export class SanctumInterceptor implements HttpInterceptor {

  constructor(private alertService: SystemAlertService) {}

  /**
   * APIs externes uniquement.
   * Ces URLs ne doivent pas recevoir les cookies Laravel.
   */
  private excludedUrls: string[] = [
    'https://external-api.com',
    'https://maps.googleapis.com',
    'https://api.openai.com',
    'https://api.ipify.org',
    '/public-api',
    '/no-auth'
  ];

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const url = req.url;

    if (this.isExcluded(url)) {
      return next.handle(req);
    }

    const xsrfToken = this.getXsrfToken();

    const request = req.clone({
      withCredentials: true,
      setHeaders: xsrfToken
        ? {
            'X-XSRF-TOKEN': xsrfToken
          }
        : {}
    });

    return next.handle(request).pipe(

      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {

          const licenseHeader = event.headers.get('X-License-Status');

          if (licenseHeader) {
            try {
              const license = JSON.parse(licenseHeader);
              this.handleLicense(license);
            } catch (e) {
              console.warn('Invalid license header', e);
            }
          }
        }
      }),

      catchError((error: HttpErrorResponse) => {

        if (error.status === 403 && error.error?.license) {
          this.handleLicense(error.error.license);
        }

        return throwError(() => error);
      })
    );
  }

  private isExcluded(url: string): boolean {
    return this.excludedUrls.some(excluded => url.includes(excluded));
  }

  private getXsrfToken(): string | null {
    const match = document.cookie.match(new RegExp('(^| )XSRF-TOKEN=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
  }

  private handleLicense(license: any) {
    if (!license) return;

    if (license.level === 'critical') {
      this.alertService.setLicenseState({
        active: true,
        level: 'critical',
        code: license.code,
        message: license.message,
        readonlyMode: true,
        blocked: true,
        daysLeft: license.days_left ?? null,
      });

      this.alertService.add({
        id: 'license-critical',
        type: 'danger',
        title: 'Licence invalide',
        subtitle: license.message,
        icon: 'key-outline',
        route: '/uzisha/settings',
        priority: 1,
      });

      return;
    }

    if (license.level === 'warning') {
      this.alertService.setLicenseState({
        active: true,
        level: 'warning',
        code: license.code,
        message: license.message,
        readonlyMode: true,
        blocked: false,
        daysLeft: license.days_left ?? null,
      });

      this.alertService.add({
        id: 'license-warning',
        type: 'warning',
        title: 'Licence bientôt expirée',
        subtitle: license.message,
        icon: 'time-outline',
        route: '/uzisha/settings',
        priority: 2,
      });

      return;
    }

    if (license.level === 'ok') {
      this.alertService.clearLicenseState();
    }
  }
}