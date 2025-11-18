import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import { Login } from './pages/auth/login/login';
import { RegisterComponent } from './pages/auth/register/register';
import { ShipsComponent } from './pages/ships/ships';
import { ShipDetailComponent } from './pages/ship-detail/ship-detail';
import { MissionsComponent } from './pages/missions/missions.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AdminComponent } from './pages/admin/admin.component';

export const routes: Routes = [
  {
    path: '',
    component: Landing,
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'register',
    component: RegisterComponent,
  },
  {
    path: 'ships',
    component: ShipsComponent,
  },
  {
    path: 'ships/:id',
    component: ShipDetailComponent,
  },
  {
    path: 'missions',
    component: MissionsComponent,
  },
  {
    path: 'profile',
    component: ProfileComponent,
  },
  {
    path: 'admin',
    component: AdminComponent,
  },
];
