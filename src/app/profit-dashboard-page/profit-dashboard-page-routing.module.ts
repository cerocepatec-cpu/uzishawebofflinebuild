import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ProfitDashboardPage} from './profit-dashboard-page.page';

const routes: Routes = [
  {
    path: '',
    component: ProfitDashboardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProfitDashboardPagePageRoutingModule {}
