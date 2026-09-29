import { Component, OnInit } from '@angular/core';
import { AppservicesService } from '../services/appservices.service';
import { ReportsService } from '../services/reports.service';
import { Money } from '../interfaces/money';
import { PosPrintingOptions } from '../interfaces/posprintingoptions';
import { PickservicesComponent } from '../articles/pickservices/pickservices.component';
import { Articles } from '../interfaces/articles';
import { PrintstockbyarticlesComponent } from './printstockbyarticles/printstockbyarticles.component';
import { DepositForSpecificUserComponent } from '../deposits/deposit-for-specific-user/deposit-for-specific-user.component';
import { Deposits } from '../interfaces/deposit';
import { DynamicviewerComponent } from './dynamicviewer/dynamicviewer.component';
import { Users } from '../interfaces/users';
import { UserpickerComponent } from '../agents/userpicker/userpicker.component';
import { sellReport } from '../interfaces/sellreport';
import { CustomerpickersComponent } from '../articles/customerpickers/customerpickers.component';
import { Customers } from '../interfaces/customers';
import { cumulsellreport } from '../interfaces/cumulsellreportgroupedbydate';
import { StockService } from '../services/stock.service';
import { Mouvement } from '../interfaces/mouvement';
import { FundService } from '../services/funds.service';
import { Tubs } from '../interfaces/tubs';
import { Accounts } from '../interfaces/accounts';
import { PicktubsComponent } from '../tubs/picktubs/picktubs.component';
import { AccountpickerComponent } from '../accounts/accountpicker/accountpicker.component';
import { HttpEventType } from '@angular/common/http';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
})
export class ReportsPage implements OnInit {
  isDownloadingPdf = false;
  pdfProgress = 0;
  showreportsellgrouped = false;
  showreportsellgroupedbyprices = false;
  showreportcumulative = true;
  showstockdetails = false;
  showreportstockcumul = true;
  showreportstockgroupedbydates = false;
  posprintoptions: PosPrintingOptions = this.appserv.getDefaultPrinterConfig();
  sells: any[] = [];
  sellsgroupedbydates: any[] = [];
  cumuldateoperations: cumulsellreport = {};
  sellsgroupedbyprices: any;
  showsellReportwithDetails = false;
  sellsubtot: sellReport = {};
  cashBookEntries: any[] = [];
  stockmouvements: any[] = [];
  stockmouvementsdetails: any[] = [];
  stockgroupedbydates: any;
  totalEntriesStock = 0;
  totalWithdrawStock = 0;
  totalSoldStock = 0;
  totalsoldinventory: number = 0;
  totalTotalBefore: number = 0;
  showprogress = false;
  from: any = this.appserv.defaultdate();
  to: any = this.appserv.defaultdate();
  sell_from: any = this.appserv.defaultdate();
  sell_to: any = this.appserv.defaultdate();
  stock_from: any = this.appserv.defaultdate();
  stock_to: any = this.appserv.defaultdate();
  cash_book_from: any = this.appserv.defaultdate();
  cash_book_to: any = this.appserv.defaultdate();
  defaultMoney: Money = {};
  vatpercent = 0;
  criteriafilterwithvat = '';
  //sous totaux ventes
  stotventes = 0;
  stotcash = 0;
  stotcredits = 0;
  //cash book
  cashbooklist: any = [];
  showheader = false;

  //Credits
  credits: any[] = [];
  credits_from: any = this.appserv.defaultdate();
  credits_to: any = this.appserv.defaultdate();
  totalcredits = 0;
  totalcreditspayed = 0;
  totalcreditsSold = 0;
  totalcreditsSoldnet = 0;
  actualcustomers: Customers[] = [];
  creditstates: string = '';
  isCreditsModalOpen = true;

  //stock variables
  actualarticles: Articles[] = [];
  listdeposits: Deposits[] = [];
  isStockModalOpen = true;

  //sells variables
  actualarticlesSell: Articles[] = [];
  listdepositsSell: Deposits[] = [];
  listagentsSell: Users[] = [];
  isSellModalOpen = true;
  sellReportwithDetails = false;

  //fidelity variables
  totalfidelity = 0;
  totalEntriesPoints = 0;
  totalSellBypoints = 0;
  totalEntriesBonus = 0;
  totalSellByBonus = 0;
  totalEntriesCautions = 0;
  totalSellByCautions = 0;

  //payments
  paymentcustomers: Customers[] = [];
  payment_from: any = this.appserv.defaultdate();
  payment_to: any = this.appserv.defaultdate();
  payments: any[] = [];
  totalpayments = 0;
  subtotaldebts = 0;
  subtotalpayments = 0;
  subtotalsolds = 0;

  //report cashbooks
  listoperations: Mouvement[] = [];
  cashbooktrue_from: any = this.appserv.defaultdate();
  cashbooktrue_to: any = this.appserv.defaultdate();
  actualfundscashbooks: Tubs[] = [];
  listcashbookaccounts: Accounts[] = [];
  listagentsCasbooks: Users[] = [];
  cashbookfilter = 'default';

  showreportgroupedbydatecustomer = false;
  sellsgroupedbydatecustomer: any = null;
  sellDateCustomerPage = 1;
  sellDateCustomerPerPage = 5;
  reportDateCustomerRows: any[] = [];

  constructor(
    private fundserv: FundService,
    public appserv: AppservicesService,
    public reportserv: ReportsService,
    private stockserv: StockService
  ) {}

  ngOnInit() {
    this.sellsReport();
  }

  downloadPdfWithProgress(url: string, body: any, fileName: string) {
    this.isDownloadingPdf = true;
    this.pdfProgress = 0;

    this.appserv.http
      .post(this.appserv.apiUrl + url, body, {
        responseType: 'blob',
        observe: 'events',
        reportProgress: true,
      })
      .subscribe({
        next: (event: any) => {
          if (event.type === HttpEventType.DownloadProgress) {
            if (event.total) {
              this.pdfProgress = Math.round((100 * event.loaded) / event.total);
            } else {
              this.pdfProgress = 50;
            }
          }

          if (event.type === HttpEventType.Response) {
            const blob = event.body as Blob;
            const fileURL = window.URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = fileURL;
            a.download = fileName;
            a.click();

            window.URL.revokeObjectURL(fileURL);

            this.pdfProgress = 100;
            this.isDownloadingPdf = false;
          }
        },
        error: async (err) => {
          this.isDownloadingPdf = false;
          this.pdfProgress = 0;

          if (err.error instanceof Blob) {
            const text = await err.error.text();
            console.log('PDF ERROR:', text);
          } else {
            console.log(err);
          }
        },
      });
  }
  downloadSalesSummaryPdf() {
    const body = {
      user_id: this.appserv.actualUser.id,
      from: this.sell_from,
      to: this.sell_to,
    };

    this.downloadPdfWithProgress(
      '/sales/report/summary-pdf',
      body,
      'rapport_synthese_ventes.pdf'
    );
  }

  downloadSalesDetailedPdf() {
    const body = {
      user_id: this.appserv.actualUser.id,
      from: this.sell_from,
      to: this.sell_to,
    };

    this.downloadPdfWithProgress(
      '/sales/report/detailed-pdf',
      body,
      'rapport_detaille_ventes.pdf'
    );
  }

  sellsReportGroupedByDateCustomer(page: number = 1) {
    this.sellDateCustomerPage = page;

    const body = {
      user_id: this.appserv.actualUser.id,
      from: this.sell_from,
      to: this.sell_to,
      page: this.sellDateCustomerPage,
      per_page: this.sellDateCustomerPerPage,
    };

    this.showreportgroupedbydatecustomer = false;
    this.showreportcumulative = false;
    this.showreportsellgrouped = false;
    this.showreportsellgroupedbyprices = false;

    this.appserv.http
      .post(
        this.appserv.apiUrl +
          '/invoices/sells-report-grouped-date-customer-paginated',
        body
      )
      .subscribe({
        next: (res: any) => {
          this.sellsgroupedbydatecustomer = res;
          this.buildDateCustomerReportRows();
          this.showreportgroupedbydatecustomer = true;
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  changeSellDateCustomerPage(page: number) {
    if (!this.sellsgroupedbydatecustomer) return;
    if (page < 1) return;
    if (page > (this.sellsgroupedbydatecustomer.last_page || 1)) return;

    this.sellsReportGroupedByDateCustomer(page);
  }
  /**
   * Cashbooks true methods
   */
  async cashbooksagentsfilter() {
    const modal = await this.appserv.modalCtrl.create({
      component: UserpickerComponent,
      componentProps: { criteria: 'multiple' },
      cssClass: 'modal-border-radius-20',
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'selected') {
      this.listagentsCasbooks = data;
    }
  }

  resetcashbooksagentslist() {
    this.listagentsCasbooks = [];
  }
  resetlistcashbookaccounts() {
    this.listcashbookaccounts = [];
  }

  async casbooktruedatefilter() {
    const period = await this.periodic();
    this.cashbooktrue_from = period.from;
    this.cashbooktrue_to = period.to;
  }

  async reportcashbooksaccounts() {
    this.cashbookfilter = 'accounts';
    let accountsids = [];
    this.listcashbookaccounts.forEach((el) => {
      accountsids.push(el.id);
    });

    this.showprogress = true;
    this.fundserv
      .getdailyoperations({
        user_id: this.appserv.actualUser.id,
        from: this.cashbooktrue_from,
        to: this.cashbooktrue_to,
        accounts: accountsids,
      })
      .subscribe(
        (response) => {
          this.showprogress = false;
          console.log('request histories by funds', response);
          if (response.status === 200 && response.message === 'success') {
            this.listoperations = response.data;
          }
          // this.listagents=data;
        },
        (error) => {
          this.showprogress = false;
          console.log(error);
          this.appserv.presentToast(
            'Erreur survenue lors des opérations du livre des caisses.',
            'danger'
          );
        }
      );
  }

  resetTubslist() {
    this.actualfundscashbooks = [];
  }

  async cashbookbytubs() {
    this.cashbookfilter = 'funds';
    let fundsids = [];
    this.actualfundscashbooks.forEach((el) => {
      fundsids.push(el.id);
    });

    this.showprogress = true;
    this.fundserv
      .getdailyoperations({
        user_id: this.appserv.actualUser.id,
        from: this.cashbooktrue_from,
        to: this.cashbooktrue_to,
        funds: fundsids,
      })
      .subscribe(
        (response) => {
          this.showprogress = false;
          console.log('request histories by funds', response);
          if (response.status === 200 && response.message === 'success') {
            this.listoperations = response.data;
          }
          // this.listagents=data;
        },
        (error) => {
          this.showprogress = false;
          console.log(error);
          this.appserv.presentToast(
            'Erreur survenue lors des opérations du livre des caisses.',
            'danger'
          );
        }
      );
  }

  async cashbookspickaccounts() {
    const modal = await this.appserv.modalCtrl.create({
      component: AccountpickerComponent,
      componentProps: { multiple: true },
      cssClass: 'modal-border-radius-20',
    });

    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'selected') {
      this.listcashbookaccounts = data;
    }
  }

  async cashbooksReportbyAgents() {
    this.cashbookfilter = 'agents';
    let agentids = [];
    this.listagentsCasbooks.forEach((el) => {
      agentids.push(el.id);
    });

    this.showprogress = true;
    this.fundserv
      .getdailyoperations({
        user_id: this.appserv.actualUser.id,
        from: this.cashbooktrue_from,
        to: this.cashbooktrue_to,
        agents: agentids,
      })
      .subscribe(
        (response) => {
          this.showprogress = false;
          console.log('request histories', response);
          if (response.status === 200 && response.message === 'success') {
            this.listoperations = response.data;
          }
        },
        (error) => {
          this.showprogress = false;
          console.log(error);
          this.appserv.presentToast(
            'Erreur survenue lors de la recupération des opérations du livre de caisse.',
            'danger'
          );
        }
      );
  }

  async gotocashbooksfundspicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: PicktubsComponent,
      cssClass: 'modal-border-radius-20',
      componentProps: { multiple: true },
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'selected') {
      this.actualfundscashbooks = data;
    }
  }

  getdailyoperations() {
    this.cashbookfilter = 'default';
    this.showprogress = true;
    this.fundserv
      .getdailyoperations({
        user_id: this.appserv.actualUser.id,
        from: this.cashbooktrue_from,
        to: this.cashbooktrue_to,
      })
      .subscribe(
        (response) => {
          this.showprogress = false;
          console.log('request histories', response);
          if (response.status === 200 && response.message === 'success') {
            this.listoperations = response.data;
          }
        },
        (error) => {
          this.showprogress = false;
          console.log(error);
          this.appserv.presentToast(
            'Erreur survenue lors de la recupération des opérations du livre de caisse.',
            'danger'
          );
        }
      );
  }

 handletabchanged($event:any) {
  switch ($event.index) {
    case 0:
      // Onglet Ventes
      this.isSellModalOpen = true;
      break;

    case 1:
      break;

    case 2:
      break;

    case 3:
      break;

    case 4:
      break;

    case 5:
      this.getdailyoperations();
      break;

    default:
      break;
  }

  console.log('event', $event);
}

  testingbutton() {
    console.log('suis clik...');
  }

  /**
   * STOCK METHODS
   */

  BeforeClosingStockModal($event) {
    this.isStockModalOpen = false;
  }

  afterStockFiltermodalpresented($event) {}

  setStockFilterModalOpened(isOpen: boolean) {
    this.isStockModalOpen = isOpen;
  }
  /**
   * END STOCK METHODS
   */

  /**
   * SELL METHODS
   */

  setSellFilterModalOpened(isOpen: boolean) {
    this.isSellModalOpen = isOpen;
  }

  BeforeClosingSellModal($event) {
    this.isSellModalOpen = false;
  }

  afterSellFiltermodalpresented($event) {}
  /**
   * END SELL METHODS
   */

  /**
   * CREDITS METHODS
   *
   */
  setCreditsFilterModalOpened(isOpen: boolean) {
    this.isCreditsModalOpen = isOpen;
  }

  BeforeClosingCreditsModal($event) {
    this.isCreditsModalOpen = false;
  }

  afterCreditsFiltermodalpresented($event) {}
  /**
   * END CREDITS METHODS
   */
  async reportcreditsbystates() {
    if (this.creditstates.length > 0) {
      const load = await this.appserv.loadctrl.create({
        message: 'Chargement du rapport en cours...',
        spinner: 'circular',
        mode: 'ios',
      });
      load.present();

      this.reportserv
        .creditsByCutomers({
          enterprise_id: this.appserv.actualEse.id,
          user_id: this.appserv.actualUser.id,
          criteria: this.creditstates,
          from: this.credits_from,
          to: this.credits_to,
        })
        .subscribe(
          (data) => {
            load.dismiss();
            this.gotoprintstockbyarticlesview(data, 'creditsFilteredByState');
            if (this.isCreditsModalOpen) {
              this.setCreditsFilterModalOpened(false);
            }
          },
          (error) => {
            load.dismiss();
            this.appserv.presentToast(
              'Impossible de charger le rapport filtré',
              'warning'
            );
          }
        );
    } else {
      this.appserv.presentToast(
        'Veuillez selectionner au moins un état à filtrer svp!',
        'warning'
      );
    }
  }

  async reportcreditsbycustomers() {
    if (this.actualcustomers.length > 0) {
      const load = await this.appserv.loadctrl.create({
        message: 'Chargement du rapport en cours...',
        spinner: 'circular',
        mode: 'ios',
      });
      load.present();
      let customers = [];

      this.actualcustomers.forEach((customer) => {
        customers.push(customer.id);
      });

      this.reportserv
        .creditsByCutomers({
          enterprise_id: this.appserv.actualEse.id,
          user_id: this.appserv.actualUser.id,
          customers: customers,
          from: this.credits_from,
          to: this.credits_to,
        })
        .subscribe(
          (data) => {
            // console.log('report credits by customers',data);
            load.dismiss();
            // if (this.isCreditsModalOpen) {
            //   this.setCreditsFilterModalOpened(false);
            // }
            this.gotoprintstockbyarticlesview(data, 'specificCustomers');
          },
          (error) => {
            load.dismiss();
            this.appserv.presentToast(
              'Impossible de charger le rapport filtré',
              'warning'
            );
          }
        );
    } else {
      this.appserv.presentToast(
        'Veuillez selectionner au moins un client svp!',
        'warning'
      );
    }
  }

  async paymentsreport() {
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement du rapport en cours...',
      spinner: 'circular',
      mode: 'ios',
    });
    load.present();
    let customers = [];

    this.reportserv
      .reportpaymentsbydates({
        enterprise_id: this.appserv.actualEse.id,
        user_id: this.appserv.actualUser.id,
        from: this.payment_from,
        to: this.payment_to,
      })
      .subscribe(
        (response) => {
          load.dismiss();
          console.log(response);
          this.payments = response.data;
          this.subtotaldebts = response.subtotaldebts;
          this.subtotalpayments = response.subtotalpayments;
          this.subtotalsolds = response.subtotalsolds;
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Impossible de charger le rapport filtré',
            'warning'
          );
        }
      );
  }

  async reportpaymentbycustomers() {
    if (this.paymentcustomers.length > 0) {
      const load = await this.appserv.loadctrl.create({
        message: 'Chargement du rapport en cours...',
        spinner: 'circular',
        mode: 'ios',
      });
      load.present();
      let customers = [];

      this.paymentcustomers.forEach((customer) => {
        customers.push(customer.id);
      });

      this.reportserv
        .paymentsByCutomers({
          enterprise_id: this.appserv.actualEse.id,
          user_id: this.appserv.actualUser.id,
          customers: customers,
          from: this.payment_from,
          to: this.payment_to,
        })
        .subscribe(
          (response) => {
            load.dismiss();
            console.log(response);
            this.payments = response.data;
            this.subtotaldebts = response.subtotaldebts;
            this.subtotalpayments = response.subtotalpayments;
            this.subtotalsolds = response.subtotalsolds;
          },
          (error) => {
            load.dismiss();
            this.appserv.presentToast(
              'Impossible de charger le rapport filtré',
              'warning'
            );
          }
        );
    } else {
      this.appserv.presentToast(
        'Veuillez selectionner au moins un client svp!',
        'warning'
      );
    }
  }

  async creditscustomersfilter() {
    const modal = await this.appserv.modalCtrl.create({
      component: CustomerpickersComponent,
      componentProps: { multiple: true },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role == 'selected') {
      if (data.length > 0) {
        this.actualcustomers = data;
      }
    }
  }

  async paymentcustomersfilter() {
    const modal = await this.appserv.modalCtrl.create({
      component: CustomerpickersComponent,
      componentProps: { multiple: true },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role == 'selected') {
      if (data.length > 0) {
        this.paymentcustomers = data;
      }
    }
  }

  resetcreditscustomerslist() {
    this.actualcustomers = [];
  }

  resetpaymentscustomerslist() {
    this.paymentcustomers = [];
  }

  async reportdepositsandarticles() {
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement du rapport en cours...',
      spinner: 'circular',
      mode: 'ios',
    });
    load.present();
    let deposits = [];
    let articles = [];
    this.listdeposits.forEach((deposit) => {
      deposits.push(deposit.id);
    });

    this.actualarticles.forEach((article) => {
      articles.push(article.service.id);
    });

    this.reportserv
      .stockReportByDeposits({
        user_id: this.appserv.actualUser.id,
        deposits: deposits,
        services: articles,
        from: this.stock_from,
        to: this.stock_to,
      })
      .subscribe(
        (data) => {
          load.dismiss();
          console.log('grouped by deposits', data);
          this.gotoprintstockbyarticlesview(data, 'deposits');
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Impossible de charger le rapport filtre par dépôts',
            'warning'
          );
        }
      );

    if (this.isStockModalOpen) {
      this.setStockFilterModalOpened(false);
    }
  }

  async periodic() {
    let dateFrom = '';
    let dateTo = '';
    const modal = await this.appserv.periodicfilter();
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    if (role == 'selected') {
      dateFrom = data.from;
      dateTo = data.to;
    }
    return { from: dateFrom, to: dateTo };
  }

  async gotosellarticlepicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: PickservicesComponent,
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role == 'added') {
      if (data.length > 0) {
        this.actualarticlesSell = data;
      }
    }
  }

  resetsellarticleslist() {
    this.actualarticlesSell = [];
  }

  async stockdatefilter() {
    const period = await this.periodic();
    this.stock_from = period.from;
    this.stock_to = period.to;
  }

  async cashboodatefilter() {
    const period = await this.periodic();
    this.cash_book_from = period.from;
    this.cash_book_to = period.to;
    this.cashbookreport();
  }

  async selldatefilter() {
    const period = await this.periodic();
    this.sell_from = period.from;
    this.sell_to = period.to;
    // this.sellsReport();
  }

  export(criteria: string) {
    if (criteria === 'stock') {
      let data = [
        [
          'N°',
          'Désignation',
          'Catégorie',
          'Unité de mésure',
          'Tot.Entrées',
          'Tot.Sorties',
          'Solde',
        ],
      ];
      let index = 0;
      this.stockmouvements.forEach((el) => {
        index = index + 1;
        const obj = [
          index,
          el.service.name,
          el.service.category_name,
          el.service.uom_symbol,
          el.totalEntries ? el.totalEntries : 0,
          el.totalWithdraw ? el.totalWithdraw : 0,
          el.sold ? el.sold : 0,
        ];
        data.push(obj);
      });
      this.appserv.exportInToExcel(data, 'csv', 'rapportstock');
    }

    if (criteria === 'sell') {
      let data = [
        ['N°', 'Vendeur', 'Total vendu', 'Total Cash', 'Total Crédit', 'Solde'],
      ];
      let index = 0;
      this.sells.forEach((el) => {
        index = index + 1;
        const obj = [
          index,
          el.user.user_name,
          (el.cash ? el.cash : 0) + (el.credits ? el.credits : 0),
          el.cash ? el.cash : 0,
          el.credits ? el.credits : 0,
          el.cash ? el.cash : 0 ? (el.credits ? el.credits : 0) : 0,
        ];
        data.push(obj);
      });
      const objStot = ['Sous totaux ventes', `${this.stotventes}`];
      const objStot1 = ['Sous totaux Cash', `${this.stotcash}`];
      const objStot2 = ['Sous totaux Crédit', `${this.stotcredits}`];
      const objStot3 = ['Sous totaux Soldes', `${this.stotcash}`];
      data.push(objStot, objStot1, objStot2, objStot3, ['DETAILS PAR VENDEUR']);
      this.sells.forEach((el) => {
        data.push([el.user.user_name]);
        const objlist = ['N°', 'Produit', 'Quantité', 'Total'];
        data.push(objlist);
        let compter = 0;
        el.details.forEach((detail) => {
          compter = compter + 1;
          const obj = [
            compter,
            detail.name,
            detail.quantity ? detail.quantity : 0,
            detail.total ? detail.total : 0,
          ];
          data.push(obj);
        });
      });
      this.appserv.exportInToExcel(data, 'csv', 'rapportventes');
    }

    if (criteria === 'cashbook') {
      let data = [['ENTREES']];
      data.push(['N°', 'Date', 'Libellé', 'Imputation', 'Montant']);
      let index = 0;
      this.cashbooklist.entries.forEach((el) => {
        index = index + 1;
        const obj = [index, el.created_at, el.motif, el.name, el.amount];
        data.push(obj);
      });
      const objStotE0 = [
        'Sous Total entrées',
        `${this.cashbooklist?.sum_entries}`,
      ];
      data.push(objStotE0, []);
      data.push(['SORTIES']);
      data.push(['N°', 'Date', 'Libellé', 'Imputation', 'Montant']);
      let index2 = 0;
      this.cashbooklist.withdraw.forEach((el) => {
        index2 = index2 + 1;
        const obj = [index2, el.created_at, el.motif, el.name, el.amount];
        data.push(obj);
      });

      const objStot0 = [
        'Sous Total sorties',
        `${this.cashbooklist.sum_withdraw}`,
      ];
      const objStot = ['Total entrées', `${this.cashbooklist.sum_entries}`];
      const objStot1 = ['Total sorties', `${this.cashbooklist.total}`];
      const objStot2 = ['Total général', `${this.cashbooklist.total}`];
      const objStot3 = [
        'Solde',
        `${this.cashbooklist.sum_entries - this.cashbooklist.sum_withdraw}`,
      ];
      data.push(objStot0, [], objStot, objStot1, objStot2, objStot3);
      this.appserv.exportInToExcel(data, 'csv', 'rapportlivrecaisse');
    }
  }

  gettingstockreport() {
    this.showprogress = true;
    this.showstockdetails = false;
    this.stockmouvementsdetails = [];
    this.showreportstockgroupedbydates = false;
    this.showreportstockcumul = true;
    this.reportserv
      .stockReport({
        user_id: this.appserv.actualUser.id,
        from: this.stock_from,
        to: this.stock_to,
      })
      .subscribe(
        (data: any) => {
          console.log('stock report by date op', data);
          this.showprogress = false;
          this.stockmouvements = data.data;
          this.stock_from = data.from;
          this.stock_to = data.to;
          this.stockTotCalculation();
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport de stock.',
            'danger'
          );
        }
      );

    if (this.isStockModalOpen) {
      this.setStockFilterModalOpened(false);
    }
  }

  async gettingstockreportwithdetails() {
    this.showstockdetails = true;
    this.showreportstockcumul = true;
    this.showreportstockgroupedbydates = false;
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement du rapport en cours...',
      mode: 'ios',
      showBackdrop: true,
      spinner: 'circular',
    });
    load.present();
    this.stockserv
      .stockhistoryforuserbasedondateoperation({
        user_id: this.appserv.actualUser.id,
        from: this.stock_from,
        to: this.stock_to,
      })
      .subscribe(
        (response) => {
          load.dismiss();
          this.stockmouvementsdetails = response.data;
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport de stock.',
            'danger'
          );
        }
      );
  }

  async stockreportgroupedbydates() {
    this.showstockdetails = false;
    this.showreportstockcumul = false;
    this.showreportstockgroupedbydates = true;
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement du rapport en cours...',
      mode: 'ios',
      showBackdrop: true,
      spinner: 'circular',
    });
    load.present();
    this.stockserv
      .reportstockgroupedbydates({
        user_id: this.appserv.actualUser.id,
        from: this.stock_from,
        to: this.stock_to,
      })
      .subscribe(
        (response) => {
          load.dismiss();
          this.stockgroupedbydates = response;
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport de stock.',
            'danger'
          );
        }
      );
  }

  stockTotCalculation() {
    this.totalEntriesStock = 0;
    this.totalWithdrawStock = 0;
    this.totalSoldStock = 0;
    this.totalsoldinventory = 0;
    this.totalTotalBefore = 0;
    if (this.stockmouvements.length > 0) {
      this.stockmouvements.forEach((stock) => {
        this.totalEntriesStock = this.totalEntriesStock + stock.totalEntries;
        this.totalWithdrawStock = this.totalWithdrawStock + stock.totalWithdraw;
        this.totalSoldStock = this.totalSoldStock + stock.sold;
        this.totalsoldinventory =
          this.totalsoldinventory + parseFloat(stock.soldinventory);
        this.totalTotalBefore =
          this.totalTotalBefore + parseFloat(stock.totalBefore);
      });
    }
  }

  async groupreportbyprices() {
    this.showreportcumulative = false;
    this.showreportsellgrouped = false;
    this.showreportsellgroupedbyprices = true;
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement du rapport en cours...',
      mode: 'ios',
      showBackdrop: true,
      spinner: 'circular',
    });
    load.present();
    this.reportserv
      .groupreportbyprices({
        user_id: this.appserv.actualUser.id,
        from: this.sell_from,
        to: this.sell_to,
      })
      .subscribe(
        (data) => {
          load.dismiss();
          this.sellsgroupedbyprices = data;
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport des ventes.',
            'danger'
          );
        }
      );
  }

  sellsReport() {
    this.showreportsellgrouped = false;
    this.showreportsellgroupedbyprices = false;
    this.showreportcumulative = true;

    if (!this.sellReportwithDetails) {
      this.gotosellsReportWithoutDetails();
    } else {
      this.showprogress = true;
      this.reportserv
        .reportfilteredbydatesoperations({
          user_id: this.appserv.actualUser.id,
          from: this.sell_from,
          to: this.sell_to,
        })
        .subscribe(
          (data: any) => {
            this.showprogress = false;
            this.sells = data.data;
            this.sell_from = data.from;
            this.sell_to = data.to;
            this.defaultMoney = data.money;
            this.sellsubtot.subtot_cash = data.subtot_cash;
            this.sellsubtot.subtot_credits = data.subtot_credits;
            this.sellsubtot.subtot_ht = data.subtot_ht;
            this.sellsubtot.subtot_ttc = data.subtot_ttc;
            this.sellsubtot.subtot_sold = data.subtot_sold;
            this.sellsubtot.subtot_ttc = data.subtot_ttc;
            this.sellsubtot.subtot_tva = data.subtot_tva;
          },
          (error) => {
            this.showprogress = false;
            this.appserv.presentToast(
              'Erreur survenue lors de la récuperation du rapport des ventes.',
              'danger'
            );
          }
        );

      // if (this.isSellModalOpen) {
      //   this.setSellFilterModalOpened(false);
      // }
    }
  }

  sellsReportwithvat() {
    if (!this.sellReportwithDetails) {
      this.gotosellsReportWithoutDetailswithvat();
    } else {
      this.sellsubtot.subtot_cash = 0;
      this.sellsubtot.subtot_credits = 0;
      this.sellsubtot.subtot_ht = 0;
      this.sellsubtot.subtot_ttc = 0;
      this.sellsubtot.subtot_sold = 0;
      this.sellsubtot.subtot_ttc = 0;
      this.sellsubtot.subtot_tva = 0;
      this.showprogress = true;
      this.reportserv
        .sellsReport({
          user_id: this.appserv.actualUser.id,
          from: this.sell_from,
          to: this.sell_to,
        })
        .subscribe(
          (data: any) => {
            data.data.forEach((agent:any) => {
              agent.sold = agent.sold - (agent.sold * this.vatpercent) / 100;
              agent.cash = agent.cash - (agent.cash * this.vatpercent) / 100;
              agent.credits =
                agent.credits - (agent.credits * this.vatpercent) / 100;
              agent.totalVatAmount =
                agent.totalVatAmount -
                (agent.totalVatAmount * this.vatpercent) / 100;
              agent.total_ht =
                agent.total_ht - (agent.total_ht * this.vatpercent) / 100;
              agent.total_ttc =
                agent.total_ttc - (agent.total_ttc * this.vatpercent) / 100;

              //subtotals calculation
              this.sellsubtot.subtot_cash =
                this.sellsubtot.subtot_cash + agent.cash;
              this.sellsubtot.subtot_credits =
                this.sellsubtot.subtot_credits + agent.credits;
              this.sellsubtot.subtot_ht =
                this.sellsubtot.subtot_ht + agent.total_ht;
              this.sellsubtot.subtot_ttc =
                this.sellsubtot.subtot_ttc + agent.total_ttc;
              this.sellsubtot.subtot_sold =
                this.sellsubtot.subtot_sold + agent.sold;
              this.sellsubtot.subtot_tva =
                this.sellsubtot.subtot_tva + agent.totalVatAmount;

              //details calculation
              agent.details.forEach((detail:any) => {
                detail.total_sell =
                  detail.total_sell -
                  (detail.total_sell * this.vatpercent) / 100;
                detail.total_quantity =
                  detail.total_quantity -
                  (detail.total_quantity * this.vatpercent) / 100;
              });
            });
            this.showprogress = false;
            this.sells = data.data;
            this.sell_from = data.from;
            this.sell_to = data.to;
            this.defaultMoney = data.money;
          },
          (error) => {
            this.showprogress = false;
            this.appserv.presentToast(
              'Erreur survenue lors de la récuperation du rapport des ventes.',
              'danger'
            );
          }
        );

      // if (this.isSellModalOpen) {
      //   this.setSellFilterModalOpened(false);
      // }
    }
  }

  async gotosellsReportWithoutDetailswithvat() {
    this.showprogress = true;
    this.sellsubtot.subtot_cash = 0;
    this.sellsubtot.subtot_credits = 0;
    this.sellsubtot.subtot_ht = 0;
    this.sellsubtot.subtot_ttc = 0;
    this.sellsubtot.subtot_sold = 0;
    this.sellsubtot.subtot_ttc = 0;
    this.sellsubtot.subtot_tva = 0;
    this.reportserv
      .sellsReportWithoutDetails({
        user_id: this.appserv.actualUser.id,
        from: this.sell_from,
        to: this.sell_to,
      })
      .subscribe(
        (data: any) => {
          data.data.forEach((agent: any) => {
            agent.cash = agent.cash - (agent.cash * this.vatpercent) / 100;
            agent.credits =
              agent.credits - (agent.credits * this.vatpercent) / 100;
            agent.totalVatAmount =
              agent.totalVatAmount -
              (agent.totalVatAmount * this.vatpercent) / 100;
            agent.total_ht =
              agent.total_ht - (agent.total_ht * this.vatpercent) / 100;
            agent.total_ttc =
              agent.total_ttc - (agent.total_ttc * this.vatpercent) / 100;
            agent.sold = agent.sold - (agent.sold * this.vatpercent) / 100;

            //subtotals calculation
            this.sellsubtot.subtot_cash =
              this.sellsubtot.subtot_cash + agent.cash;
            this.sellsubtot.subtot_credits =
              this.sellsubtot.subtot_credits + agent.credits;
            this.sellsubtot.subtot_ht =
              this.sellsubtot.subtot_ht + agent.total_ht;
            this.sellsubtot.subtot_tva =
              this.sellsubtot.subtot_tva + agent.totalVatAmount;
            this.sellsubtot.subtot_ttc =
              this.sellsubtot.subtot_ttc + agent.total_ttc;
            this.sellsubtot.subtot_sold =
              this.sellsubtot.subtot_sold + agent.sold;
          });

          this.showprogress = false;
          this.sells = data.data;
          this.sell_from = data.from;
          this.sell_to = data.to;
          this.defaultMoney = data.money;
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport des ventes.',
            'danger'
          );
        }
      );

    // if (this.isSellModalOpen) {
    //   this.setSellFilterModalOpened(false);
    // }
  }

  tvafilter(criteria: string) {
    this.sellReportwithDetails = true;
    switch (criteria) {
      case 'yes':
        this.criteriafilterwithvat = 'vat';

        this.filteredbytva('vat');

        break;
      case 'not':
        this.criteriafilterwithvat = 'not vat';
        this.filteredbytva('not vat');
        break;
      case 'all':
        this.criteriafilterwithvat = '';
        this.sellsReportwithvat();
        break;

      default:
        break;
    }
  }

  async filteredbytva(criteria: string) {
    this.sellsubtot.subtot_cash = 0;
    this.sellsubtot.subtot_credits = 0;
    this.sellsubtot.subtot_ht = 0;
    this.sellsubtot.subtot_ttc = 0;
    this.sellsubtot.subtot_sold = 0;
    this.sellsubtot.subtot_ttc = 0;
    this.sellsubtot.subtot_tva = 0;
    this.reportserv
      .sellsReportfilteredbytva({
        filter: criteria,
        user_id: this.appserv.actualUser.id,
        from: this.sell_from,
        to: this.sell_to,
      })
      .subscribe(
        (data: any) => {
          data.data.forEach((agent: any) => {
            agent.sold = agent.sold - (agent.sold * this.vatpercent) / 100;
            agent.cash = agent.cash - (agent.cash * this.vatpercent) / 100;
            agent.credits =
              agent.credits - (agent.credits * this.vatpercent) / 100;
            agent.totalVatAmount =
              agent.totalVatAmount -
              (agent.totalVatAmount * this.vatpercent) / 100;
            agent.total_ht =
              agent.total_ht - (agent.total_ht * this.vatpercent) / 100;
            agent.total_ttc =
              agent.total_ttc - (agent.total_ttc * this.vatpercent) / 100;

            //subtotals calculation
            this.sellsubtot.subtot_cash =
              this.sellsubtot.subtot_cash + agent.cash;
            this.sellsubtot.subtot_credits =
              this.sellsubtot.subtot_credits + agent.credits;
            this.sellsubtot.subtot_ht =
              this.sellsubtot.subtot_ht + agent.total_ht;
            this.sellsubtot.subtot_ttc =
              this.sellsubtot.subtot_ttc + agent.total_ttc;
            this.sellsubtot.subtot_sold =
              this.sellsubtot.subtot_sold + agent.sold;
            this.sellsubtot.subtot_tva =
              this.sellsubtot.subtot_tva + agent.totalVatAmount;

            //details calculation
            agent.details.forEach((detail: any) => {
              detail.total_sell =
                detail.total_sell - (detail.total_sell * this.vatpercent) / 100;
              detail.total_quantity =
                detail.total_quantity -
                (detail.total_quantity * this.vatpercent) / 100;
            });
          });
          this.showprogress = false;
          this.sells = data.data;
          this.sell_from = data.from;
          this.sell_to = data.to;
          this.defaultMoney = data.money;
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors du filtre par TVA.',
            'danger'
          );
        }
      );
  }

  async sellreportgroupedbydates() {
    this.showreportcumulative = false;
    this.showreportsellgroupedbyprices = false;
    this.showreportsellgrouped = true;
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement du rapport en cours...',
      mode: 'ios',
      showBackdrop: true,
      spinner: 'circular',
    });
    load.present();
    this.reportserv
      .sellsreportgroupedbydates({
        user_id: this.appserv.actualUser.id,
        from: this.sell_from,
        to: this.sell_to,
      })
      .subscribe(
        (data) => {
          this.sellsgroupedbydates = data.details;
          this.cumuldateoperations = data.cumul;
          load.dismiss();
        },
        (error) => {
          this.appserv.presentToast(
            'Erreur survenue lors du groupage du rapport par date.',
            'danger'
          );
          load.dismiss();
        }
      );
  }

  async gotosellsReportWithoutDetails() {
    this.showprogress = true;
    this.reportserv
      .sellsReportWithoutDetails({
        user_id: this.appserv.actualUser.id,
        from: this.sell_from,
        to: this.sell_to,
      })
      .subscribe(
        (data: any) => {
          // console.log('report by dates from api',data);
          this.showprogress = false;
          this.sells = data.data;
          this.sell_from = data.from;
          this.sell_to = data.to;
          this.defaultMoney = data.money;
          this.sellsubtot.subtot_cash = data.subtot_cash;
          this.sellsubtot.subtot_credits = data.subtot_credits;
          this.sellsubtot.subtot_ht = data.subtot_ht;
          this.sellsubtot.subtot_ttc = data.subtot_ttc;
          this.sellsubtot.subtot_sold = data.subtot_sold;
          this.sellsubtot.subtot_ttc = data.subtot_ttc;
          this.sellsubtot.subtot_tva = data.subtot_tva;

          this.totalEntriesPoints = data.fidelityreport.totalEntriesPoints;
          this.totalSellBypoints = data.fidelityreport.totalSellBypoints;
          this.totalEntriesBonus = data.fidelityreport.totalEntriesBonus;
          this.totalSellByBonus = data.fidelityreport.totalSellByBonus;
          this.totalEntriesCautions = data.fidelityreport.totalEntriesCautions;
          this.totalSellByCautions = data.fidelityreport.totalSellByCautions;
          this.totalfidelity =
            this.totalEntriesCautions +
            this.totalSellByCautions +
            this.totalEntriesBonus +
            this.totalSellByBonus +
            this.totalEntriesPoints +
            this.totalSellBypoints;
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport des ventes.',
            'danger'
          );
        }
      );

    // if (this.isSellModalOpen) {
    //   this.setSellFilterModalOpened(false);
    // }
  }

  async stockbyarticle() {}

  async gotostockarticlepicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: PickservicesComponent,
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role == 'added') {
      if (data.length > 0) {
        this.actualarticles = data;
      }
    }
  }

  async reportstockbyarticles() {
    let object: any[] = [];
    this.actualarticles.forEach((element: any) => {
      object.push(element.service.id);
    });
    this.showprogress = true;
    this.reportserv
      .stockReportByArticles({
        user_id: this.appserv.actualUser.id,
        from: this.stock_from,
        to: this.stock_to,
        services: object,
      })
      .subscribe(
        (data: any) => {
          this.showprogress = false;
          console.log('gotton by articles', data);
          this.gotoprintstockbyarticlesview(data, 'stockbyarticles');
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors du filtre des articles.',
            'danger'
          );
        }
      );

    if (this.isStockModalOpen) {
      this.setStockFilterModalOpened(false);
    }
  }

  async gotoprintstockbyarticlesview(data: any, criteria: string) {
    const modal = await this.appserv.modalCtrl.create({
      component: PrintstockbyarticlesComponent,
      componentProps: { datasent: data, criteria: criteria },
      cssClass: 'modal-border-radius-20',
    });
    modal.present();
  }

  async pickdeposits() {
    const modal = await this.appserv.modalCtrl.create({
      component: DepositForSpecificUserComponent,
      componentProps: { criteria: 'multiple' },
      cssClass: 'modal-border-radius-20',
    });
    modal.present();
    const { role, data } = await modal.onWillDismiss();
    if (role === 'selected') {
      this.listdeposits = data;
    }
  }

  async sellpickdeposits() {
    const modal = await this.appserv.modalCtrl.create({
      component: DepositForSpecificUserComponent,
      componentProps: { criteria: 'multiple' },
      cssClass: 'modal-border-radius-20',
    });
    modal.present();
    const { role, data } = await modal.onWillDismiss();
    if (role === 'selected') {
      this.listdepositsSell = data;
    }
  }

  async reportdepositsandarticlesSell() {
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement rapport en cours...',
      spinner: 'circular',
      mode: 'ios',
      translucent: true,
    });
    load.present();
    const services:any[] = [];
    const deposits:any[] = [];
    this.actualarticlesSell.forEach((article) => {
      services.push(article.service.id);
    });

    this.listdepositsSell.forEach((deposit) => {
      deposits.push(deposit.id);
    });
    const datatosend = {
      from: this.sell_from,
      to: this.sell_to,
      user_id: this.appserv.actualUser.id,
      services: services,
      deposits: deposits,
    };
    this.reportserv.sellsReportDepositArticles(datatosend).subscribe(
      (data) => {
        load.dismiss();
        this.gotoprintstockbyarticlesview(data, 'sellreportdepositsarticles');
      },
      (error) => {
        load.dismiss();
        this.appserv.presentToast(
          'Erreur de récupération de données sur le serveur.',
          'warning'
        );
      }
    );

    // if (this.isSellModalOpen) {
    //   this.setSellFilterModalOpened(false);
    // }
  }

  async SellReportByArticles() {
    const load = await this.appserv.loadctrl.create({
      message: 'Chargement rapport en cours...',
      spinner: 'circular',
      mode: 'ios',
      translucent: true,
    });
    load.present();
    const object: any[] = [];
    this.actualarticlesSell.forEach((article) => {
      object.push(article.service.id);
    });

    this.reportserv
      .sellsReportByArticles({
        from: this.sell_from,
        to: this.sell_to,
        user_id: this.appserv.actualUser.id,
        services: object,
      })
      .subscribe(
        (data) => {
          load.dismiss();
          this.gotoprintstockbyarticlesview(data, 'sellreportbyarticles');
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Erreur de récupération de données sur le serveur.',
            'warning'
          );
        }
      );

    // if (this.isSellModalOpen) {
    //   this.setSellFilterModalOpened(false);
    // }
  }

  async sellagentsfilter() {
    const modal = await this.appserv.modalCtrl.create({
      component: UserpickerComponent,
      componentProps: { criteria: 'multiple' },
      cssClass: 'modal-border-radius-20',
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'selected') {
      this.listagentsSell = data;
    }
  }

  async sellsReportbyAgents() {
    if (this.listagentsSell.length > 0) {
      const load = await this.appserv.loadctrl.create({
        message: 'Chargement rapport en cours...',
        spinner: 'circular',
        mode: 'ios',
        translucent: true,
      });
      // load.present();
      const agents: any[] = [];

      this.listagentsSell.forEach((agent) => {
        agents.push(agent.id);
      });
      const datatosend = {
        from: this.sell_from,
        to: this.sell_to,
        user_id: this.appserv.actualUser.id,
        agents: agents,
      };
      this.reportserv.sellsReportByAgents(datatosend).subscribe(
        (data) => {
          load.dismiss();
          this.gotoprintstockbyarticlesview(data, 'sellreportagents');
        },
        (error) => {
          load.dismiss();
          this.appserv.presentToast(
            'Erreur de récupération de données sur le serveur.',
            'warning'
          );
        }
      );

      // if (this.isSellModalOpen) {
      //   this.setSellFilterModalOpened(false);
      // }
    } else {
      this.appserv.presentToast(
        'Veuillez sélectionner au moins un agent',
        'warning'
      );
    }
  }

  resetsellagentslist() {
    this.listagentsSell = [];
  }
  async viewselecteddeposits() {
    const modal = await this.appserv.modalCtrl.create({
      component: DynamicviewerComponent,
      componentProps: { criteria: 'deposits', listdeposits: this.listdeposits },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
  }
  resetarticleslist() {
    this.actualarticles = [];
  }
  async dynamiviewer(criteria: string, datasent: any) {
    const modal = await this.appserv.modalCtrl.create({
      component: DynamicviewerComponent,
      componentProps: { criteria: criteria, datasent: datasent },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'removed') {
      criteria === 'articles'
        ? (this.actualarticles = data)
        : criteria === 'deposits'
        ? (this.listdeposits = data)
        : '';
    }
  }

  async selldynamiviewer(criteria: string, datasent: any) {
    const modal = await this.appserv.modalCtrl.create({
      component: DynamicviewerComponent,
      componentProps: { criteria: criteria, datasent: datasent },
      cssClass: 'modal-border-radius-20',
      initialBreakpoint: 0.75,
      breakpoints: [0.25, 0.5, 0.75, 1],
    });
    modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'removed') {
      criteria === 'articles'
        ? (this.actualarticlesSell = data)
        : criteria === 'deposits'
        ? (this.listdepositsSell = data)
        : criteria === 'agents'
        ? (this.listagentsSell = data)
        : criteria === 'customers'
        ? (this.actualcustomers = data)
        : criteria === 'funds'
        ? (this.actualfundscashbooks = data)
        : criteria === 'accounts'
        ? (this.listcashbookaccounts = data)
        : criteria === 'agents_cashbooks'
        ? (this.listagentsCasbooks = data)
        : '';
    }
  }

  stotsellescalculation() {
    this.stotcash = 0;
    this.stotcredits = 0;
    this.stotventes = 0;
    this.sells.forEach((element) => {
      this.stotcash = this.stotcash + (element.cash ? element.cash : 0);
      this.stotcredits =
        this.stotcredits + (element.credits ? element.credits : 0);
      this.stotventes = this.stotcash + this.stotcredits;
    });
  }

  async creditsdatefilter() {
    const period = await this.periodic();
    this.credits_from = period.from;
    this.credits_to = period.to;
  }

  async paymentsdatefilter() {
    const period = await this.periodic();
    this.payment_from = period.from;
    this.payment_to = period.to;
  }

  async creditsreport() {
    this.showprogress = true;
    this.reportserv
      .credits({
        enterprise_id: this.appserv.actualEse.id,
        user_id: this.appserv.actualUser.id,
        from: this.credits_from,
        to: this.credits_to,
      })
      .subscribe(
        (response: any) => {
          console.log('credits report', response);
          this.showprogress = false;
          this.credits = response.data;
          this.credits_from = response.from;
          this.credits_to = response.to;
          this.defaultMoney = response.money;
          this.totalcredits = response.totalgeneralcredit;
          this.totalcreditspayed = response.totalgeneralpayed;
          this.totalcreditsSold = response.totalgeneralsold;
          this.totalcreditsSoldnet = response.totalgeneralsoldnet;
          if (this.isCreditsModalOpen) {
            this.setCreditsFilterModalOpened(false);
          }
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du rapport des credits.',
            'danger'
          );
        }
      );
  }

  cashbookreport() {
    this.showprogress = true;
    this.reportserv
      .cashbook({
        user_id: this.appserv.actualUser.id,
        from: this.cash_book_from,
        to: this.cash_book_to,
      })
      .subscribe(
        (data: any) => {
          this.showprogress = false;
          this.cashbooklist = data.data;
          this.cash_book_from = data.from;
          this.cash_book_to = data.to;
          this.defaultMoney = data.money;
        },
        (error) => {
          this.showprogress = false;
          this.appserv.presentToast(
            'Erreur survenue lors de la récuperation du livre de caisse.',
            'danger'
          );
        }
      );
  }

  buildDateCustomerReportRows(): void {
    const result = this.sellsgroupedbydatecustomer;
    const rows: any[] = [];

    if (!result?.details || !Array.isArray(result.details)) {
      this.reportDateCustomerRows = [];
      return;
    }

    for (const day of result.details) {
      // Bandeau d'information de la date
      rows.push({
        isDateHeader: true,
        date: day.date,
        day_customers_count: day.customers_count || 0,
        day_total_ht: day.date_total_ht || 0,
        day_vat_amount: day.date_vat_amount || 0,
        day_total: day.date_total || 0,
        day_amount_paid: day.date_amount_paid || 0,
        day_net_to_pay: day.date_net_to_pay || 0,
      });

      const dayRows: any[] = [];

      for (const customer of day.customers || []) {
        const customerRows: any[] = [];

        for (const invoice of customer.invoices || []) {
          const details =
            invoice.details && invoice.details.length > 0
              ? invoice.details
              : [null];

          const invoiceRows: any[] = details.map(
            (detail: any, index: number) => ({
              type: 'detail',
              date: day.date,

              customerName: customer.customerName,
              customerPhone: customer.phone,

              invoiceId: invoice.id,
              invoiceUuid: invoice.uuid,
              sellerName:
                invoice?.seller?.full_name || invoice?.seller?.user_name || '-',
              paymentMode: invoice.payment_mode,
              invoiceType: invoice.type_facture,

              serviceName: detail?.service?.name || detail?.description || '-',
              categoryName: detail?.category?.name || '-',
              depositName: detail?.deposit?.name || '-',
              quantity: detail?.quantity || 0,
              uomSymbol: detail?.uom?.symbol || '',
              unitPrice: detail?.price || 0,
              lineTotal: detail?.total || 0,

              invoiceTotalHt: invoice.total_ht || 0,
              invoiceVat: invoice.vat_amount || 0,
              invoiceTotalTtc: invoice.total || 0,
              invoiceAmountPaid: invoice.amount_paid || 0,
              invoiceNetToPay: invoice.netToPay || 0,

              showInvoice: index === 0,
              showInvoiceTotals: index === 0,
              invoiceRowspan: details.length,
            })
          );

          customerRows.push(...invoiceRows);
        }

        // Fusion client + téléphone sur toutes les lignes détail du client
        customerRows.forEach((row, index) => {
          row.showCustomer = index === 0;
          row.showCustomerPhone = index === 0;
          row.customerRowspan = customerRows.length;
        });

        dayRows.push(...customerRows);

        // Ligne total client
        dayRows.push({
          type: 'customer_total',
          date: day.date,
          customerName: customer.customerName,
          customerInvoicesCount: customer.total_invoices || 0,
          customerTotalHt: customer.customer_total_ht || 0,
          customerVatAmount: customer.customer_vat_amount || 0,
          customerTotal: customer.customer_total || 0,
          customerAmountPaid: customer.customer_amount_paid || 0,
          customerNetToPay: customer.customer_net_to_pay || 0,
        });
      }

      // IMPORTANT :
      // La date doit couvrir TOUT le bloc du jour :
      // détails + totaux clients
      const dateSpanRows = dayRows.filter(
        (r: any) => r.type === 'detail' || r.type === 'customer_total'
      ).length;

      let firstEligibleRowFound = false;
      dayRows.forEach((row: any) => {
        if (
          (row.type === 'detail' || row.type === 'customer_total') &&
          !firstEligibleRowFound
        ) {
          row.showDate = true;
          row.dateRowspan = dateSpanRows;
          firstEligibleRowFound = true;
        } else {
          row.showDate = false;
        }
      });

      rows.push(...dayRows);

      // Total du jour
      rows.push({
        type: 'day_total',
        date: day.date,
        day_total_ht: day.date_total_ht || 0,
        day_vat_amount: day.date_vat_amount || 0,
        day_total: day.date_total || 0,
        day_amount_paid: day.date_amount_paid || 0,
        day_net_to_pay: day.date_net_to_pay || 0,
      });
    }

    this.reportDateCustomerRows = rows;
  }
async print(bloc: string) {

  const win = window.open('', '_blank', 'popup=1');

  if (!win) {
    return;
  }

  win.document.write(`
<html>
<head>
<title>Impression</title>

<style>

@page{
  size:A4 landscape;
  margin:6mm;
}

body{
  font-family:
    Calibri,
    "Trebuchet MS",
    Arial,
    sans-serif;

  font-size:8.5px;
  color:#222;

  margin:0;
  padding:0;
}

/* ========================= */
/* TABLE ERP */
/* ========================= */

table{
  width:100%;
  border-collapse:collapse;
  border-spacing:0;
}

.table{
  width:100%;
  table-layout:auto;
  border-collapse:collapse;
}

.table thead th{

  background:linear-gradient(
    to bottom,
    #f8f8f8,
    #d8d8d8
  );

  color:#222;

  font-weight:700;

  border:1px solid #bdbdbd;

  padding:3px 4px;

  font-size:8px;

  white-space:nowrap;
}

.table tbody td{

  border:1px solid #d8d8d8;

  padding:2px 4px;

  font-size:8px;

  vertical-align:middle;
}

.table tbody tr:nth-child(odd){
  background:#ffffff;
}

.table tbody tr:nth-child(even){
  background:#f6f7f9;
}

/* ========================= */
/* ALIGNEMENT */
/* ========================= */

.text-left{
  text-align:left;
}

.text-center{
  text-align:center;
}

.text-right{
  text-align:right;
}

/* ========================= */
/* COULEURS */
/* ========================= */

.text-success{
  color:#198754;
  font-weight:700;
}

.text-danger{
  color:#dc3545;
  font-weight:700;
}

/* ========================= */
/* TYPO */
/* ========================= */

.font-size-10{
  font-size:8px !important;
}

.font-size-14{
  font-size:10px !important;
}

.font-size-15{
  font-size:11px !important;
}

.font-size-16{
  font-size:12px !important;
}

.font-size-20{
  font-size:14px !important;
}

.font-bold-500{
  font-weight:500;
}

.font-bold-600{
  font-weight:600;
}

.text-italic{
  font-style:italic;
}

/* ========================= */
/* HEADER */
/* ========================= */

.header{
  border-bottom:1px dashed #999;
  margin-bottom:8px;
  padding-bottom:6px;
}

.suheader{
  border-bottom:1px dashed #999;
  margin-bottom:8px;
  padding-bottom:6px;
}

/* ========================= */
/* OBSERVATION */
/* ========================= */

.table-observation{

  width:160px;
  max-width:160px;

  white-space:normal;

  word-break:break-word;
  overflow-wrap:break-word;

  font-size:7px;

  line-height:1.15;

  text-align:left !important;
}

/* ========================= */
/* DETAILS */
/* ========================= */

.details-invoice{
  width:100%;
  border-collapse:collapse;
}

.details-invoice td,
.details-invoice th{
  border:1px solid #dcdcdc;
  padding:3px;
}

/* ========================= */
/* IMPRESSION */
/* ========================= */

@media print{

  body{
    font-size:8px;
  }

  table{
    page-break-inside:auto;
  }

  tr{
    page-break-inside:avoid;
    page-break-after:auto;
  }

  thead{
    display:table-header-group;
  }

  tfoot{
    display:table-footer-group;
  }
}

</style>

</head>

<body>
`);

  const header = document.getElementById('header-bloc');
  const content = document.getElementById(bloc);

  if (header) {
    win.document.write(header.innerHTML);
  }

  if (content) {
    win.document.write(content.innerHTML);
  }

  win.document.write(`
</body>
</html>
`);

  win.document.close();
  win.focus();

  setTimeout(() => {
    win.print();
    win.close();
  }, 700);
}
  //   async print(bloc: string) {
  //     var win = window.open('', '_blank', 'popup=1');
  //     win.document.write(`<html><head><title>Impression</title><style>
  //      body {
  //        font-size: x-small;
  //        font-family:"Yu Gothic Medium","Yu Gothic",Verdana,"Berlin Sans FB","Gill Sans MT",system-ui;
  //      }
  //      table{
  //            width: 100%;
  //            border-collapse: collapse;
  //        }
  //        .header{
  //            border-style: none none dashed none;
  //            border-width: 1px;
  //        }

  //        .suheader{
  //            border-style: none none dashed none;
  //            border-width: 1px;
  //        }
  //        thead{
  //          font-size:11!important;
  //        }
  //        table tbody{
  //            border-style: none none dashed none;
  //            border-width: 1px;
  //            font-size:11!important;
  //        }

  //        tfoot{
  //            font-size:11!important;
  //        }
  //      .text-wrapped{
  //        word-wrap: break-word;
  //      }
  //      .text-right{
  //        text-align: right;
  //      }
  //      .font-size-10{
  //        font-size: 10px !important;
  //      }
  //      .font-size-14{
  //        font-size: 14px !important;
  //      }
  //      .font-size-15{
  //       font-size: 15!important;
  //      }
  //      .font-size-16{
  //        font-size: 16px !important;
  //      }
  //      .font-size-20{
  //       font-size:20px !important;
  //      }
  //      .font-bold-600{
  //        font-weight: 600;
  //      }
  //      .bg-medium-clean{
  //       background: #c0c1c2;
  //       }
  //      .text-italic{
  //        font-style: italic;
  //      }
  //      .font-bold-500{
  //       font-weight: 500;
  //       }
  //      .text-left{
  //        text-align:left;
  //      }
  //      .details-invoice{
  //       display: table;
  //       border-collapse: collapse;
  //       width: 100%;
  //   }
  //   .details-invoice > * {
  //       display: table-row;
  //       // border: 1px solid black;
  //       padding: 5px;
  //       .details-invoice-tr{
  //           span{
  //               display: table-cell;
  //               margin-right: 10px;
  //               border: 0.5px solid black;
  //           }
  //       }
  //     }
  //  </style></head><body>`);
  //     win.document.write(document.getElementById('header-bloc').innerHTML);
  //     win.document.write(document.getElementById(bloc).innerHTML);
  //     win.document.write('</body></html>');
  //     win.print();
  //     win.close();
  //   }
}
