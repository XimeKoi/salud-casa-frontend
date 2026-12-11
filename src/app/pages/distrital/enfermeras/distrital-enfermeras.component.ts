// src/app/pages/distrital/enfermeras/distrital-enfermeras.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DistritalService, EnfermeraDistrital, ZonaSupervisionDistrital } from '../../../services/distrital.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';

@Component({
  selector: 'app-distrital-enfermeras',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PageHeaderNavComponent],
  templateUrl: './distrital-enfermeras.component.html',
  styleUrls: ['./distrital-enfermeras.component.scss']
})
export class DistritalEnfermerasComponent implements OnInit {
  enfermeras: EnfermeraDistrital[] = [];
  zonasSupervision: ZonaSupervisionDistrital[] = [];
  loading: boolean = true;
  vista: 'cards' | 'table' = 'cards';

  // Filtros
  filtroZS: string = 'TODAS';
  filtroSemaforo: string = 'TODOS';
  busqueda: string = '';

  constructor(
    public distritalService: DistritalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading = true;
    this.distritalService.getZonasSupervision().subscribe(zonas => {
      this.zonasSupervision = zonas;
    });

    this.distritalService.getEnfermeras().subscribe({
      next: (enfs) => {
        this.enfermeras = enfs;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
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
        (e.telefono && e.telefono.includes(q)) ||
        (e.curp && e.curp.toLowerCase().includes(q)) ||
        (e.no_cedula && e.no_cedula.toLowerCase().includes(q))
      );
    }

    return list;
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  verPadron(idEnfermera: number): void {
    this.router.navigate(['/distrital/pacientes'], { queryParams: { enfermeraId: idEnfermera } });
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

  exportarDirectorio(): void {
    const data = this.enfermeras.map(e => ({
      'ID': e.id,
      'NOMBRE': e.nombre_completo,
      'ZONA': e.zona,
      'ZS': e.zs,
      'TELEFONO': e.telefono || 'N/A',
      'CURP': e.curp || 'N/A',
      'CEDULA': e.no_cedula || 'N/A',
      'NIVEL': e.nivel_academico || 'N/A',
      'TOTAL PACIENTES': e.totalPacientes,
      'VISITADOS': e.visitados,
      'PENDIENTES': e.pendientes,
      'AVANCE %': e.progresoPct + '%'
    }));
    this.distritalService.exportarCSV(data, 'DIRECTORIO_ENFERMERIA_DISTRITO_03');
  }
}
