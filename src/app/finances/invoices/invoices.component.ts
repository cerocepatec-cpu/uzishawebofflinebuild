import { Invoice } from './../../interfaces/invoices';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { UserpickerComponent } from 'src/app/agents/userpicker/userpicker.component';
import { CustomerpickersComponent } from 'src/app/articles/customerpickers/customerpickers.component';
import { Customers } from 'src/app/interfaces/customers';
import { Users } from 'src/app/interfaces/users';
import { AppservicesService } from 'src/app/services/appservices.service';
import { InvoiceService } from 'src/app/services/invoice.service';
import { DetailinvoiceComponent } from './detailinvoice/detailinvoice.component';
import { Duplicataa4Component } from 'src/app/module/uzisha/home/duplicataa4/duplicataa4.component';
import { IonSearchbar } from '@ionic/angular';
import { InvoicePrintComponent } from 'src/app/module/uzisha/home/invoice-print/invoice-print.component';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-invoices',
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss'],
})
export class InvoicesComponent implements OnInit {
  @ViewChild('defaultinput') defaultinput!: IonSearchbar;

  @Input() ismodal: boolean = false;

  showcheckbox = false;
  showprogress = false;

  listselectedinvoices: Invoice[] = [];
  listinvoices: Invoice[] = [];

  keyword = '';
  searchSubject = new Subject<string>();

  selectedPeriod = 'today';
  selectedType = 'all';

  from = '';
  to = '';

  page = 1;
  perPage = 20;

  pagination: any = {
    current_page: 1,
    last_page: 1,
    total: 0,
    has_more_pages: false,
  };

  summary: any = {
    total_invoices: 0,
    total_cancelled: 0,
    total_cash_count: 0,
    total_credit_count: 0,
    total_cancelled_amount: 0,
    total_cash_amount: 0,
    total_credit_amount: 0,
    total_valid_amount: 0,
    grand_total_amount: 0,
  };

  activeUserId: any = null;
  activeCustomerId: any = null;

  periods = [
    { key: 'today', label: 'Aujourd’hui' },
    { key: 'yesterday', label: 'Hier' },
    { key: 'this_month', label: 'Ce mois' },
    { key: 'last_month', label: 'Mois passé' },
    { key: 'this_quarter', label: 'Ce trimestre' },
    { key: 'this_year', label: 'Cette année' },
    { key: 'last_year', label: 'Année passée' },
    { key: 'custom', label: 'Personnaliser' },
  ];

  types = [
    { key: 'all', label: 'Toutes' },
    { key: 'cash', label: 'Cash' },
    { key: 'credit', label: 'Crédit' },
    { key: 'cancelled', label: 'Supprimées' },
  ];

  constructor(
    public appserv: AppservicesService,
    private invoiceserv: InvoiceService
  ) {}

  ngOnInit() {
    this.applyPeriod('today');

    this.searchSubject.pipe(debounceTime(500)).subscribe(() => {
      this.page = 1;
      this.getlist();
    });
  }

  ionViewDidEnter() {
    setTimeout(() => {
      this.defaultinput?.setFocus();
    }, 400);
  }

  onSearchChange(event: any) {
    this.keyword = event?.detail?.value || '';
    this.searchSubject.next(this.keyword);
  }

  applyPeriod(period: string) {
    this.selectedPeriod = period;

    const today = new Date();
    let start = new Date();
    let end = new Date();

    switch (period) {
      case 'today':
        start = today;
        end = today;
        break;

      case 'yesterday':
        start = new Date(today);
        start.setDate(today.getDate() - 1);
        end = new Date(start);
        break;

      case 'this_month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = today;
        break;

      case 'last_month':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;

      case 'this_quarter':
        const quarter = Math.floor(today.getMonth() / 3);
        start = new Date(today.getFullYear(), quarter * 3, 1);
        end = today;
        break;

      case 'this_year':
        start = new Date(today.getFullYear(), 0, 1);
        end = today;
        break;

      case 'last_year':
        start = new Date(today.getFullYear() - 1, 0, 1);
        end = new Date(today.getFullYear() - 1, 11, 31);
        break;

      case 'custom':
        this.periodfilter();
        return;
    }

    this.from = this.formatDate(start);
    this.to = this.formatDate(end);
    this.page = 1;
    this.getlist();
  }

  formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  getRequestPayload() {
    return {
      user_id: this.appserv.getactualuser().id,
      from: this.from,
      to: this.to,
      type_facture: this.selectedType,
      keyword: this.keyword,
      customer_id: this.activeCustomerId,
      edited_by_id: this.activeUserId,
      page: this.page,
      per_page: this.perPage,
    };
  }

  hasWithdrawDetails(invoice: any): boolean {
    const details = invoice?.details || invoice?.invoice?.details || [];

    return details.some((d: any) => Number(d.quantity_to_withdraw || 0) > 0);
  }

  getWithdrawTotal(invoice: any): number {
    const details = invoice?.details || invoice?.invoice?.details || [];

    return details.reduce((sum: number, d: any) => {
      return sum + Number(d.quantity_to_withdraw || 0);
    }, 0);
  }

  async markInvoiceWithdrawn(invoice: any) {
    const alert = await this.appserv.alertctrl.create({
      header: 'Articles retirés',
      subHeader: invoice.invoice.uuid,
      message:
        'Confirmez-vous que tous les articles à retirer de cette facture ont été remis au client ?',
      mode: 'ios',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel',
        },
        {
          text: 'Oui, confirmer',
          handler: () => {
            this.showprogress = true;

            this.invoiceserv
              .markWithdrawn({
                invoice_id: invoice.invoice.id,
              })
              .subscribe({
                next: (response: any) => {
                  this.showprogress = false;

                  if (response?.invoice) {
                    const index = this.listinvoices.findIndex(
                      (i: any) => i.invoice.id === invoice.invoice.id
                    );

                    if (index !== -1) {
                      this.listinvoices[index] = response.invoice;
                    }
                  } else {
                    this.page = 1;
                    this.getlist();
                  }

                  this.appserv.presentToast(
                    'Articles marqués comme retirés avec succès',
                    'success'
                  );
                },
                error: () => {
                  this.showprogress = false;
                  this.appserv.presentToast(
                    'Impossible de confirmer le retrait des articles',
                    'danger'
                  );
                },
              });
          },
        },
      ],
    });

    alert.present();
  }

  getlist(event?: any) {
    if (!this.appserv.isMyDeviceConnected()) {
      this.listinvoices = this.invoiceserv.getofflineInvoices();
      event?.target?.complete();
      return;
    }

    this.showprogress = true;

    this.invoiceserv
      .invoicesdonebypaginated(this.getRequestPayload())
      .subscribe({
        next: (response: any) => {
          this.showprogress = false;

          const data = response?.data || [];

          if (this.page === 1) {
            this.listinvoices = data;
          } else {
            this.listinvoices = [...this.listinvoices, ...data];
          }

          this.summary = response?.summary || this.summary;
          this.pagination = response?.pagination || this.pagination;

          this.invoiceserv.setofflinedata(this.listinvoices);

          event?.target?.complete();

          if (event && !this.pagination.has_more_pages) {
            event.target.disabled = true;
          }
        },
        error: () => {
          this.showprogress = false;
          event?.target?.complete();
          this.appserv.presentToast(
            'Une erreur est survenue lors de la récupération des factures',
            'warning'
          );
        },
      });
  }

  loadMore(event: any) {
    if (!this.pagination.has_more_pages) {
      event.target.complete();
      event.target.disabled = true;
      return;
    }

    this.page++;
    this.getlist(event);
  }

  filterbytype(type: string) {
    this.selectedType = type;
    this.page = 1;
    this.getlist();
  }

  deletefilter() {
    this.keyword = '';
    this.selectedType = 'all';
    this.activeUserId = null;
    this.activeCustomerId = null;
    this.applyPeriod('today');
  }

  filterbyuser(user: Users) {
    this.activeUserId = user.id;
    this.page = 1;
    this.getlist();
  }

  filterbycustomer(customer: Customers) {
    this.activeCustomerId = customer.id;
    this.page = 1;
    this.getlist();
  }

  anonymascustomer() {
    this.activeCustomerId = 'anonymous';
    this.page = 1;
    this.getlist();
  }

  async userpicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: UserpickerComponent,
      cssClass: 'modal-border-radius-20',
    });

    modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'selected') {
      this.filterbyuser(data);
    }
  }

  async customerpicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: CustomerpickersComponent,
      cssClass: 'modal-border-radius-20',
    });

    modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'selected') {
      this.filterbycustomer(data);
    }
  }

  async periodfilter() {
    const modal = await this.appserv.periodicfilter();

    modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'selected') {
      this.from = data.from;
      this.to = data.to;
      this.selectedPeriod = 'custom';
      this.page = 1;
      this.getlist();
    }
  }

  async menuinvoice(invoice: Invoice) {
    if (this.showcheckbox) {
      const exists = this.listselectedinvoices.indexOf(invoice);

      if (exists === -1) {
        this.listselectedinvoices.push(invoice);
      } else {
        this.listselectedinvoices = this.listselectedinvoices.filter(
          (r) => r !== invoice
        );
      }

      return;
    }

    let menubuttons: any[] = [
      {
        text: 'Annuler',
        role: 'cancel',
      },
      {
        text: 'Infos',
        handler: () => {
          this.detailinvoice(invoice);
        },
      },
    ];
    if (invoice.invoice.type_facture !== 'cancelled') {
      if (this.hasWithdrawDetails(invoice)) {
        menubuttons.push({
          text: `Marquer comme retiré (${this.getWithdrawTotal(invoice)})`,
          handler: () => {
            this.markInvoiceWithdrawn(invoice);
          },
        });
      }
      menubuttons = this.appserv.actionVerificationByPermission(
        menubuttons,
        this.appserv.permissionFilter('Facturation', 'delete'),
        {
          text: 'Annuler Facture',
          handler: () => {
            this.cancelinvoice(invoice);
          },
        }
      );

      menubuttons = this.appserv.actionVerificationByPermission(
        menubuttons,
        this.appserv.permissionFilter('Facturation', 'duplicate'),
        {
          text: 'Duplicata A4',
          handler: () => {
            this.printinvoice(invoice);
          },
        }
      );

      menubuttons = this.appserv.actionVerificationByPermission(
        menubuttons,
        this.appserv.permissionFilter('Facturation', 'duplicate'),
        {
          text: 'Duplicata POS',
          handler: () => {
            this.printDuplicataPOS(invoice);
          },
        }
      );
    }

    const menu = await this.appserv.actionsheetctrl.create({
      header: `${
        invoice.invoice.customer_name
          ? invoice.invoice.customer_name
          : invoice.invoice.uuid
      }`,
      cssClass: 'myactionsheet',
      translucent: true,
      mode: 'ios',
      buttons: menubuttons,
    });

    menu.present();
  }

  async cancelinvoice(invoice: Invoice) {
    const alert = await this.appserv.alertctrl.create({
      header: 'Suppression facture',
      subHeader: invoice.invoice.uuid,
      mode: 'ios',
      message: 'Voulez-vous vraiment supprimer cette facture ?',
      buttons: [
        { text: 'Non', role: 'cancel' },
        {
          text: 'Oui',
          handler: () => {
            this.showprogress = true;

            this.invoiceserv.cancel(invoice).subscribe({
              next: (response: any) => {
                this.showprogress = false;

                if (response === 1) {
                  this.page = 1;
                  this.getlist();
                  this.appserv.presentToast(
                    'Annulation facture terminée avec succès',
                    'success'
                  );
                } else {
                  this.appserv.presentToast(
                    'Opération échouée. Veuillez réessayer',
                    'warning'
                  );
                }
              },
              error: () => {
                this.showprogress = false;
                this.appserv.presentToast(
                  'Une erreur est survenue lors de l’annulation facture',
                  'danger'
                );
              },
            });
          },
        },
      ],
    });

    alert.present();
  }

  async printDuplicataPOS(invoice: Invoice) {
    const modal = await this.appserv.modalCtrl.create({
      component: InvoicePrintComponent,
      componentProps: {
        invoice,
        mode: 'duplicata',
      },
      cssClass: 'modal-border-radius-20',
    });

    modal.present();
  }

  async printinvoice(invoice: Invoice) {
    const modal = await this.appserv.modalCtrl.create({
      component: Duplicataa4Component,
      componentProps: {
        invoice,
        typeInvoice: 'model1',
      },
      cssClass: 'modal-border-radius-20',
    });

    modal.present();
  }

  async detailinvoice(invoice: Invoice) {
    const modal = await this.appserv.modalCtrl.create({
      component: DetailinvoiceComponent,
      componentProps: {
        invoicesent: invoice,
      },
      cssClass: 'modal-border-radius-20',
    });

    modal.present();
  }

  multipledelete() {}
}
