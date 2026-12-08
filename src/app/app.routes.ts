import { Routes } from '@angular/router';
import { LayoutComponent } from './components/layout/layout';
import { authGuard, publicGuard, distritalGuard, enlaceGuard, enfermeraGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.LoginComponent),
    canActivate: [publicGuard]
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      // Redirecciones institucionales distritales
      { path: 'dashboard-distrital', redirectTo: 'distrital/dashboard', pathMatch: 'full' },
      { path: 'distrital', redirectTo: 'distrital/dashboard', pathMatch: 'full' },

      // Panel Distrital (Jefatura y Coordinación Distrital - protegido por distritalGuard)
      {
        path: 'distrital/dashboard',
        canActivate: [distritalGuard],
        loadComponent: () => import('./pages/enlace/dashboard/enlace-dashboard.component').then(m => m.EnlaceDashboardComponent)
      },
      {
        path: 'distrital/enfermeras',
        canActivate: [distritalGuard],
        loadComponent: () => import('./pages/enlace/enfermeras/enlace-enfermeras.component').then(m => m.EnlaceEnfermerasComponent)
      },
      {
        path: 'distrital/pacientes',
        canActivate: [distritalGuard],
        loadComponent: () => import('./pages/enlace/pacientes/enlace-pacientes.component').then(m => m.EnlacePacientesComponent)
      },
      {
        path: 'distrital/rendimiento',
        canActivate: [distritalGuard],
        loadComponent: () => import('./pages/enlace/rendimiento/enlace-rendimiento.component').then(m => m.EnlaceRendimientoComponent)
      },
      {
        path: 'distrital/incidencias',
        canActivate: [distritalGuard],
        loadComponent: () => import('./pages/enlace/incidencias/enlace-incidencias.component').then(m => m.EnlaceIncidenciasComponent)
      },
      {
        path: 'distrital/evidencias',
        canActivate: [distritalGuard],
        loadComponent: () => import('./pages/enlace/evidencias/enlace-evidencias.component').then(m => m.EnlaceEvidenciasComponent)
      },

      // Panel Enlace (Supervisión Enlace - protegido por enlaceGuard)
      { path: 'enlace', redirectTo: 'enlace/dashboard', pathMatch: 'full' },
      {
        path: 'enlace/dashboard',
        canActivate: [enlaceGuard],
        loadComponent: () => import('./pages/enlace/dashboard/enlace-dashboard.component').then(m => m.EnlaceDashboardComponent)
      },
      {
        path: 'enlace/enfermeras',
        canActivate: [enlaceGuard],
        loadComponent: () => import('./pages/enlace/enfermeras/enlace-enfermeras.component').then(m => m.EnlaceEnfermerasComponent)
      },
      {
        path: 'enlace/rendimiento',
        canActivate: [enlaceGuard],
        loadComponent: () => import('./pages/enlace/rendimiento/enlace-rendimiento.component').then(m => m.EnlaceRendimientoComponent)
      },
      {
        path: 'enlace/pacientes',
        canActivate: [enlaceGuard],
        loadComponent: () => import('./pages/enlace/pacientes/enlace-pacientes.component').then(m => m.EnlacePacientesComponent)
      },
      {
        path: 'enlace/incidencias',
        canActivate: [enlaceGuard],
        loadComponent: () => import('./pages/enlace/incidencias/enlace-incidencias.component').then(m => m.EnlaceIncidenciasComponent)
      },
      {
        path: 'enlace/evidencias',
        canActivate: [enlaceGuard],
        loadComponent: () => import('./pages/enlace/evidencias/enlace-evidencias.component').then(m => m.EnlaceEvidenciasComponent)
      },

      // Módulos generales y de personal de enfermería (lazy-loaded)
      {
        path: 'dashboard',
        canActivate: [enfermeraGuard],
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'dashboard-salud',
        loadComponent: () => import('./pages/dashboard-salud/dashboard-salud.component').then(m => m.DashboardSaludComponent)
      },
      {
        path: 'calendario',
        loadComponent: () => import('./pages/calendario/calendario-page.component').then(m => m.CalendarioPageComponent)
      },
      {
        path: 'pacientes',
        loadComponent: () => import('./pages/pacientes/pacientes.component').then(m => m.PacientesComponent)
      },
      {
        path: 'incidencias',
        loadComponent: () => import('./pages/incidencias/incidencias.component').then(m => m.IncidenciasComponent)
      },
      {
        path: 'notificaciones',
        loadComponent: () => import('./pages/notificaciones/notificaciones.component').then(m => m.NotificacionesComponent)
      },
      {
        path: 'perfil',
        loadComponent: () => import('./pages/perfil/perfil.component').then(m => m.PerfilComponent)
      },
      {
        path: 'evidencias',
        loadComponent: () => import('./pages/evidencias/evidencias.component').then(m => m.EvidenciasComponent)
      },
    ]
  },
  { path: '**', redirectTo: 'login' }
];
