import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ModalController } from '@ionic/angular';
import { SessionExpiredComponent } from 'src/app/components/session-expired/session-expired.component';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private modalOpened = false;

  constructor(private modalCtrl: ModalController) {}

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const version = localStorage.getItem('session_version') || '';

    const cloned = req.clone({
      withCredentials: true,
      setHeaders: {
        'X-SESSION-VERSION': version,
      },
    });

    return next.handle(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('🚨 AUTH INTERCEPTOR', {
          url: req.url,
          method: req.method,
          status: error.status,
          response: error.error,
          sessionVersion: version,
        });
        if (
          (error.status === 401 || error.status === 419) &&
          !this.modalOpened
        ) {
          this.modalOpened = true;
          this.showSessionExpiredModal();
        }

        return throwError(() => error);
      })
    );
  }

  async showSessionExpiredModal() {
    const modal = await this.modalCtrl.create({
      component: SessionExpiredComponent,
      backdropDismiss: false,
      cssClass: 'session-expired-modal',
    });

    modal.onDidDismiss().then(() => {
      this.modalOpened = false;
    });

    await modal.present();
  }
}
