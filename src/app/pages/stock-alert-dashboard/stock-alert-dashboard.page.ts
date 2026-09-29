import { Component, OnInit } from '@angular/core';
import { AppservicesService } from 'src/app/services/appservices.service';

type AlertTab =
  | 'out_of_stock'
  | 'low_stock'
  | 'security_stock'
  | 'expired'
  | 'near_expiration';

@Component({
  selector: 'app-stock-alert-dashboard',
  templateUrl: './stock-alert-dashboard.page.html',
  styleUrls: ['./stock-alert-dashboard.page.scss'],
})
export class StockAlertDashboardPage implements OnInit {
  loading = false;
  activeTab: AlertTab = 'out_of_stock';
selectedDepositId: number | null = null;

deposits: any[] = [];
pagination: any = null;
searchTerm = '';
searchTimer: any = null;
perPage = 20;
currentPage = 1;
  summary: any = {
    out_of_stock: 0,
    low_stock: 0,
    security_stock: 0,
    expired: 0,
    near_expiration: 0,
    total_alerts: 0,
  };

  alerts: any = {
    out_of_stock: [],
    low_stock: [],
    security_stock: [],
    expired: [],
    near_expiration: [],
  };

tabs: { key: AlertTab; label: string; icon: string }[] = [
  {
    key: 'out_of_stock',
    label: 'Stocks finis',
    icon: 'close-circle-outline',
  },
  {
    key: 'low_stock',
    label: 'Stock alerte',
    icon: 'warning-outline',
  },
  {
    key: 'security_stock',
    label: 'Stock sécurité',
    icon: 'shield-checkmark-outline',
  },
  {
    key: 'expired',
    label: 'Expirés',
    icon: 'calendar-clear-outline',
  },
  {
    key: 'near_expiration',
    label: 'Bientôt expirés',
    icon: 'time-outline',
  },
];

  constructor(public appserv: AppservicesService) {}

  ngOnInit() {
    this.loadAlerts();
  }

  ionViewWillEnter() {
    this.loadAlerts();
  }

  onSearchChange(event: any) {
  this.searchTerm = event?.detail?.value || '';

  clearTimeout(this.searchTimer);

  this.searchTimer = setTimeout(() => {
    this.loadDetails(1);
  }, 450);
}

loadAlerts(event?: any) {
  this.loading = true;

  this.appserv.http.get(this.appserv.apiUrl+'/stock-alerts/dashboard').subscribe({
    next: (res: any) => {
      const data = res?.data || {};

      this.summary = data.summary || this.summary;
      this.deposits = data.deposits || [];

      this.loading = false;
      event?.target?.complete?.();

      this.loadDetails(1);
    },
    error: () => {
      this.loading = false;
      event?.target?.complete?.();
      this.appserv.presentToast('Impossible de charger les alertes stock', 'danger');
    },
  });
}

getActiveDepositCount(deposit: any | null): number {
  if (!deposit) {
    return this.summary?.[this.activeTab] || 0;
  }

  return deposit.summary?.[this.activeTab] || 0;
}

loadDetails(page: number = 1) {
  this.loading = true;
  this.currentPage = page;

  let url =this.appserv.apiUrl+ `/stock-alerts/details?type=${this.activeTab}&page=${page}&per_page=${this.perPage}`;

  if (this.selectedDepositId) {
    url += `&deposit_id=${this.selectedDepositId}`;
  }

  if (this.searchTerm?.trim()) {
    url += `&search=${encodeURIComponent(this.searchTerm.trim())}`;
  }

  this.appserv.http.get(url).subscribe({
    next: (res: any) => {
      const paginated = res?.data || {};
      this.alerts[this.activeTab] = paginated.data || [];
      this.pagination = paginated;
      this.loading = false;
    },
    error: () => {
      this.loading = false;
      this.appserv.presentToast('Erreur chargement détails', 'danger');
    },
  });
}

selectTab(tab: AlertTab) {
  this.activeTab = tab;
  this.loadDetails(1);
}

selectDeposit(depositId: number | null) {
  this.selectedDepositId = depositId;
  this.loadDetails(1);
}

  get currentItems() {
    return this.alerts[this.activeTab] || [];
  }

  getTabCount(key: string): number {
    return this.summary?.[key] || 0;
  }

  formatQte(value: any): string {
    const n = Number(value || 0);
    return n.toLocaleString('fr-FR');
  }

  goBack() {
    this.appserv.route.navigateRoot(['/uzisha/welcome']);
  }
}