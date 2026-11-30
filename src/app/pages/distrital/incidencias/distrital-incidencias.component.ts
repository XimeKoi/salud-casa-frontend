// src/app/pages/distrital/incidencias/distrital-incidencias.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DistritalService, IncidenciaDistrital, EnfermeraDistrital } from '../../../services/distrital.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-distrital-incidencias',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PageHeaderNavComponent],
  templateUrl: './distrital-incidencias.component.html',
  styleUrls: ['./distrital-incidencias.component.scss']
})
export class DistritalIncidenciasComponent implements OnInit {
  incidencias: IncidenciaDistrital[] = [];
  enfermeras: EnfermeraDistrital[] = [];
  loading: boolean = true;

  // Filtros
  filtroEstado: string = 'TODAS';
  filtroPrioridad: string = 'TODAS';
  filtroTipo: string = 'TODOS';
  filtroEnfermera: string = 'TODAS';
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
    this.distritalService.getEnfermeras().subscribe(enfs => this.enfermeras = enfs);
    this.distritalService.getIncidencias().subscribe({
      next: (data) => {
        this.incidencias = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  get incidenciasFiltradas(): IncidenciaDistrital[] {
    let list = [...this.incidencias];

    if (this.filtroEstado === 'PENDIENTES') {
      list = list.filter(i => !i.resuelta && i.estado !== 'resuelta');
    } else if (this.filtroEstado === 'RESUELTAS') {
      list = list.filter(i => i.resuelta || i.estado === 'resuelta');
    }

    if (this.filtroPrioridad !== 'TODAS') {
      list = list.filter(i => i.prioridad === this.filtroPrioridad);
    }

    if (this.filtroTipo !== 'TODOS') {
      list = list.filter(i => (i.tipo || '').toLowerCase() === this.filtroTipo.toLowerCase());
    }

    if (this.filtroEnfermera !== 'TODAS') {
      list = list.filter(i => String(i.enfermeraId) === this.filtroEnfermera);
    }

    if (this.busqueda.trim()) {
      const q = this.busqueda.toLowerCase().trim();
      list = list.filter(i => 
        (i.descripcion && i.descripcion.toLowerCase().includes(q)) ||
        (i.direccion && i.direccion.toLowerCase().includes(q)) ||
        (i.datosPaciente?.nombre && i.datosPaciente.nombre.toLowerCase().includes(q)) ||
        (i.enfermeraNombre && i.enfermeraNombre.toLowerCase().includes(q))
      );
    }

    return list;
  }

  get totalPendientes(): number {
    return this.incidencias.filter(i => !i.resuelta && i.estado !== 'resuelta').length;
  }

  get totalResueltas(): number {
    return this.incidencias.filter(i => i.resuelta || i.estado === 'resuelta').length;
  }

  get totalAltas(): number {
    return this.incidencias.filter(i => i.prioridad === 'ALTA' && !i.resuelta).length;
  }

  cambiarEstado(inc: IncidenciaDistrital): void {
    const nuevoEstado = inc.resuelta ? 'pendiente' : 'resuelta';
    
    Swal.fire({
      title: inc.resuelta ? '¿Reabrir incidencia?' : '¿Marcar como resuelta?',
      text: `Incidencia de: ${inc.datosPaciente?.nombre || 'Paciente'}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#7A192B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: inc.resuelta ? 'Sí, reabrir' : 'Sí, marcar resuelta',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.distritalService.actualizarEstadoIncidencia(inc.id, nuevoEstado).subscribe({
          next: () => {
            inc.resuelta = !inc.resuelta;
            inc.estado = nuevoEstado;
            Swal.fire({
              icon: 'success',
              title: 'Actualizado',
              text: `La incidencia se marcó como ${nuevoEstado}.`,
              timer: 1800,
              showConfirmButton: false
            });
          },
          error: (err) => {
            console.error('Error al actualizar:', err);
            // Actualización local
            inc.resuelta = !inc.resuelta;
            inc.estado = nuevoEstado;
          }
        });
      }
    });
  }

  llamar(tel?: string): void {
    if (tel && tel !== 'Sin teléfono') {
      window.open(`tel:${tel}`, '_self');
    }
  }

  exportarIncidencias(): void {
    const data = this.incidenciasFiltradas.map(i => ({
      'ID': i.id,
      'FECHA': i.fecha,
      'PRIORIDAD': i.prioridad,
      'TIPO': i.tipo,
      'ESTADO': i.resuelta ? 'RESUELTA' : 'PENDIENTE',
      'PACIENTE': i.datosPaciente?.nombre || 'N/A',
      'DIRECCION': i.direccion,
      'TELEFONO': i.datosPaciente?.telefono || 'N/A',
      'ENFERMERA': i.enfermeraNombre,
      'ZONA': i.enfermeraZona,
      'DESCRIPCION': i.descripcion
    }));

    this.distritalService.exportarCSV(data, 'INCIDENCIAS_DISTRITALES_03');
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }
}
