import { Component, OnDestroy, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-session-expired',
  templateUrl: './session-expired.component.html',
  styleUrls: ['./session-expired.component.scss'],
})
export class SessionExpiredComponent implements OnInit, OnDestroy {
  countdown = 10;
  private interval: any;

  constructor(private modalCtrl: ModalController, private router: Router) {}

  ngOnInit(): void {
    this.interval = setInterval(async () => {
      this.countdown--;

      if (this.countdown <= 0) {
        clearInterval(this.interval);

        localStorage.removeItem('actualUser');
        localStorage.removeItem('actualEnterprise');
        localStorage.removeItem('TOKEN_KEY');
        localStorage.removeItem('permission');
        localStorage.removeItem('session_version');
        sessionStorage.clear();

        await this.modalCtrl.dismiss();

        this.router.navigateByUrl('/login', {
          replaceUrl: true,
        });
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
