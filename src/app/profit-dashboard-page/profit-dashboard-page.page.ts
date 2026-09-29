import { Component, OnInit } from '@angular/core';
import {
  ProfitDashboardService,
  ProfitDashboardFilters,
} from '../services/ProfitDashboardService';
import { AppservicesService } from '../services/appservices.service';
import { Money } from '../interfaces/money';
import { PickservicesComponent } from '../articles/pickservices/pickservices.component';
import { UserpickerComponent } from '../agents/userpicker/userpicker.component';
import { CustomerpickersComponent } from '../articles/customerpickers/customerpickers.component';

@Component({
  selector: 'app-profit-dashboard',
  templateUrl: './profit-dashboard-page.page.html',
  styleUrls: ['./profit-dashboard-page.page.scss'],
})
export class ProfitDashboardPage implements OnInit {
  loading = false;
  exporting = false;
  showFilters = false;
  service_ids?: number[] | null;
  deposit_ids?: number[] | null;
  agent_ids?: number[] | null;
  customer_ids?: number[] | null;
  type_factures?: string[] | null;
  service_id?: number | null;
  agent_id?: number | null;
  customer_id?: number | null;
  selectedServices: any[] = [];
  selectedAgents: any[] = [];
  selectedCustomers: any[] = [];
  defaultmoney: Money = this.appserv.getDefaultmoney();
  enterpriseId = this.appserv.getactualEse().id || 0;

  periods = [
    { label: 'Aujourd’hui', value: 'today' },
    { label: 'Hier', value: 'yesterday' },
    { label: 'Cette semaine', value: 'this_week' },
    { label: 'Semaine passée', value: 'last_week' },
    { label: 'Ce mois', value: 'this_month' },
    { label: 'Mois passé', value: 'last_month' },
    { label: 'Cette année', value: 'this_year' },
    { label: 'Personnalisé', value: 'custom' },
  ];

  invoiceTypes = [
    { label: 'Tous', value: null },
    { label: 'Cash', value: 'cash' },
    { label: 'Crédit', value: 'credit' },
    { label: 'Bonus', value: 'bonus' },
    { label: 'Point', value: 'point' },
    { label: 'Caution', value: 'caution' },
  ];

  filters: ProfitDashboardFilters = {
    enterprise_id: this.enterpriseId,
    period: 'today',
    service_id: null,
    deposit_id: null,
    agent_id: null,
    customer_id: null,
    type_facture: null,
    method_used: null,
    lot_id: null,
    service_ids: null,
    deposit_ids: null,
    agent_ids: null,
    customer_ids: [],
  };

  filterData: any = {
    services: [],
    deposits: [],
    agents: [],
    customers: [],
  };

  data: any = null;

  constructor(
    private profitService: ProfitDashboardService,
    public appserv: AppservicesService
  ) {}

  ngOnInit() {
    const accessTime = sessionStorage.getItem('profit_access');

    if (!accessTime) {
      this.redirectFromProfit();
      return;
    }

    const now = Date.now();
    const diff = now - Number(accessTime);

    // ⏱ Session valable 10 minutes
    if (isNaN(Number(accessTime)) || diff > 10 * 60 * 1000) {
      sessionStorage.removeItem('profit_access');
      this.redirectFromProfit();
      return;
    }

    this.loadFilters();
    this.loadDashboard();
  }

  redirectFromProfit() {
    this.appserv.presentToast('Session profit expirée');
    this.appserv.route.navigateRoot(['/uzisha'], {
      replaceUrl: true,
    });
  }

  ionViewDidLeave() {
    sessionStorage.removeItem('profit_access');
  }

  async servicePicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: PickservicesComponent,
      cssClass: 'modal-border-radius-20',
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'added' || role === 'selected') {
      const selectedItems = Array.isArray(data) ? data : [data];

      this.selectedServices = selectedItems.filter((x: any) => x?.service.id);

      this.filters.service_ids = this.selectedServices.map(
        (x: any) => x.service.id
      );
      this.filters.service_id = null;

      this.loadDashboard();
    }
  }

  async agentPicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: UserpickerComponent,
      cssClass: 'modal-border-radius-20',
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'selected') {
      const selectedItems = Array.isArray(data) ? data : [data];

      this.selectedAgents = selectedItems.filter((x: any) => x?.id);

      this.filters.agent_ids = this.selectedAgents.map((x: any) => x.id);
      this.filters.agent_id = null;

      this.loadDashboard();
    }
  }

  async customerPicker() {
    const modal = await this.appserv.modalCtrl.create({
      component: CustomerpickersComponent,
      cssClass: 'modal-border-radius-20',
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'selected') {
      console.log('Selected customers:', data);
      const selectedItems = Array.isArray(data) ? data : [data];

      this.selectedCustomers = selectedItems.filter((x: any) => x?.id);

      this.filters.customer_ids = this.selectedCustomers.map((x: any) => x.id);
      this.filters.customer_id = null;

      this.loadDashboard();
    }
  }

  clearServiceFilter(event?: any) {
    if (event) event.stopPropagation();

    this.selectedServices = [];
    this.filters.service_ids = [];
    this.loadDashboard();
  }

  clearAgentFilter(event?: any) {
    if (event) event.stopPropagation();

    this.selectedAgents = [];
    this.filters.agent_ids = [];
    this.loadDashboard();
  }

  clearCustomerFilter(event?: any) {
    if (event) event.stopPropagation();

    this.selectedCustomers = [];
    this.filters.customer_ids = [];
    this.loadDashboard();
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  hasActiveFilters(): boolean {
    return (
      this.filters.period !== 'today' ||
      this.filters.service_id !== null ||
      this.filters.deposit_id !== null ||
      this.filters.agent_id !== null ||
      this.filters.customer_id !== null ||
      this.filters.type_facture !== null ||
      this.filters.method_used !== null ||
      this.filters.lot_id !== null ||
      !!this.filters.from ||
      !!this.filters.to
    );
  }

  loadFilters() {
    this.profitService.getFilters(this.enterpriseId).subscribe({
      next: (res) => (this.filterData = res),
      error: (err) => console.error(err),
    });
  }

  loadDashboard() {
    this.loading = true;
    this.filters.enterprise_id = this.enterpriseId;

    this.profitService.getDashboard(this.filters).subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  applyFilters() {
    this.loadDashboard();
    this.showFilters = false;
  }

  resetFilters() {
    this.filters = {
      enterprise_id: this.enterpriseId,
      period: 'today',
      service_id: null,
      deposit_id: null,
      agent_id: null,
      customer_id: null,
      type_facture: null,
      method_used: null,
      lot_id: null,
    };

    this.selectedServices = [];
    this.selectedAgents = [];
    this.selectedCustomers = [];

    this.loadDashboard();
  }

  exportPdf() {
    this.exporting = true;

    this.profitService.exportPdf(this.filters).subscribe({
      next: (res) => {
        const filename = this.getFilenameFromResponse(res, 'benefices.pdf');
        this.downloadBlob(res.body!, filename);
        this.exporting = false;
      },
      error: (err) => {
        console.error(err);
        this.exporting = false;
      },
    });
  }

  exportExcel() {
    this.exporting = true;

    this.profitService.exportExcel(this.filters).subscribe({
      next: (res) => {
        const filename = this.getFilenameFromResponse(res, 'benefices.xlsx');
        this.downloadBlob(res.body!, filename);
        this.exporting = false;
      },
      error: (err) => {
        console.error(err);
        this.exporting = false;
      },
    });
  }

  getFilenameFromResponse(res: any, fallback: string): string {
    const contentDisposition = res.headers?.get('Content-Disposition');

    if (!contentDisposition) {
      return fallback;
    }

    const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8Match?.[1]) {
      return decodeURIComponent(utf8Match[1]);
    }

    const normalMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
    if (normalMatch?.[1]) {
      return normalMatch[1];
    }

    return fallback;
  }

  downloadBlob(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    window.URL.revokeObjectURL(url);
  }

  money(v: number | string): string {
    const value = Number(v || 0);

    return (
      value.toLocaleString('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) +
      ' ' +
      (this.defaultmoney?.abreviation || '')
    );
  }
}
