// src/app/pages/distrital/dashboard/distrital-dashboard.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { 
  DistritalService, 
  EnfermeraDistrital, 
  ZonaSupervisionDistrital, 
  ResumenGlobalDistrital, 
  IncidenciaDistrital 
} from '../../../services/distrital.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';

@Component({
  selector: 'app-distrital-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PageHeaderNavComponent],
  templateUrl: './distrital-dashboard.component.html',
  styleUrls: ['./distrital-dashboard.component.scss']
})
export class DistritalDashboardComponent implements OnInit {
  usuarioDistrital: any = null;
  resumen: ResumenGlobalDistrital | null = null;
  enfermeras: EnfermeraDistrital[] = [];
  zonasSupervision: ZonaSupervisionDistrital[] = [];
  incidenciasCriticas: IncidenciaDistrital[] = [];
  loading: boolean = true;
  ultimaActualizacion: Date = new Date();

  // Filtros y búsqueda
  filtroZS: string = 'TODAS';
  seleccionarZS(zs: any): void {
    this.filtroZS = String(zs);
  }
  filtroSemaforo: string = 'TODOS';
  busqueda: string = '';
  ordenColumna: string = 'progreso';
  ordenAsc: boolean = false;

  constructor(
    public distritalService: DistritalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.usuarioDistrital = this.distritalService.getUsuarioDistrital();
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading = true;
    this.distritalService.limpiarCache();

    this.distritalService.getResumenGlobal().subscribe({
      next: (res) => {
        this.resumen = res;
      }
    });

    this.distritalService.getZonasSupervision().subscribe({
      next: (zonas) => {
        this.zonasSupervision = zonas;
      }
    });

    this.distritalService.getEnfermeras().subscribe({
      next: (enfs) => {
        this.enfermeras = enfs;
        this.loading = false;
        this.ultimaActualizacion = new Date();
      },
      error: (err) => {
        console.error('Error al cargar enfermeras distritales:', err);
        this.loading = false;
      }
    });

    this.distritalService.getIncidencias().subscribe({
      next: (incs) => {
        this.incidenciasCriticas = incs.filter(i => !i.resuelta).slice(0, 5);
      }
    });
  }

  get enfermerasFiltradas(): EnfermeraDistrital[] {
    let list = [...this.enfermeras];

    if (this.filtroZS !== 'TODAS') {
      list = list.filter(e => String(e.zs) === this.filtroZS);
    }

    if (this.filtroSemaforo !== 'TODOS') {
      list = list.filter(e => e.semaforo === this.filtroSemaforo);
    }

    if (this.busqueda.trim()) {
      const q = this.busqueda.toLowerCase().trim();
      list = list.filter(e => 
        e.nombre_completo.toLowerCase().includes(q) ||
        e.zona.toLowerCase().includes(q) ||
        (e.id_interno && e.id_interno.toLowerCase().includes(q)) ||
        (e.telefono && e.telefono.includes(q))
      );
    }

    list.sort((a, b) => {
      let valA: any = a.progresoPct;
      let valB: any = b.progresoPct;

      if (this.ordenColumna === 'nombre') {
        valA = a.nombre_completo;
        valB = b.nombre_completo;
        return this.ordenAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      } else if (this.ordenColumna === 'pacientes') {
        valA = a.totalPacientes;
        valB = b.totalPacientes;
      } else if (this.ordenColumna === 'visitasHoy') {
        valA = a.visitasHoy;
        valB = b.visitasHoy;
      } else if (this.ordenColumna === 'zs') {
        valA = Number(a.zs) || 0;
        valB = Number(b.zs) || 0;
      }

      return this.ordenAsc ? valA - valB : valB - valA;
    });

    return list;
  }

  cambiarOrden(col: string): void {
    if (this.ordenColumna === col) {
      this.ordenAsc = !this.ordenAsc;
    } else {
      this.ordenColumna = col;
      this.ordenAsc = false;
    }
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  verPadronEnfermera(idEnfermera: number): void {
    this.router.navigate(['/distrital/pacientes'], { queryParams: { enfermeraId: idEnfermera } });
  }

  exportandoPadronCompleto: boolean = false;

  async exportarPadronCompleto(): Promise<void> {
    if (this.exportandoPadronCompleto) return;
    this.exportandoPadronCompleto = true;
    try {
      await this.distritalService.exportarPadronMaestroCompletoExcel();
    } finally {
      this.exportandoPadronCompleto = false;
    }
  }

  exportarInforme(): void {
    const data = this.enfermeras.map(e => ({
      'ID': e.id,
      'NOMBRE COMPLETO': e.nombre_completo,
      'ZONA': e.zona,
      'ZONA SUPERVISION (ZS)': e.zs,
      'REGION': e.region,
      'DISTRITO': e.distrito,
      'TOTAL PACIENTES': e.totalPacientes,
      'VISITADOS': e.visitados,
      'PENDIENTES': e.pendientes,
      'PROGRESO (%)': e.progresoPct + '%',
      'VISITAS HOY': e.visitasHoy,
      'META DIARIA': e.metaDiaria,
      'RECHAZOS': e.rechazos,
      'CAMBIOS DOMICILIO': e.cambiosDomicilio,
      'FINADOS': e.finados,
      'INCIDENCIAS': e.incidencias,
      'TELEFONO': e.telefono || 'N/A',
      'CEDULA': e.no_cedula || 'N/A'
    }));

    this.distritalService.exportarCSV(data, 'REPORTE_EJECUTIVO_DISTRITAL_03');
  }

  llamar(tel?: string): void {
    if (tel) window.open(`tel:${tel}`, '_self');
  }

  whatsapp(tel?: string, nombre?: string): void {
    if (!tel) return;
    const cleanTel = tel.replace(/\D/g, '');
    const num = cleanTel.length === 10 ? '52' + cleanTel : cleanTel;
    const msg = encodeURIComponent(`Estimada/o ${nombre}, le saluda Rafael Gomez Moreno, Coordinador Distrital de Cuidalia Distrito 03.`);
    window.open(`https://wa.me/${num}?text=${msg}`, '_blank', 'noopener,noreferrer');
  }
}
