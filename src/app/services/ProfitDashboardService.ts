import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AppservicesService } from './appservices.service';
import { throwError } from 'rxjs';
export interface ProfitDashboardFilters {
  enterprise_id: number;
  period?: string;
  from?: string;
  to?: string;
  service_id?: number | null;
  deposit_id?: number | null;
  agent_id?: number | null;
  customer_id?: number | null;
  method_used?: string | null;
  type_facture?: string | null;
  lot_id?: number | null;
  service_ids?: number[] | null;
deposit_ids?: number[] | null;
agent_ids?: number[] | null;
customer_ids?: number[] | null;
type_factures?: string[] | null;
}

@Injectable({ providedIn: 'root' })
export class ProfitDashboardService {
  constructor(private appserv: AppservicesService) {}

  getFilters(enterpriseId: number) {
    return this.appserv.http.get<any>(
      `${this.appserv.apiUrl}/profits/filters`,
      {
        params: { enterprise_id: enterpriseId },
      }
    );
  }

  getDashboard(filters: ProfitDashboardFilters) {
    return this.appserv.http.get<any>(
      `${this.appserv.apiUrl}/profits/dashboard`,
      {
        params: this.toParams(filters),
      }
    );
  }

  exportPdf(filters: ProfitDashboardFilters) {
    let params = this.toParams(filters);

    const user = this.appserv.getactualuser();

    if (!user?.id) {
      return throwError(() => new Error('User ID introuvable'));
    }

    params = params.set('user_id', String(user.id));

    return this.appserv.http.get(`${this.appserv.apiUrl}/profits/export/pdf`, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }

  exportExcel(filters: ProfitDashboardFilters) {
    let params = this.toParams(filters);

    const user = this.appserv.getactualuser();

    if (!user?.id) {
      return throwError(() => new Error('User ID introuvable'));
    }

    params = params.set('user_id', String(user.id));

    return this.appserv.http.get(
      `${this.appserv.apiUrl}/profits/export/excel`,
      {
        params,
        responseType: 'blob',
        observe: 'response',
      }
    );
  }

private toParams(filters: ProfitDashboardFilters): HttpParams {
  let params = new HttpParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          params = params.set(key, value.join(','));
        }
      } else {
        params = params.set(key, String(value));
      }
    }
  });

  return params;
}
}
