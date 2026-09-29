import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes} from '@angular/router';
import { IntroGuard } from './guards/intro.guard';

const routes: Routes = [

  {
    path:'',
    redirectTo:'/splash',
    pathMatch:'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./login/login.module').then( m => m.LoginPageModule),
    canLoad: [IntroGuard]
  },
  {
    path: 'logout',
    loadChildren:  () => import('./login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'intro',
    loadChildren: () => import('./intro/intro.module').then( m => m.IntroPageModule)
  },

  {
    path: 'signup',
    loadChildren: () => import('./signup/signup.module').then( m => m.SignupPageModule),
    canLoad: [IntroGuard]
  },
  {
    path: 'splash',
    loadChildren: () => import('./splash/splash.module').then( m => m.SplashPageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./module/uzisha/home/home.module').then( m => m.HomePageModule),
  },
  {
    path: 'uzisha',
    loadChildren: () => import('./module/uzisha/uzisha.module').then( m => m.UzishaPageModule),
  },  {
    path: 'stock-alert-dashboard',
    loadChildren: () => import('./pages/stock-alert-dashboard/stock-alert-dashboard.module').then( m => m.StockAlertDashboardPageModule)
  }


];
@NgModule({
  imports: [
    RouterModule.forRoot(routes,{useHash:false, preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
