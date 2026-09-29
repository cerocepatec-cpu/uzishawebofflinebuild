import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FinancesPage } from './finances.page';
import { InvoicesComponent } from './invoices/invoices.component';
import { ExpendituresComponent } from './expenditures/expenditures.component';
import { FencesComponent } from './fences/fences.component';
import { MarginexpendituresettingsComponent } from './expenditures/marginexpendituresettings/marginexpendituresettings.component';

const routes: Routes = [
  {
    path: '',
    component: FinancesPage
  },
  {
    path:'invoices',
    component:InvoicesComponent
  },
  {
    path:'expenditures',
    component:ExpendituresComponent
  },
  {
    path:'fences',
    component:FencesComponent
  }
  // ,
  // {
  //   path:'margins-settings',
  //   component:MarginexpendituresettingsComponent
  // }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FinancesPageRoutingModule {}
