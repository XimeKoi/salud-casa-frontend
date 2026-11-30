// src/app/pages/perfil/perfil.component.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import { selectUserData } from '../../store/app.selectors';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import { PageHeaderNavComponent } from '../../components/page-header-nav/page-header-nav';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, PageHeaderNavComponent],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss'],
  host: {
    'style': 'display: block; height: 100%; width: 100%;'
  }
})
export class PerfilComponent implements OnInit {
  datosUsuario: any = null;
  esMujer: boolean = true;
  cargando: boolean = true;
  copiadoCampo: string = '';
  anioVigente: number = new Date().getFullYear();

  get esDistrital(): boolean {
    const role = (this.datosUsuario?.role || localStorage.getItem('rol') || '').toLowerCase();
    return role === 'distrital';
  }

  get esEnlace(): boolean {
    const role = (this.datosUsuario?.role || localStorage.getItem('rol') || '').toLowerCase();
    return role === 'enlace' || role === 'distrital' || role === 'admin';
  }

  get inicialesUsuario(): string {
    const nom = this.nombreCompleto || 'EN';
    const partes = nom.trim().split(/\s+/);
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
    return nom.substring(0, 2).toUpperCase();
  }

  get nombreCompleto(): string {
    if (!this.datosUsuario) {
      return 'ALMA BEATRIZ MONTIEL MORENO';
    }
    const directo = (this.datosUsuario.nombre_completo || this.datosUsuario.nombreCompleto || '').trim();
    if (directo && !directo.includes('undefined')) {
      return directo;
    }
    const partes = [
      this.datosUsuario.nombre,
      this.datosUsuario.apellidos,
      this.datosUsuario.apellidoPaterno,
      this.datosUsuario.apellidoMaterno
    ].filter(Boolean);
    const nombreConstruido = partes.join(' ').trim();
    if (nombreConstruido && !nombreConstruido.includes('undefined')) {
      return nombreConstruido;
    }
    if (this.datosUsuario.nombre && this.datosUsuario.nombre.length > 2) {
      return this.datosUsuario.nombre;
    }
    return 'ALMA BEATRIZ MONTIEL MORENO';
  }

  private normalizarDatosUsuario(raw: any): any {
    if (!raw) return null;
    const nombreCompleto = (
      raw.nombre_completo ||
      raw.nombreCompleto ||
      [raw.nombre, raw.apellidos, raw.apellidoPaterno, raw.apellidoMaterno].filter(Boolean).join(' ')
    ).trim();

    return {
      ...raw,
      nombre_completo: nombreCompleto || raw.nombre || '',
      nombreCompleto: nombreCompleto || raw.nombre || '',
      idInterno: raw.idInterno || raw.id_interno || raw.id || '',
      id_interno: raw.id_interno || raw.idInterno || raw.id || '',
      noCedula: raw.noCedula || raw.no_cedula || '',
      no_cedula: raw.no_cedula || raw.noCedula || '',
      nivelAcademico: raw.nivelAcademico || raw.nivel_academico || 'LIC. EN ENFERMERÍA',
      nivel_academico: raw.nivel_academico || raw.nivelAcademico || 'LIC. EN ENFERMERÍA',
      municipio: raw.municipio || 'LEÓN',
      entidad: raw.entidad || 'GUANAJUATO',
      region: raw.region || '5-LEON',
      zona: raw.zona || 'Zona Asignada',
      zs: raw.zs ?? '—'
    };
  }

  private apiUrl = environment.apiUrl;

  copiarTexto(texto: string, campo: string) {
    if (!texto) return;
    navigator.clipboard.writeText(texto).then(() => {
      this.copiadoCampo = campo;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.copiadoCampo = '';
        this.cdr.detectChanges();
      }, 2000);
    }).catch(err => {
      console.warn('No se pudo copiar:', err);
    });
  }

  constructor(
    private router: Router,
    private store: Store<{ app: AppState }>,
    private cdr: ChangeDetectorRef,
    private http: HttpClient
  ) {
    console.log('🌍 [Perfil] API URL:', this.apiUrl);
  }

  ngOnInit() {
    console.log('🔍 [PERFIL] ngOnInit - INICIADO');

    this.store.select(selectUserData).subscribe((userData: any) => {
      if (userData) {
        console.log('✅ [PERFIL] Datos desde STORE:', userData);
        this.datosUsuario = this.normalizarDatosUsuario(userData);
        this.detectarGenero();
        this.cargando = false;
        this.cdr.detectChanges();
        return;
      }

      const storedUser = localStorage.getItem('userData') || localStorage.getItem('usuario') || sessionStorage.getItem('usuario');
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          console.log('✅ [PERFIL] Datos desde localStorage:', user);
          this.datosUsuario = this.normalizarDatosUsuario(user);
          this.detectarGenero();
          this.cargando = false;
          this.cdr.detectChanges();
          return;
        } catch (e) {
          console.error('Error parseando localStorage:', e);
        }
      }

      console.log('🔄 [PERFIL] Cargando desde el backend...');
      this.http.get(`${this.apiUrl}/personal/1`).subscribe({
        next: (data: any) => {
          console.log('✅ [PERFIL] Datos desde BACKEND:', data);
          this.datosUsuario = {
            id: data.id,
            nombre: data.nombre_completo || data.nombre,
            nivelAcademico: data.nivel_academico,
            municipio: data.municipio,
            region: data.region,
            entidad: data.entidad,
            zona: data.zona,
            zs: data.zs,
            idInterno: data.id_interno,
            curp: data.curp,
            noCedula: data.no_cedula,
            telefono: data.telefono
          };
          this.detectarGenero();
          this.cargando = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.cargando = false;
          this.cdr.detectChanges();
        }
      });
    });
  }

  detectarGenero() {
    const nombre = this.nombreCompleto || this.datosUsuario?.nombre || '';
    const nombreUpper = nombre.toUpperCase();

    const nombresFemeninos = [
      'MARIA', 'ANA', 'LAURA', 'ELVIA', 'SUSANA', 'CLAUDIA', 'MARICELA', 'REYNA', 'LUZ',
      'JACQUELINE', 'JAQUELINE', 'YATANA', 'DIANA', 'ARACELI', 'GLORIA', 'MIRIAM', 'KARLA',
      'NANCY', 'MONICA', 'ADRIANA', 'DULCE', 'BEATRIZ', 'JESSICA', 'BRENDA', 'FATIMA',
      'ALEJANDRA', 'MARISOL', 'NORMA', 'HAZEL', 'DAMARIS', 'JOSEFINA', 'KAREN', 'XIMENA',
      'YOLANDA', 'SOLEDAD', 'FABIOLA', 'XITLALI', 'CECILIA', 'FLORENCIA', 'MILAGROS',
      'MARIANA', 'KARINA', 'SILVIA', 'GUADALUPE', 'CRISTINA', 'CAROLINA', 'ROSARIO', 'PAOLA'
    ];

    this.esMujer = nombresFemeninos.some(n => nombreUpper.includes(n));
    console.log('🔍 [PERFIL] ¿Es mujer?', this.esMujer);
  }

  volverAlMapa() {
    this.router.navigate(['/dashboard']);
  }

  irAPanelEnlace() {
    this.router.navigate(['/enlace/dashboard']);
  }

  irARuta(ruta: string) {
    this.router.navigate([ruta]);
  }
}