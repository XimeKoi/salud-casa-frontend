import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { LayoutComponent } from './components/layout/layout';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { PerfilComponent } from './pages/perfil/perfil.component';
import { NotificacionesComponent } from './pages/notificaciones/notificaciones.component';
import { IncidenciasComponent } from './pages/incidencias/incidencias.component';
import { PacientesComponent } from './pages/pacientes/pacientes.component';
import { CalendarioPageComponent } from './pages/calendario/calendario-page.component';
import { DashboardSaludComponent } from './pages/dashboard-salud/dashboard-salud.component';
import { EnlaceDashboardComponent } from './pages/enlace/dashboard/enlace-dashboard.component';
import { EnlaceEnfermerasComponent } from './pages/enlace/enfermeras/enlace-enfermeras.component';
import { EnlaceRendimientoComponent } from './pages/enlace/rendimiento/enlace-rendimiento.component';
import { EnlacePacientesComponent } from './pages/enlace/pacientes/enlace-pacientes.component';
import { EnlaceIncidenciasComponent } from './pages/enlace/incidencias/enlace-incidencias.component';
import { EnlaceEvidenciasComponent } from './pages/enlace/evidencias/enlace-evidencias.component';
import { DistritalDashboardComponent } from './pages/distrital/dashboard/distrital-dashboard.component';
import { DistritalEnfermerasComponent } from './pages/distrital/enfermeras/distrital-enfermeras.component';
import { DistritalPacientesComponent } from './pages/distrital/pacientes/distrital-pacientes.component';
import { DistritalRendimientoComponent } from './pages/distrital/rendimiento/distrital-rendimiento.component';
import { DistritalIncidenciasComponent } from './pages/distrital/incidencias/distrital-incidencias.component';
import { EvidenciasComponent } from './pages/evidencias/evidencias.component';
import { authGuard, publicGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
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
      
      // Panel Distrital (Jefatura y Coordinación Distrital - Rafael Gomez)
      // Comparte el sistema visual Royal Burgundy & Gold con identidad de Mando Superior Distrital
      { path: 'distrital/dashboard', component: EnlaceDashboardComponent },
      { path: 'distrital/enfermeras', component: EnlaceEnfermerasComponent },
      { path: 'distrital/pacientes', component: EnlacePacientesComponent },
      { path: 'distrital/rendimiento', component: EnlaceRendimientoComponent },
      { path: 'distrital/incidencias', component: EnlaceIncidenciasComponent },
      { path: 'distrital/evidencias', component: EnlaceEvidenciasComponent },

      // Panel Enlace (Supervisión Enlace - Alma Montiel)
      { path: 'enlace', redirectTo: 'enlace/dashboard', pathMatch: 'full' },
      { path: 'enlace/dashboard', component: EnlaceDashboardComponent },
      { path: 'enlace/enfermeras', component: EnlaceEnfermerasComponent },
      { path: 'enlace/rendimiento', component: EnlaceRendimientoComponent },
      { path: 'enlace/pacientes', component: EnlacePacientesComponent },
      { path: 'enlace/incidencias', component: EnlaceIncidenciasComponent },

      // Módulos generales y de personal de enfermería
      { path: 'dashboard', component: DashboardComponent },
      { path: 'dashboard-salud', component: DashboardSaludComponent },
      { path: 'calendario', component: CalendarioPageComponent },
      { path: 'pacientes', component: PacientesComponent },
      { path: 'incidencias', component: IncidenciasComponent },
      { path: 'notificaciones', component: NotificacionesComponent },
      { path: 'perfil', component: PerfilComponent },
      { path: 'evidencias', component: EvidenciasComponent },
      { path: 'enlace/evidencias', component: EnlaceEvidenciasComponent },
    ]
  },
  { path: '**', redirectTo: 'login' }
];
