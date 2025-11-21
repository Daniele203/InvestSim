import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { RiskProfileComponent } from './components/risk-profile/risk-profile.component';
import { ProductsComponent } from './components/products/products.component';
import { SimulatorComponent } from './components/simulator/simulator.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'risk-profile', component: RiskProfileComponent },
  { path: 'simulator', component: SimulatorComponent },

  { path: '**', redirectTo: 'login' },
];
