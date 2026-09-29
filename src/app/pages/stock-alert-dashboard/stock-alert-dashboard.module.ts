import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { StockAlertDashboardPageRoutingModule } from './stock-alert-dashboard-routing.module';

import { StockAlertDashboardPage } from './stock-alert-dashboard.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    StockAlertDashboardPageRoutingModule
  ],
  declarations: [StockAlertDashboardPage]
})
export class StockAlertDashboardPageModule {}
