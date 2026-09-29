// src/app/services/pwa-update.service.ts
import { Injectable } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { AlertController } from '@ionic/angular';

@Injectable({ providedIn: 'root' })
export class PwaUpdateService {
  constructor(
    private swUpdate: SwUpdate,
    private alertCtrl: AlertController
  ) {}

  init() {
    if (!this.swUpdate.isEnabled) return;

    this.swUpdate.versionUpdates.subscribe(async event => {
      if (event.type === 'VERSION_READY') {
        const alert = await this.alertCtrl.create({
          header: 'Nouvelle version disponible',
          message: 'Une mise à jour est prête. Voulez-vous recharger l’application ?',
          buttons: [
            { text: 'Plus tard', role: 'cancel' },
            {
              text: 'Mettre à jour',
              handler: async () => {
                await this.swUpdate.activateUpdate();
                document.location.reload();
              }
            }
          ]
        });

        await alert.present();
      }
    });
  }
}