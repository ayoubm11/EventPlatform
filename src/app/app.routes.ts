import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { UserRole } from './core/models/user';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/events',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/auth/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: 'events',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/events/event-list/event-list.component').then(m => m.EventListComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/events/event-detail/event-detail.component').then(m => m.EventDetailComponent)
      }
    ]
  },
  {
    path: 'my-reservations',
    loadComponent: () => import('./features/reservations/my-reservations/my-reservations.component').then(m => m.MyReservationsComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'organizer',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.ORGANIZER, UserRole.ADMIN] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/organizer/organizer-dashboard/organizer-dashboard.component').then(m => m.OrganizerDashboardComponent)
      },
      {
        path: 'events',
        loadComponent: () => import('./features/organizer/event-management/event-management.component').then(m => m.EventManagementComponent)
      },
      {
        path: 'events/new',
        loadComponent: () => import('./features/organizer/event-form/event-form.component').then(m => m.EventFormComponent)
      },
      {
        path: 'events/:id',
        loadComponent: () => import('./features/organizer/event-form/event-form.component').then(m => m.EventFormComponent)
      }
    ]
  },
  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.ADMIN] },
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/user-management/user-management.component').then(m => m.UserManagementComponent)
      },
      {
        path: 'events',
        loadComponent: () => import('./features/organizer/event-management/event-management.component').then(m => m.EventManagementComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./features/admin/category-management/category-management.component').then(m => m.CategoryManagementComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/events'
  }
];