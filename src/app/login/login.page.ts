import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthentificationService } from '../services/authentification.service';
import { AppservicesService } from '../services/appservices.service';
import { Router } from '@angular/router';
import { SyncingService } from '../services/syncing.service';
import { IonInput } from '@ionic/angular';
import { ServersetupComponent } from '../serversetup/serversetup.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  @ViewChild('username') username!: IonInput;
  counter = 0;
  showprogress = false;
  credentials = this.fb.group({
    user_name: ['', [Validators.required]],
    user_password: ['', [Validators.required]],
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthentificationService,
    public appserv: AppservicesService,
    private router: Router,
    private syncingServ: SyncingService
  ) {}

  ionViewDidEnter() {
    this.username.setFocus();
  }
  ngOnInit() {}

  loginchecker($event: any) {
    if ($event.keyCode === 13) {
      this.login();
    }
  }

  async gotosetlocalapi() {
    this.counter = this.counter + 1;

    if (this.counter >= 7) {
      this.appserv.presentToast(
        'Veuillez confirmer le mot de passe administrateur svp!',
        'primary'
      );
      const modal = await this.appserv.modalCtrl.create({
        component: ServersetupComponent,
        cssClass: 'modal-border-radius-20',
        componentProps: {
          title: 'Vérification mot de passe administrateur',
          type: 'password',
        },
      });

      modal.present();
    }
  }

  isanyconnection() {
    if (this.appserv.getactualuser().id) {
      this.router.navigateByUrl('/uzisha', { replaceUrl: true });
    }
  }

  async login() {
    const form: any = this.credentials.getRawValue();

    if (form.user_name?.length > 0 && form.user_password?.length > 0) {
      this.showprogress = true;

      // 🔥 1. INIT SANCTUM (CSRF)
      this.appserv.initSanctumSession().subscribe({
        next: () => {
          // 🔐 2. LOGIN NORMAL (inchangé)
          this.authService.login(form).subscribe(
            (data: any) => {
              console.log('login response', data);
              this.showprogress = false;

              if (data.message === 'success') {
                // ✅ TA LOGIQUE EXISTANTE (inchangée)
                this.appserv.setactualuser(data.user);
                localStorage.setItem('TOKEN_KEY', data.user.remember_token);
                localStorage.setItem(
                  'actual_menu',
                  JSON.stringify({ name: 'Cero Uzisha', icon: 'home' })
                );
                this.appserv.setpermission(data.user.role_permissions);
                this.appserv.SetDefaultPrinterConfig();
                this.appserv.setactualenterprise(data.enterprise);
                localStorage.setItem(
                  'newmoneys',
                  JSON.stringify(data.defaultmoney)
                );
                localStorage.setItem(
                  'session_version',
                  data.session_version.toString()
                );

                // 🔄 SYNC
                this.syncingServ.gettingAllDataFromApi();

                this.router.navigateByUrl('/uzisha');

                this.appserv.presentToast(`Vous êtes connecté`, 'success');
              } else {
                this.appserv.presentToast(
                  'Accès refusé. Veuillez réessayer ou contacter votre administrateur',
                  'warning'
                );
              }
            },

            (error) => {
              this.handleLoginError(form);
            }
          );
        },

        error: (err) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur initialisation session (Sanctum)',
            'danger'
          );
        },
      });
    }
  }

  private handleLoginError(form: any) {
    this.showprogress = false;

    const localuser = this.appserv.actualUser;

    this.showprogress = true;

    if (
      localuser.user_name === form.user_name &&
      localuser.user_password === form.user_password
    ) {
      this.router.navigateByUrl('/uzisha');
      this.appserv.presentToast(`Vous êtes connecté`, 'success');

      console.log('passing trought local storage');
    } else {
      this.showprogress = false;
      this.appserv.presentToast('Connexion impossible', 'danger');
    }
  }
  getingEseInfos() {
    this.authService
      .getingEseInfos(this.appserv.getactualuser().enterprise_id)
      .subscribe(
        (data) => {
          this.appserv.setactualenterprise(data.enterprise);
        },
        (error) => {
          this.appserv.presentToast('Aucune entreprise configurée', 'warning');
        }
      );
  }

  nothing() {}
  get user_name() {
    return this.credentials.get('user_name');
  }

  get user_password() {
    return this.credentials.get('user_password');
  }
}
