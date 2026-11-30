// src/app/pages/distrital/rendimiento/distrital-rendimiento.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DistritalService, EnfermeraDistrital, ZonaSupervisionDistrital, ResumenGlobalDistrital } from '../../../services/distrital.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';

@Component({
  selector: 'app-distrital-rendimiento',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './distrital-rendimiento.component.html',
  styleUrls: ['./distrital-rendimiento.component.scss']
})
export class DistritalRendimientoComponent implements OnInit {
  Math = Math;
  resumen: ResumenGlobalDistrital | null = null;
  enfermeras: EnfermeraDistrital[] = [];
  zonasSupervision: ZonaSupervisionDistrital[] = [];
  loading: boolean = true;

  constructor(
    public distritalService: DistritalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading = true;
    this.distritalService.getResumenGlobal().subscribe(res => this.resumen = res);
    this.distritalService.getZonasSupervision().subscribe(zonas => this.zonasSupervision = zonas);
    this.distritalService.getEnfermeras().subscribe({
      next: (enfs) => {
        this.enfermeras = enfs;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  get rankingTop(): EnfermeraDistrital[] {
    return [...this.enfermeras]
      .sort((a, b) => b.progresoPct - a.progresoPct)
      .slice(0, 5);
  }

  get rankingAtencion(): EnfermeraDistrital[] {
    return [...this.enfermeras]
      .sort((a, b) => a.progresoPct - b.progresoPct)
      .slice(0, 5);
  }

  get tasaEfectividad(): number {
    if (!this.resumen || !this.resumen.totalVisitados) return 85;
    const noEfectivas = (this.resumen.totalRechazos || 0) + (this.resumen.totalCambiosDomicilio || 0);
    const total = this.resumen.totalVisitados + noEfectivas;
    return total > 0 ? Math.round((this.resumen.totalVisitados / total) * 100) : 85;
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  exportarAnalitica(): void {
    const data = this.enfermeras.map(e => ({
      'ENFERMERA': e.nombre_completo,
      'ZONA': e.zona,
      'ZS': e.zs,
      'PADRON': e.totalPacientes,
      'VISITADOS': e.visitados,
      'PENDIENTES': e.pendientes,
      'COBERTURA %': e.progresoPct + '%',
      'VISITAS HOY': e.visitasHoy,
      'RECHAZOS': e.rechazos,
      'CAMBIOS': e.cambiosDomicilio,
      'INCIDENCIAS': e.incidencias,
      'SEMAFORO': e.semaforo?.toUpperCase()
    }));
    this.distritalService.exportarCSV(data, 'ANALITICA_RENDIMIENTO_DISTRITO_03');
  }
}
