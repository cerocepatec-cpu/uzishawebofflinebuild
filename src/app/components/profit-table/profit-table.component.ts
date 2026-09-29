import { Component, Input } from '@angular/core';
import { Money } from 'src/app/interfaces/money';
import { AppservicesService } from 'src/app/services/appservices.service';
@Component({
  selector: 'app-profit-table',
  templateUrl: './profit-table.component.html',
  styleUrls: ['./profit-table.component.scss'],
})
export class ProfitTableComponent {
  @Input() title = '';
  @Input() rows: any[] = [];
  defaultmoney: Money = this.appserv.getDefaultmoney();

  constructor(public appserv: AppservicesService) {}
  keys(row: any): string[] {
    return row ? Object.keys(row) : [];
  }

 value(v: any, key?: string): any {
  if (v === null || v === undefined || v === '') {
    return '-';
  }

  const numericValue = Number(v);

  if (!isNaN(numericValue) && isFinite(numericValue)) {
    // Pour margin_rate, on retourne le nombre brut.
    // Le HTML va l'afficher avec badge + symbole %
    if (key === 'margin_rate') {
      return numericValue;
    }

    const moneyKeys = [
      'total',
      'total_sales',
      'total_cost',
      'total_benefit',
      'total_expenses',
      'total_net_benefit',
    ];

    if (key && moneyKeys.includes(key)) {
      return (
        numericValue.toLocaleString('fr-FR', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }) +
        ' ' +
        (this.defaultmoney?.abreviation || '')
      );
    }

    return numericValue.toLocaleString('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  return v;
}

getMarginClass(value: any): string {
  const v = Number(value || 0);

  if (v >= 80) return 'badge-green';
  if (v >= 50) return 'badge-orange';

  return 'badge-red';
}
}
