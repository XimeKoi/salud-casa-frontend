// src/app/pages/distrital/pacientes/distrital-pacientes.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DistritalService, EnfermeraDistrital } from '../../../services/distrital.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { descomponerDireccion } from '../../../utils/direccion.util';
import { exportarAExcelProfesional } from '../../../utils/excel-exporter.util';

@Component({
  selector: 'app-distrital-pacientes',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PageHeaderNavComponent],
  templateUrl: './distrital-pacientes.component.html',
  styleUrls: ['./distrital-pacientes.component.scss']
})
export class DistritalPacientesComponent implements OnInit {
  enfermeras: EnfermeraDistrital[] = [];
  pacientes: any[] = [];
  loading: boolean = true;
  loadingPacientes: boolean = false;

  // Filtros
  enfermeraSeleccionadaId: number = 1;
  filtroPrograma: string = 'TODOS';
  filtroEstatus: string = 'TODOS';
  filtroCoords: string = 'TODOS';
  busqueda: string = '';

  // Paginación
  paginaActual: number = 1;
  tamanoPagina: number = 25;

  constructor(
    public distritalService: DistritalService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.distritalService.getEnfermeras().subscribe(enfs => {
      this.enfermeras = enfs;
      this.route.queryParams.subscribe(params => {
        if (params['enfermeraId']) {
          this.enfermeraSeleccionadaId = Number(params['enfermeraId']);
        } else if (enfs.length > 0) {
          this.enfermeraSeleccionadaId = enfs[0].id;
        }
        this.cargarPacientesEnfermera();
      });
    });
  }

  cargarPacientesEnfermera(): void {
    this.loadingPacientes = true;
    this.paginaActual = 1;

    this.distritalService.getPacientesPorEnfermera(this.enfermeraSeleccionadaId).subscribe({
      next: (data) => {
        this.pacientes = data;
        this.loadingPacientes = false;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando pacientes:', err);
        this.loadingPacientes = false;
        this.loading = false;
      }
    });
  }

  get enfermeraActual(): EnfermeraDistrital | undefined {
    return this.enfermeras.find(e => e.id === Number(this.enfermeraSeleccionadaId));
  }

  get pacientesFiltrados(): any[] {
    let list = [...this.pacientes];

    if (this.filtroPrograma !== 'TODOS') {
      list = list.filter(p => (p.programa || '').toUpperCase() === this.filtroPrograma);
    }

    if (this.filtroEstatus !== 'TODOS') {
      list = list.filter(p => (p.estatus || '').toUpperCase() === this.filtroEstatus);
    }

    if (this.filtroCoords === 'CON') {
      list = list.filter(p => p.tieneCoords);
    } else if (this.filtroCoords === 'SIN') {
      list = list.filter(p => !p.tieneCoords);
    }

    if (this.busqueda.trim()) {
      const q = this.busqueda.toLowerCase().trim();
      list = list.filter(p => 
        (p.nombreCompleto && p.nombreCompleto.toLowerCase().includes(q)) ||
        (p.direccion && p.direccion.toLowerCase().includes(q)) ||
        (p.colonia && p.colonia.toLowerCase().includes(q)) ||
        (p.curp && p.curp.toLowerCase().includes(q)) ||
        (p.telefono && p.telefono.includes(q))
      );
    }

    return list;
  }

  get pacientesPaginados(): any[] {
    const inicio = (this.paginaActual - 1) * this.tamanoPagina;
    return this.pacientesFiltrados.slice(inicio, inicio + this.tamanoPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.pacientesFiltrados.length / this.tamanoPagina) || 1;
  }

  cambiarPagina(delta: number): void {
    const nueva = this.paginaActual + delta;
    if (nueva >= 1 && nueva <= this.totalPaginas) {
      this.paginaActual = nueva;
    }
  }

  abrirEnMaps(lat: number, lng: number): void {
    if (lat && lng) {
      window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank', 'noopener,noreferrer');
    }
  }

  llamar(tel?: string): void {
    if (tel && tel !== 'Sin teléfono') {
      window.open(`tel:${tel}`, '_self');
    }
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

  private construirFilasExcel(origen: any[]): Record<string, any>[] {
    const enf = this.enfermeraActual;
    return origen.map((p, idx) => {
      const dir = descomponerDireccion(p);
      return {
        'No.': idx + 1,
        'ID': p.id,
        'NOMBRE PACIENTE': p.nombreCompleto,
        'PROGRAMA': p.programa,
        'ESTATUS': p.estatus,
        'CALLE': dir.calle,
        'NÚMERO': dir.numero,
        'COLONIA': dir.colonia || p.colonia || '',
        'CÓDIGO POSTAL': dir.codigoPostal,
        'REFERENCIAS': dir.referencias,
        'TELEFONO': p.telefono,
        'CURP': p.curp,
        'ENFERMERA': enf?.nombre_completo || 'N/A',
        'ZONA': enf?.zona || 'N/A',
        'LATITUD': p.lat || '0',
        'LONGITUD': p.lng || '0'
      };
    });
  }

  exportarPacienteIndividual(p: any): void {
    if (!p) return;
    const data = this.construirFilasExcel([p]);
    const nomSlug = (p.nombreCompleto || p.nombre || 'paciente')
      .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_');
    exportarAExcelProfesional(data, `PADRON_PACIENTE_${nomSlug}`, 'Padrón Paciente');
  }

  exportarPacientes(): void {
    const data = this.construirFilasExcel(this.pacientesFiltrados);
    exportarAExcelProfesional(data, `PADRON_PACIENTES_ENF_${this.enfermeraSeleccionadaId}`, 'Padrón Pacientes');
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }
}
