import { Component, OnInit, ViewChild } from '@angular/core';
import { AppservicesService } from '../services/appservices.service';
import { Menu } from '../interfaces/menu';
import { IonInput } from '@ionic/angular';
import { SystemAlertItem } from '../shared/components/system-alert-strip/system-alert-strip.component';

@Component({
  selector: 'app-welcomepage',
  templateUrl: './welcomepage.component.html',
  styleUrls: ['./welcomepage.component.scss'],
})
export class WelcomepageComponent implements OnInit {
  @ViewChild('defaultinput') defaultinput!: IonInput;
  results: any[] = [];
  menu: Menu[] = [];
  submenu: any = [];
  search: any;
  stockSummary: any = null;
  loadingStockSummary = false;
  systemAlerts: SystemAlertItem[] = [];

  constructor(public appserv: AppservicesService) {}

  ngOnInit() {
    const records: any = localStorage.getItem('permission');
    if (records !== 'null') {
      let dataMenu: any[] = JSON.parse(records);
      this.submenu = dataMenu.filter((item) => item.type === 'submenu');
      this.menu = dataMenu.filter((item) => item.type === 'menu');
      this.results = this.menu;
    }
  }
  
 ngAfterViewInit() {
    this.loadSystemAlerts();
  }

 loadSystemAlerts() {
  this.systemAlerts = [];

  this.loadStockSystemAlert();
  //this.loadLicenseSystemAlert();
  //this.loadExpensesSystemAlert();
}

loadStockSystemAlert() {
  this.appserv.http.get(this.appserv.apiUrl+'/stock-alerts/dashboard').subscribe({
    next: (res: any) => {
      const summary = res?.data?.summary;

      if (!summary || summary.total_alerts <= 0) return;

      this.upsertSystemAlert({
        id: 'stock-alert',
        type: 'stock',
        title: `${summary.total_alerts} alertes stock`,
        subtitle: `${summary.out_of_stock || 0} finis · ${summary.low_stock || 0} en alerte · ${summary.expired || 0} expirés`,
        icon: 'notifications-outline',
        route: '/uzisha/stock-alert-dashboard',
        priority: 1,
      });
    },
  });
}

loadLicenseSystemAlert() {
  const ese = this.appserv.actualEse;

  if (!ese) return;

  if (ese.status === 'disabled') {
    this.upsertSystemAlert({
      id: 'license-disabled',
      type: 'license',
      title: 'Licence inactive',
      subtitle: 'Votre entreprise est en mode essai ou désactivée',
      icon: 'key-outline',
      route: '/uzisha',
      priority: 2,
    });
  }
}

loadExpensesSystemAlert() {
  // À brancher plus tard sur ton API des dépenses non validées.
  // Exemple :
  // this.appserv.get('expenses/pending-summary').subscribe(...)
}

upsertSystemAlert(alert: SystemAlertItem) {
  const index = this.systemAlerts.findIndex((item) => item.id === alert.id);

  if (index >= 0) {
    this.systemAlerts[index] = alert;
  } else {
    this.systemAlerts.push(alert);
  }

  this.systemAlerts = [...this.systemAlerts].sort(
    (a, b) => (a.priority || 99) - (b.priority || 99)
  );
}

handleSystemAlertClick(alert: SystemAlertItem) {
  if (alert.route) {
    this.appserv.route.navigateRoot([alert.route]);
  }
}

dismissSystemAlert(alert: SystemAlertItem) {
  this.systemAlerts = this.systemAlerts.filter((item) => item.id !== alert.id);
}

  goToStockDashboard() {
    this.appserv.route.navigateRoot(['/uzisha/stock-alert-dashboard']);
  }
  changeActualMenu(menu: any) {
    this.appserv.changeActualMenu({ name: menu.name, icon: menu.icon });
    this.appserv.actualMenu.icon = menu.icon;
    this.appserv.actualMenu.name = menu.name;
  }

 

  async gotoprofitpage() {
     sessionStorage.setItem('profit_access', Date.now().toString());

              this.appserv.route.navigateRoot(
                ['/uzisha/profit-dashboard-page'],
                { replaceUrl: true }
              );

              return true;
    // const alert = await this.appserv.alertctrl.create({
    //   header: 'Accès sécurisé',
    //   message: 'Veuillez entrer le mot de passe',
    //   inputs: [
    //     {
    //       name: 'password',
    //       type: 'password',
    //       placeholder: 'Mot de passe',
    //     },
    //   ],
    //   buttons: [
    //     {
    //       text: 'Annuler',
    //       role: 'cancel',
    //     },
    //     {
    //       text: 'Valider',
    //       handler: (data: any) => {
    //         const enteredPassword = data.password;

    //         if (!enteredPassword) {
    //           this.appserv.presentToast('Mot de passe requis');
    //           return false;
    //         }

    //         const validPasswords = this.appserv.generateProfitPasswords();

    //         if (validPasswords.includes(enteredPassword)) {
    //           sessionStorage.setItem('profit_access', Date.now().toString());

    //           this.appserv.route.navigateRoot(
    //             ['/uzisha/profit-dashboard-page'],
    //             { replaceUrl: true }
    //           );

    //           return true;
    //         } else {
    //           this.appserv.presentToast('Mot de passe incorrect');
    //           return false;
    //         }
    //       },
    //     },
    //   ],
    // });

    // await alert.present();

    // // 🔥 AUTO FOCUS
    // setTimeout(() => {
    //   const input: any = document.querySelector('ion-alert input');
    //   if (input) {
    //     input.focus();
    //   }
    // }, 300);
  }
}
