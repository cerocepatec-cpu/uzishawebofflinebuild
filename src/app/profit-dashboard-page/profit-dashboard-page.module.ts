import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProfitDashboardPagePageRoutingModule } from './profit-dashboard-page-routing.module';

import { ProfitDashboardPage } from './profit-dashboard-page.page';
import { ProfitTableComponent } from '../components/profit-table/profit-table.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProfitDashboardPagePageRoutingModule
  ],
  declarations: [ProfitDashboardPage,ProfitTableComponent]
})
export class ProfitDashboardPagePageModule {}
