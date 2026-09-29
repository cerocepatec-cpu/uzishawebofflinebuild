import { Component } from '@angular/core';
import { register } from 'swiper/element/bundle';
import { ConnectionService } from 'ng-connection-service';
import { AppservicesService } from './services/appservices.service';
import { Users } from './interfaces/users';
import { Router } from '@angular/router';
import { NewfenceComponent } from './finances/fences/newfence/newfence.component';
import { Menu } from './interfaces/menu';
import { NotificationsComponent } from './notifications/notifications.component';
import { InfosagentComponent } from './agents/infosagent/infosagent.component';
import { SettingsPage } from './settings/settings.page';
import { IntroPage } from './intro/intro.page';
import { OthersmenumobileComponent } from './module/uzisha/home/othersmenumobile/othersmenumobile.component';
import {
  SystemAlertService,
  LicenseUiState,
} from './services/SystemAlertService';
import { PwaUpdateService } from './services/pwa-update.service';
import { PwaInstallService } from './services/pwa-install.service';
import { environment } from 'src/environments/environment.prod';

register();
@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  keyword: string = '';
  showsearch_input = false;
  actualuser: Users = {};
  submenu: any = [];
  public results: any[] = [];
  showmenutext = true;
  menu: Menu[] = [];
  licenseState: LicenseUiState | null = null;
  canInstall = false;

  ngOnInit() {
    this.checkSession();

    this.systemAlertService.licenseState.subscribe((state) => {
      this.licenseState = state;
      this.appserv.setReadonlyMode(state.readonlyMode);
    });

    setTimeout(() => {
      const records = localStorage.getItem('permission');

      if (typeof records !== 'undefined' && records !== null) {
        let dataMenu: any[] = JSON.parse(records);

        this.submenu = dataMenu.filter((item) => item.type === 'submenu');

        this.menu = dataMenu.filter((item) => item.type === 'menu');

        this.results = this.menu;
      }
    }, 2000);

    const token = localStorage.getItem('TOKEN_KEY');

    if (!token) {
      this.route.navigate(['/login']);
    }
  }

  ionViewDidEnter() {
    const records = localStorage.getItem('permission');
    if (typeof records !== 'undefined' && records !== null) {
      let dataMenu: any[] = JSON.parse(records);
      this.submenu = dataMenu.filter((item) => item.type === 'submenu');
      this.menu = dataMenu.filter((item) => item.type === 'menu');
      this.results = this.menu;
    }
  }

  checkSession() {
    const version = localStorage.getItem('session_version');

    if (!version) {
      this.route.navigateByUrl('/login', {
        replaceUrl: true,
      });

      return;
    }
    this.appserv.http
      .get(`${this.appserv.apiUrl}/users/me`, {
        withCredentials: true,
      })
      .subscribe({
        next: () => {},
        error: () => {
          localStorage.removeItem('actualUser');
          localStorage.removeItem('actualEnterprise');
          localStorage.removeItem('TOKEN_KEY');
          localStorage.removeItem('permission');
          localStorage.removeItem('session_version');
          this.route.navigateByUrl('/login', { replaceUrl: true });
        },
      });
  }

  constructor(
    private systemAlertService: SystemAlertService,
    private connectionservice: ConnectionService,
    public appserv: AppservicesService,
    private route: Router
  ) {
    this.actualuser = this.appserv.getactualuser();

    this.checkInternetConnectivity();
  }

  goToLicenseSettings() {
    this.appserv.route.navigateRoot(['/uzisha/settings']);
  }
  async gotoOthersmenu() {
    const modal = await this.appserv.modalCtrl.create({
      component: OthersmenumobileComponent,
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.5, 0.75, 0.8, 1],
    });
    modal.present();
  }

  async shownotificationcenter() {
    const modal = await this.appserv.modalCtrl.create({
      component: NotificationsComponent,
      componentProps: { isModal: true },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 1,
      breakpoints: [0.5, 0.75, 0.8, 1],
    });
    modal.present();
  }

  async gotouserprofil() {
    const modal = await this.appserv.modalCtrl.create({
      component: InfosagentComponent,
      componentProps: { actualuser: this.appserv.getactualuser() },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 1,
      breakpoints: [0.5, 0.75, 0.8, 1],
    });
    modal.present();
  }

  async showcerouzishainfos() {
    const modal = await this.appserv.modalCtrl.create({
      component: IntroPage,
      componentProps: { isModal: true },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 1,
      breakpoints: [0.5, 0.75, 0.8, 1],
    });
    modal.present();
  }

  async showsettingspage() {
    const modal = await this.appserv.modalCtrl.create({
      component: SettingsPage,
      componentProps: { isModal: true },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 1,
      breakpoints: [0.5, 0.75, 0.8, 1],
    });
    modal.present();
  }

  async fencing() {
    const modal = await this.appserv.modalCtrl.create({
      component: NewfenceComponent,
      cssClass: 'modal-border-radius-20',
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
  }

  checkInternetConnectivity() {
    this.connectionservice.monitor().subscribe((connectivity) => {
      if (connectivity.hasInternetAccess && connectivity.hasNetworkConnection) {
        localStorage.setItem('online', 'true');
      } else {
        localStorage.setItem('online', 'false');
      }
    });
  }

  logout() {
    localStorage.removeItem('actualUser');
    localStorage.removeItem('TOKEN_KEY');
    this.route.navigateByUrl('/login', { replaceUrl: true });
  }

  async presenteFencePage() {
    const modal = await this.appserv.modalCtrl.create({
      component: NewfenceComponent,
      componentProps: { isModal: true },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 1,
      breakpoints: [0.5, 0.75, 0.8, 1],
    });
    modal.present();
  }
}
