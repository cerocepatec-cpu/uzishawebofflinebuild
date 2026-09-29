import { Route, RouterModule } from '@angular/router';
import { UzishaPage } from './uzisha.page';
import { RapportgeneralComponent } from '../../rapportgeneral/rapportgeneral.component';
import { VerificationComponent } from './verification/verification.component';
import { NgModule } from '@angular/core';
import { MarginexpendituresettingsComponent } from 'src/app/finances/expenditures/marginexpendituresettings/marginexpendituresettings.component';
import { TubsComponent } from 'src/app/tubs/tubs.component';
import { WelcomepageComponent } from 'src/app/welcomepage/welcomepage.component';
import { SituationprovidersComponent } from 'src/app/situationproviders/situationproviders.component';

const uzishaRoutes: Route[] = [
  {
    path: '',
    component: UzishaPage,
    children: [
      {
        path: '',
        redirectTo: 'welcome',
        pathMatch: 'full',
      },
      {
        path: 'generalreport',
        component: RapportgeneralComponent,
        //canLoad: [AuthGuard]
      },
      {
        path: 'welcome',
        component: WelcomepageComponent,
        //canLoad: [AuthGuard]
      },
      {
        path: 'accounts',
        loadChildren: () =>
          import('../../accounts/accounts.module').then(
            (m) => m.AccountsPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'test',
        component: VerificationComponent,
      },
      {
        path: 'agents',
        loadChildren: () =>
          import('../../agents/agents.module').then((m) => m.AgentsPageModule),
        //canLoad: [AuthGuard]
      },
      {
        path: 'articles',
        loadChildren: () =>
          import('../../articles/articles.module').then(
            (m) => m.ArticlesPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('../../customers/customers.module').then(
            (m) => m.CustomersPageModule
          ),
        // //canLoad: [AuthGuard]
      },
      {
        path: 'stock',
        loadChildren: () =>
          import('../../stock/stock.module').then((m) => m.StockPageModule),
        // //canLoad: [AuthGuard]
      },
      {
        path: 'finances',
        loadChildren: () =>
          import('../../finances/finances.module').then(
            (m) => m.FinancesPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'providers',
        loadChildren: () =>
          import('../../providers/providers.module').then(
            (m) => m.ProvidersPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'tables',
        loadChildren: () =>
          import('../../tables/tables.module').then((m) => m.TablesPageModule),
        //canLoad: [AuthGuard]
      },
      {
        path: 'servants',
        loadChildren: () =>
          import('../../servants/servants.module').then(
            (m) => m.ServantsPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'orders',
        loadChildren: () =>
          import('../../orders/orders.module').then((m) => m.OrdersPageModule),
        //canLoad: [AuthGuard]
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('../../reports/reports.module').then(
            (m) => m.ReportsPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'tabs',
        loadChildren: () =>
          import('../../tabs/tabs.module').then((m) => m.TabsPageModule),
        //canLoad: [AuthGuard]
      },

      {
        path: 'othersentries',
        loadChildren: () =>
          import('../../othersentries/othersentries.module').then(
            (m) => m.OthersentriesPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'deposits',
        loadChildren: () =>
          import('../../deposits/deposits.module').then(
            (m) => m.DepositsPageModule
          ),
        //canLoad: [AuthGuard]
      },
      {
        path: 'enterprises',
        loadChildren: () =>
          import('../../enterprises/enterprises.module').then(
            (m) => m.EnterprisesPageModule
          ),
        // canLoad: [IntroGuard]
      },
      {
        path: 'roles',
        loadChildren: () =>
          import('../../roles/roles.module').then((m) => m.RolesPageModule),
        // canLoad: [IntroGuard]
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('../../settings/settings.module').then(
            (m) => m.SettingsPageModule
          ),
      },
      {
        path: 'sycingdata',
        loadChildren: () =>
          import('../../sycingdata/sycingdata.module').then(
            (m) => m.SycingdataPageModule
          ),
      },
      {
        path: 'debts',
        loadChildren: () =>
          import('../../debts/debts.module').then((m) => m.DebtsPageModule),
      },
      {
        path: 'moneys',
        loadChildren: () =>
          import('../../moneys/moneys.module').then((m) => m.MoneysPageModule),
      },
      {
        path: 'pointofsales',
        loadChildren: () =>
          import('../../pointofsales/pointofsales.module').then(
            (m) => m.PointofsalesPageModule
          ),
      },
      {
        path: 'providersfinancialsituation',
        component: SituationprovidersComponent,
      },
      {
        path: 'settingmargins',
        component: MarginexpendituresettingsComponent,
      },
      {
        path: 'tubs',
        component: TubsComponent,
      },
      {
        path: 'profit-dashboard-page',
        loadChildren: () =>
          import(
            '../../profit-dashboard-page/profit-dashboard-page.module'
          ).then((m) => m.ProfitDashboardPagePageModule),
      },
      {
        path: 'stock-alert-dashboard',
        loadChildren: () =>
          import(
            '../../pages/stock-alert-dashboard/stock-alert-dashboard.module'
          ).then((m) => m.StockAlertDashboardPageModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(uzishaRoutes)],
  exports: [RouterModule],
})
export class UzishaPageRoutingModule {}
