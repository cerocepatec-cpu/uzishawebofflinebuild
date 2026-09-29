import { Component, OnInit, Input } from '@angular/core';
import { Invoice } from 'src/app/interfaces/invoices';
import { AppservicesService } from 'src/app/services/appservices.service';
import { DetailsInvoice } from '../../../interfaces/detailinvoice';
import { InfosdebtComponent } from 'src/app/debts/infosdebt/infosdebt.component';
import { InvoiceService } from 'src/app/services/invoice.service';

@Component({
  selector: 'app-detailinvoice',
  templateUrl: './detailinvoice.component.html',
  styleUrls: ['./detailinvoice.component.scss'],
})
export class DetailinvoiceComponent implements OnInit {
  @Input() invoicesent: any = {};

  showprogress = false;
  details: DetailsInvoice[] = [];
  search: any;

  constructor(
    public appserv: AppservicesService,
    private invoiceserv: InvoiceService
  ) {}

  ngOnInit() {
    this.details = [];

    this.invoicesent.details.forEach((detail: any) => {
      if (!detail.subservices) {
        detail.subservices = [];
      }

      detail.withdraw_qty_input = Number(detail.quantity_to_withdraw || 0);
      detail.withdraw_selected = Number(detail.quantity_to_withdraw || 0) > 0;

      this.details.push(detail);
    });
  }

  getWithdrawDetails(): any[] {
    return this.details.filter(
      (detail: any) => Number(detail.quantity_to_withdraw || 0) > 0
    );
  }

  hasWithdrawDetails(): boolean {
    return this.getWithdrawDetails().length > 0;
  }

  getWithdrawTotal(): number {
    return this.getWithdrawDetails().reduce((sum: number, detail: any) => {
      return sum + Number(detail.quantity_to_withdraw || 0);
    }, 0);
  }

  getSelectedWithdrawTotal(): number {
    return this.details.reduce((sum: number, detail: any) => {
      if (!detail.withdraw_selected) {
        return sum;
      }

      return sum + Number(detail.withdraw_qty_input || 0);
    }, 0);
  }

  toggleWithdrawDetail(detail: any, event: any) {
    detail.withdraw_selected = event.detail.checked;

    if (detail.withdraw_selected) {
      detail.withdraw_qty_input = Number(detail.quantity_to_withdraw || 0);
    } else {
      detail.withdraw_qty_input = 0;
    }
  }

  changeWithdrawDetailQty(detail: any, event: any) {
    let value = Number(event.detail.value || 0);
    const maxQty = Number(detail.quantity_to_withdraw || 0);

    if (value < 0) {
      value = 0;
    }

    if (value > maxQty) {
      value = maxQty;
      detail.withdraw_qty_input = maxQty;

      this.appserv.presentToast(
        'La quantité retirée ne peut pas dépasser la quantité restante à retirer',
        'warning'
      );

      return;
    }

    detail.withdraw_qty_input = value;
    detail.withdraw_selected = value > 0;
  }

  selectAllWithdrawDetails() {
    this.details.forEach((detail: any) => {
      const qty = Number(detail.quantity_to_withdraw || 0);

      if (qty > 0) {
        detail.withdraw_selected = true;
        detail.withdraw_qty_input = qty;
      }
    });
  }

  clearWithdrawSelection() {
    this.details.forEach((detail: any) => {
      detail.withdraw_selected = false;
      detail.withdraw_qty_input = 0;
    });
  }

  async confirmSelectedWithdraw() {
    const detailsToWithdraw = this.details
      .filter((detail: any) => detail.withdraw_selected && Number(detail.withdraw_qty_input || 0) > 0)
      .map((detail: any) => ({
        id: detail.id,
        quantity: Number(detail.withdraw_qty_input || 0),
      }));

    if (detailsToWithdraw.length <= 0) {
      this.appserv.presentToast(
        'Veuillez sélectionner au moins un article à confirmer',
        'warning'
      );
      return;
    }

    const alert = await this.appserv.alertctrl.create({
      header: 'Confirmation retrait',
      message: `Confirmez-vous le retrait de ${this.getSelectedWithdrawTotal()} article(s) ?`,
      mode: 'ios',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Confirmer',
          handler: () => {
            this.markWithdrawn(detailsToWithdraw);
          },
        },
      ],
    });

    alert.present();
  }

  markAllWithdrawn() {
    const detailsToWithdraw = this.getWithdrawDetails().map((detail: any) => ({
      id: detail.id,
      quantity: Number(detail.quantity_to_withdraw || 0),
    }));

    if (detailsToWithdraw.length <= 0) {
      this.appserv.presentToast(
        'Aucun article à retirer sur cette facture',
        'warning'
      );
      return;
    }

    this.markWithdrawn(detailsToWithdraw);
  }

  markWithdrawn(detailsToWithdraw: any[]) {
    this.showprogress = true;

    this.invoiceserv.markWithdrawn({
      invoice_id: this.invoicesent.invoice.id,
      details: detailsToWithdraw,
    }).subscribe({
      next: (response: any) => {
        this.showprogress = false;

        if (response?.invoice) {
          this.invoicesent = response.invoice;
          this.ngOnInit();
        } else {
          detailsToWithdraw.forEach((withdraw: any) => {
            const detail: any = this.details.find((d: any) => d.id === withdraw.id);

            if (detail) {
              const remaining = Number(detail.quantity_to_withdraw || 0) - Number(withdraw.quantity || 0);
              detail.quantity_to_withdraw = remaining > 0 ? remaining : 0;
              detail.withdraw_qty_input = 0;
              detail.withdraw_selected = false;
            }
          });
        }

        this.appserv.presentToast(
          'Retrait confirmé avec succès',
          'success'
        );
      },
      error: () => {
        this.showprogress = false;

        this.appserv.presentToast(
          'Impossible de confirmer le retrait',
          'danger'
        );
      },
    });
  }

  async gotopaymentsviewer() {
    const debt = {
      debt: this.invoicesent.debt[0],
      payments: this.invoicesent.payments,
    };

    const modal = await this.appserv.modalCtrl.create({
      component: InfosdebtComponent,
      componentProps: { debtsent: debt },
      cssClass: 'modal-border-radius-20',
    });

    modal.present();
  }
}