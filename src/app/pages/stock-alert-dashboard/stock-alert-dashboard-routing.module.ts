import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { StockAlertDashboardPage } from './stock-alert-dashboard.page';

const routes: Routes = [
  {
    path: '',
    component: StockAlertDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StockAlertDashboardPageRoutingModule {}
