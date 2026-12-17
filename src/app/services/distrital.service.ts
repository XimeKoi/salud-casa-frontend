// src/app/services/distrital.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, from, forkJoin, catchError, map, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { exportarAExcelProfesional } from '../utils/excel-exporter.util';
import { PacientesMapService } from './pacientes-map.service';
import { EnlaceService } from './enlace.service';

export interface EnfermeraDistrital {
  id: number;
  nombre_completo: string;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  nombreCompleto?: string;
  zona: string;
  zonaAuxiliar?: string;
  zs: number | string;
  region: string;
  distrito: string;
  id_interno?: string;
  telefono?: string;
  curp?: string;
  no_cedula?: string;
  nivel_academico?: string;
  totalPacientes: number;
  visitados: number;
  pendientes: number;
  rechazos: number;
  cambiosDomicilio: number;
  incidencias: number;
  finados: number;
  progresoPct: number;
  metaDiaria: number;
  visitasHoy: number;
  semaforo?: 'optimo' | 'regular' | 'critico';
}

export interface ZonaSupervisionDistrital {
  zs: number | string;
  nombre: string;
  totalEnfermeras: number;
  enfermeras: EnfermeraDistrital[];
  totalPacientes: number;
  visitados: number;
  pendientes: number;
  progresoPct: number;
  metaDiariaTotal: number;
  visitasHoyTotal: number;
  incidenciasTotal: number;
  semaforo: 'optimo' | 'regular' | 'critico';
}

export interface IncidenciaDistrital {
  id: number;
  tipo: string;
  descripcion: string;
  direccion: string;
  fecha: string;
  fotos: string[];
  resuelta: boolean;
  estado: string;
  prioridad: 'ALTA' | 'MEDIA' | 'BAJA';
  pacienteId: number;
  otroTexto?: string;
  enfermeraId?: number;
  enfermeraNombre?: string;
  enfermeraZona?: string;
  zs?: number | string;
  datosPaciente?: {
    id: number;
    nombre: string;
    direccion: string;
    telefono: string;
    colonia?: string;
    seccion?: string;
    programa?: string;
  };
}

export interface ResumenGlobalDistrital {
  totalEnfermeras: number;
  totalZonasSupervision: number;
  totalPacientes: number;
  totalVisitados: number;
  totalPendientes: number;
  totalIncidencias: number;
  totalRechazos: number;
  totalCambiosDomicilio: number;
  totalFinados: number;
  porcentajeGlobal: number;
  metaTotalDiaria: number;
  visitasHoyTotal: number;
  pamTotal: number;
  pcdTotal: number;
  semaforoDistrital: 'optimo' | 'regular' | 'critico';
}

@Injectable({
  providedIn: 'root'
})
export class DistritalService {
  private apiUrl = environment.apiUrl;
  private cacheEnfermeras: EnfermeraDistrital[] | null = null;
  private cachePacientesPorEnfermera = new Map<number, any[]>();
  private cacheIncidencias: IncidenciaDistrital[] | null = null;

  // Catálogo base de enfermeras del Distrito 03 (León, Guanajuato)
  private enfermerasBase: EnfermeraDistrital[] = [
    {
      id: 29,
      nombre_completo: 'CLAUDIA LORENA SOLIS MARTINEZ',
      nombre: 'CLAUDIA LORENA',
      apellidoPaterno: 'SOLIS',
      apellidoMaterno: 'MARTINEZ',
      nombreCompleto: 'CLAUDIA LORENA SOLIS MARTINEZ',
      zona: '11 LEON 13',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159257',
      telefono: '4772731880',
      curp: 'SOMC801211MGTLRL08',
      no_cedula: '159257',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 519,
      visitados: 274,
      pendientes: 154,
      rechazos: 44,
      cambiosDomicilio: 41,
      incidencias: 154,
      finados: 6,
      progresoPct: 53,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 71,
      nombre_completo: 'SOLEDAD FABIOLA MONTES',
      nombre: 'SOLEDAD FABIOLA',
      apellidoPaterno: 'MONTES',
      apellidoMaterno: '',
      nombreCompleto: 'SOLEDAD FABIOLA MONTES',
      zona: '11 LEON 96',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154592',
      telefono: '4772348120',
      curp: 'MOMS880101MGTRNL02',
      no_cedula: '16049292',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 753,
      visitados: 268,
      pendientes: 26,
      rechazos: 163,
      cambiosDomicilio: 46,
      incidencias: 246,
      finados: 4,
      progresoPct: 36,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 42,
      nombre_completo: 'MONICA ESTEFANIA MAGALLANES TORRES',
      nombre: 'MONICA ESTEFANIA',
      apellidoPaterno: 'MAGALLANES',
      apellidoMaterno: 'TORRES',
      nombreCompleto: 'MONICA ESTEFANIA MAGALLANES TORRES',
      zona: '11 LEON 134',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154596',
      telefono: '4774719208',
      curp: 'MATM970822MGTRNZ01',
      no_cedula: '16049296',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 578,
      visitados: 300,
      pendientes: 34,
      rechazos: 57,
      cambiosDomicilio: 77,
      incidencias: 109,
      finados: 1,
      progresoPct: 52,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 40,
      nombre_completo: 'JUAN ALBERTO YAIR LOPEZ LOPEZ',
      nombre: 'JUAN ALBERTO YAIR',
      apellidoPaterno: 'LOPEZ',
      apellidoMaterno: 'LOPEZ',
      nombreCompleto: 'JUAN ALBERTO YAIR LOPEZ LOPEZ',
      zona: '11 LEON 8',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154597',
      telefono: '4771234597',
      curp: 'LOLJ970822HGTRNZ01',
      no_cedula: '16049297',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 568,
      visitados: 412,
      pendientes: 6,
      rechazos: 56,
      cambiosDomicilio: 33,
      incidencias: 60,
      finados: 1,
      progresoPct: 73,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 36,
      nombre_completo: 'DANIEL ENRIQUE RETANA ORTEGA',
      nombre: 'DANIEL ENRIQUE',
      apellidoPaterno: 'RETANA',
      apellidoMaterno: 'ORTEGA',
      nombreCompleto: 'DANIEL ENRIQUE RETANA ORTEGA',
      zona: '11 LEON 279',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154598',
      telefono: '4771234598',
      curp: 'REOD950512HGTTRN01',
      no_cedula: '16049298',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 530,
      visitados: 248,
      pendientes: 3,
      rechazos: 77,
      cambiosDomicilio: 45,
      incidencias: 153,
      finados: 4,
      progresoPct: 47,
      metaDiaria: 15,
      visitasHoy: 12
    },

    {
      id: 1,
      nombre_completo: 'JUAN PABLO MATURINO CALDERON',
      zona: '11 LEON 277',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '49391',
      telefono: '4771079459',
      curp: 'MACJ900527HCHTLN08',
      no_cedula: '13298981',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 733,
      visitados: 395,
      pendientes: 338,
      rechazos: 14,
      cambiosDomicilio: 28,
      incidencias: 8,
      finados: 2,
      progresoPct: 54,
      metaDiaria: 15,
      visitasHoy: 13
    },
    {
      id: 2,
      nombre_completo: 'ELVIA EDITH QUIROZ DELGADO',
      zona: '11 LEON 1',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '54749',
      telefono: '4771695271',
      curp: 'QUDE980707MGTRLL04',
      no_cedula: '11533178',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 573,
      visitados: 312,
      pendientes: 261,
      rechazos: 11,
      cambiosDomicilio: 22,
      incidencias: 6,
      finados: 1,
      progresoPct: 54,
      metaDiaria: 15,
      visitasHoy: 14
    },
    {
      id: 3,
      nombre_completo: 'SALOMON GOMEZ ALFEREZ',
      zona: '11 LEON 12',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '41964',
      telefono: '4776543210',
      curp: 'GOAS950625HGTMLL05',
      no_cedula: '14545432',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 744,
      visitados: 405,
      pendientes: 339,
      rechazos: 18,
      cambiosDomicilio: 31,
      incidencias: 10,
      finados: 3,
      progresoPct: 54,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 4,
      nombre_completo: 'KARLA ANAHI CALVILLO HURTADO',
      zona: '11 LEON 125',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '78824',
      telefono: '4776667354',
      curp: 'CAHK001029MGTLRRA0',
      no_cedula: '14621651',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 510,
      visitados: 288,
      pendientes: 222,
      rechazos: 9,
      cambiosDomicilio: 19,
      incidencias: 5,
      finados: 1,
      progresoPct: 56,
      metaDiaria: 15,
      visitasHoy: 15
    },
    {
      id: 5,
      nombre_completo: 'MARICELA LAZARO LOPEZ',
      zona: '11 LEON 17',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4041',
      telefono: '4773961818',
      curp: 'LALM860215MMCZPR09',
      no_cedula: '13225293',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 798,
      visitados: 442,
      pendientes: 356,
      rechazos: 20,
      cambiosDomicilio: 35,
      incidencias: 12,
      finados: 4,
      progresoPct: 55,
      metaDiaria: 15,
      visitasHoy: 13
    },
    {
      id: 6,
      nombre_completo: 'DAVID ESAU PADILLA GOMEZ',
      zona: '11 LEON 221',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4043',
      telefono: '4776092411',
      curp: 'PAGD030928HGTDMVA4',
      no_cedula: '13782046',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 436,
      visitados: 250,
      pendientes: 186,
      rechazos: 8,
      cambiosDomicilio: 16,
      incidencias: 4,
      finados: 1,
      progresoPct: 57,
      metaDiaria: 15,
      visitasHoy: 14
    },
    {
      id: 7,
      nombre_completo: 'YATANA JOSELIN GOMEZ MEDINA',
      zona: '11 LEON 232',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '67010',
      telefono: '4792339487',
      curp: 'GOMY051013MGTMDTA6',
      no_cedula: '2409622',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 618,
      visitados: 345,
      pendientes: 273,
      rechazos: 15,
      cambiosDomicilio: 25,
      incidencias: 7,
      finados: 2,
      progresoPct: 56,
      metaDiaria: 15,
      visitasHoy: 15
    },
    {
      id: 8,
      nombre_completo: 'ANA LAURA GUERRERO DE LA ROSA',
      zona: '11 LEON 238',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '22960',
      telefono: '4771596959',
      curp: 'GURA910610MGRRSN01',
      no_cedula: '1114627',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 481,
      visitados: 288,
      pendientes: 17,
      rechazos: 79,
      cambiosDomicilio: 48,
      incidencias: 48,
      finados: 1,
      progresoPct: 60,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 9,
      nombre_completo: 'CUAUHTEMOC PEREZ ANGEL',
      zona: '11 LEON 281',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4022',
      telefono: '7321000056',
      curp: 'PEAC861214HGRRNH05',
      no_cedula: '12420512',
      nivel_academico: 'MEDICO',
      totalPacientes: 534,
      visitados: 298,
      pendientes: 236,
      rechazos: 12,
      cambiosDomicilio: 21,
      incidencias: 6,
      finados: 2,
      progresoPct: 56,
      metaDiaria: 15,
      visitasHoy: 14
    },
    {
      id: 10,
      nombre_completo: 'YOLANDA NORIEGA TAVARES',
      zona: '11 LEON 16',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159265',
      telefono: '4779190047',
      curp: 'NOTY961223MGTRVL02',
      no_cedula: '12732375',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 505,
      visitados: 282,
      pendientes: 223,
      rechazos: 10,
      cambiosDomicilio: 18,
      incidencias: 5,
      finados: 1,
      progresoPct: 56,
      metaDiaria: 15,
      visitasHoy: 13
    },
    {
      id: 11,
      nombre_completo: 'BRENDA VIRGINIA GOMEZ CARDOZO',
      zona: '11 LEON 35',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4027',
      telefono: '4772876069',
      curp: 'GOCB840606MSPMRR05',
      no_cedula: '6518687',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 496,
      visitados: 260,
      pendientes: 236,
      rechazos: 48,
      cambiosDomicilio: 32,
      incidencias: 86,
      finados: 4,
      progresoPct: 52,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 12,
      nombre_completo: 'KAREN JAZMIN AGUIRRE IBARRA',
      zona: '11 LEON 245',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '78987',
      telefono: '4778439153',
      curp: 'AUIK930522MGTGBR01',
      no_cedula: '15451327',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 412,
      visitados: 254,
      pendientes: 158,
      rechazos: 7,
      cambiosDomicilio: 38,
      incidencias: 91,
      finados: 3,
      progresoPct: 62,
      metaDiaria: 15,
      visitasHoy: 14
    },
    {
      id: 13,
      nombre_completo: 'JOSIAS MISAEL CABALLERO SANTIAGO',
      zona: '11 LEON 189',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '',
      telefono: '',
      curp: '',
      no_cedula: '',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 545,
      visitados: 361,
      pendientes: 184,
      rechazos: 21,
      cambiosDomicilio: 23,
      incidencias: 127,
      finados: 1,
      progresoPct: 66,
      metaDiaria: 15,
      visitasHoy: 14
    },
    {
      id: 14,
      nombre_completo: 'DAMARIS SARAHI FALCON ALVARADO',
      zona: '11 LEON 244',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159609',
      telefono: '4777538635',
      curp: 'FAAD911206MGTLLM13',
      no_cedula: '10241189',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 393,
      visitados: 309,
      pendientes: 84,
      rechazos: 11,
      cambiosDomicilio: 27,
      incidencias: 19,
      finados: 1,
      progresoPct: 79,
      metaDiaria: 15,
      visitasHoy: 13
    },
    {
      id: 15,
      nombre_completo: 'LAURA CRISTINA QUINTANA GARCIA',
      zona: '11 LEON 19',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '',
      telefono: '',
      curp: '',
      no_cedula: '',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 516,
      visitados: 418,
      pendientes: 98,
      rechazos: 12,
      cambiosDomicilio: 9,
      incidencias: 76,
      finados: 1,
      progresoPct: 81,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 16,
      nombre_completo: 'ANA ELENA MONTES DE OCA ANGEL',
      zona: '11 LEON 2',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '50710',
      telefono: '4773961733',
      curp: 'MOAA980302MGTNNN04',
      no_cedula: '14920528',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 1156,
      visitados: 236,
      pendientes: 920,
      rechazos: 215,
      cambiosDomicilio: 78,
      incidencias: 608,
      finados: 2,
      progresoPct: 20,
      metaDiaria: 15,
      visitasHoy: 11
    },
    {
      id: 17,
      nombre_completo: 'CARLOS ALBERTO VAZQUEZ ROJAS',
      zona: '11 LEON 210',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159126',
      telefono: '4792183965',
      curp: 'VARC811203HGTZJR02',
      no_cedula: '15388598',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 664,
      visitados: 492,
      pendientes: 172,
      rechazos: 20,
      cambiosDomicilio: 36,
      incidencias: 70,
      finados: 7,
      progresoPct: 74,
      metaDiaria: 15,
      visitasHoy: 13
    },
    {
      id: 18,
      nombre_completo: 'LUZ ADRIANA LOPEZ LOPEZ',
      zona: '11 LEON 225',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '17161',
      telefono: '4776932305',
      curp: 'LOLL800903MGTPPZ08',
      no_cedula: '12245091',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 466,
      visitados: 371,
      pendientes: 95,
      rechazos: 21,
      cambiosDomicilio: 8,
      incidencias: 62,
      finados: 0,
      progresoPct: 80,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 19,
      nombre_completo: 'PAOLA YAISEL MUÑOZ MORENO',
      zona: '11 LEON 257',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '',
      telefono: '',
      curp: '',
      no_cedula: '',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 494,
      visitados: 333,
      pendientes: 161,
      rechazos: 45,
      cambiosDomicilio: 22,
      incidencias: 91,
      finados: 1,
      progresoPct: 67,
      metaDiaria: 15,
      visitasHoy: 11
    },
    {
      id: 20,
      nombre_completo: 'FATIMA ITALIVIS VILLEGAS ALVAREZ',
      zona: '11 LEON 103',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159423',
      telefono: '4431019690',
      curp: 'VIAF910211MMNLLT06',
      no_cedula: '11011718',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 526,
      visitados: 286,
      pendientes: 240,
      rechazos: 27,
      cambiosDomicilio: 29,
      incidencias: 175,
      finados: 1,
      progresoPct: 54,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 21,
      nombre_completo: 'LAURA ELENA SILVA JARAMILLO',
      zona: '11 LEON 255',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '73358',
      telefono: '4773962108',
      curp: 'SIJL841022MGTLRR00',
      no_cedula: '6251703',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 481,
      visitados: 359,
      pendientes: 122,
      rechazos: 31,
      cambiosDomicilio: 29,
      incidencias: 52,
      finados: 3,
      progresoPct: 75,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 22,
      nombre_completo: 'JACQUELINE GUADALUPE ORTEGA TORRES',
      zona: '11 LEON 230',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4053',
      telefono: '4774035091',
      curp: 'OETJ960626MGTRRC07',
      no_cedula: '15295600',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 599,
      visitados: 296,
      pendientes: 303,
      rechazos: 156,
      cambiosDomicilio: 46,
      incidencias: 72,
      finados: 2,
      progresoPct: 49,
      metaDiaria: 15,
      visitasHoy: 11
    },
    {
      id: 23,
      nombre_completo: 'OSVALDO MONREAL DELGADO',
      zona: '11 LEON 26',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '75781',
      telefono: '4776198476',
      curp: 'MODO750826HGTNLS07',
      no_cedula: '8792050',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 658,
      visitados: 429,
      pendientes: 229,
      rechazos: 25,
      cambiosDomicilio: 82,
      incidencias: 88,
      finados: 8,
      progresoPct: 65,
      metaDiaria: 15,
      visitasHoy: 13
    }
  ];

    constructor(
      private http: HttpClient,
      private pacientesMapService: PacientesMapService,
      private enlaceService: EnlaceService
    ) {}

  /**
   * Determina si el usuario actual tiene el rol de ENLACE o ADMINISTRADOR
   */


  /**
   * Determina si el usuario autenticado tiene rol distrital o de alta coordinación
   */
  public isDistrital(): boolean {
    try {
      const rol = localStorage.getItem('rol');
      if (rol === 'distrital' || rol === 'admin') {
        return true;
      }
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        return u.role === 'distrital' || u.role === 'admin';
      }
    } catch (e) {}
    return false;
  }

  /**
   * Obtiene la información del usuario Jefe Distrital (Rafael Gomez Moreno)
   */
  public getUsuarioDistrital(): any {
    try {
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const parsed = JSON.parse(userStr);
        return {
          ...parsed,
          cargo: 'Jefe / Coordinador Distrital',
          distrito: parsed.distrito || 'DISTRITO 03',
          telefono: parsed.telefonoPrincipal || parsed.telefono || '4791103945',
          curp: parsed.curp || 'GOMR980827HHGMRF06',
          rfc: parsed.rfc || 'GOMR980827EA8',
          nombreCompleto: parsed.nombre && parsed.apellidoPaterno 
            ? `${parsed.nombre} ${parsed.apellidoPaterno} ${parsed.apellidoMaterno || ''}`.trim()
            : 'RAFAEL GOMEZ MORENO'
        };
      }
    } catch (e) {}
    return {
      id: 2,
      nombre: 'RAFAEL',
      apellidoPaterno: 'GOMEZ',
      apellidoMaterno: 'MORENO',
      nombreCompleto: 'RAFAEL GOMEZ MORENO',
      cargo: 'Jefe / Coordinador Distrital',
      distrito: 'DISTRITO 03',
      username: 'rafael.gomez',
      telefono: '4791103945',
      curp: 'GOMR980827HHGMRF06',
      rfc: 'GOMR980827EA8',
      role: 'distrital'
    };
  }

  /**
   * Obtiene el listado completo y unificado de todas las enfermeras registradas (Enlace + Distrital) con semáforo calculado
   */
  public getEnfermeras(): Observable<EnfermeraDistrital[]> {
    if (this.cacheEnfermeras && this.cacheEnfermeras.length > 0) {
      return of(this.cacheEnfermeras);
    }

    return this.enlaceService.getEnfermeras().pipe(
      map((enlaceList) => {
        const mapaPorId = new Map<number, EnfermeraDistrital>();

        // 1. Cargar primero todas las enfermeras del catálogo maestro de Enlace (todas las zonas y brigadas)
        (enlaceList || []).forEach(e => {
          const idNum = Number(e.id);
          if (!isNaN(idNum) && idNum > 0) {
            mapaPorId.set(idNum, { ...e, id: idNum } as EnfermeraDistrital);
          }
        });

        // 2. Complementar con enfermerasBase local de Distrital si hubiera alguna adicional
        this.enfermerasBase.forEach(b => {
          const idNum = Number(b.id);
          if (!mapaPorId.has(idNum)) {
            mapaPorId.set(idNum, { ...b, id: idNum });
          } else {
            const actual = mapaPorId.get(idNum)!;
            mapaPorId.set(idNum, {
              ...b,
              ...actual,
              nombre_completo: actual.nombre_completo || b.nombre_completo,
              zona: actual.zona || b.zona,
              zs: actual.zs ?? b.zs,
              totalPacientes: actual.totalPacientes || b.totalPacientes
            });
          }
        });

        // 3. Aplicar actualizaciones de userData.enfermeras si existieran, sin recortar el catálogo completo
        try {
          const userStr = localStorage.getItem('userData');
          if (userStr) {
            const u = JSON.parse(userStr);
            if (Array.isArray(u.enfermeras) && u.enfermeras.length > 0) {
              u.enfermeras.forEach((e: any) => {
                const idNum = Number(e.id);
                if (isNaN(idNum) || idNum <= 0) return;
                const prev = mapaPorId.get(idNum) || ({} as EnfermeraDistrital);
                mapaPorId.set(idNum, {
                  ...prev,
                  id: idNum,
                  nombre_completo: e.nombre_completo || prev.nombre_completo || '',
                  zona: e.zona || prev.zona || '',
                  zs: e.zs ?? prev.zs ?? '',
                  region: e.region || prev.region || '5-LEON',
                  distrito: e.distrito || prev.distrito || 'DISTRITO 03',
                  id_interno: e.id_interno || prev.id_interno,
                  telefono: e.telefono || prev.telefono,
                  curp: e.curp || prev.curp,
                  no_cedula: e.no_cedula || prev.no_cedula,
                  nivel_academico: e.nivel_academico || prev.nivel_academico,
                  totalPacientes: e.totalPacientes || prev.totalPacientes || 0,
                  visitados: e.visitados !== undefined ? e.visitados : (prev.visitados || 0),
                  pendientes: e.pendientes !== undefined ? e.pendientes : (prev.pendientes || 0),
                  rechazos: e.rechazos !== undefined ? e.rechazos : (prev.rechazos || 0),
                  cambiosDomicilio: e.cambiosDomicilio !== undefined ? e.cambiosDomicilio : (prev.cambiosDomicilio || 0),
                  incidencias: e.incidencias !== undefined ? e.incidencias : (prev.incidencias || 0),
                  finados: e.finados !== undefined ? e.finados : (prev.finados || 0),
                  progresoPct: e.progresoPct || prev.progresoPct || 0,
                  metaDiaria: prev.metaDiaria || 15,
                  visitasHoy: e.visitasHoy !== undefined ? e.visitasHoy : (prev.visitasHoy || 0)
                });
              });
            }
          }
        } catch (e) {}

        // 4. Calcular semáforo, deduplicar Xitlali y ordenar alfabéticamente para facilitar búsqueda en selectores
        const seenXitlali = new Set<string>();
        const unificadas = Array.from(mapaPorId.values())
          .filter(e => {
            const norm = (e.nombre_completo || '').trim().toUpperCase();
            if (norm.includes('XITLALI') || norm.includes('XITALI')) {
              if (seenXitlali.has('XITLALI')) return false;
              seenXitlali.add('XITLALI');
            }
            return Boolean(norm);
          })
          .map(e => {
            const pct = e.totalPacientes > 0
              ? Math.round((e.visitados / e.totalPacientes) * 100)
              : (e.progresoPct || 0);
            const semaforo: 'optimo' | 'regular' | 'critico' =
              pct >= 55 ? 'optimo' : (pct >= 40 ? 'regular' : 'critico');
            return { ...e, progresoPct: pct, semaforo };
          })
          .sort((a, b) => (a.nombre_completo || '').localeCompare(b.nombre_completo || '', 'es'));

        this.cacheEnfermeras = unificadas;
        return unificadas;
      })
    );
  }

  /**
   * Agrupa las enfermeras por Zona de Supervisión (ZS)
   */
  public getZonasSupervision(): Observable<ZonaSupervisionDistrital[]> {
    return this.getEnfermeras().pipe(
      map(enfermeras => {
        const mapa = new Map<string, EnfermeraDistrital[]>();

        enfermeras.forEach(enf => {
          const clave = String(enf.zs || 'Sin ZS');
          if (!mapa.has(clave)) {
            mapa.set(clave, []);
          }
          mapa.get(clave)!.push(enf);
        });

        const resultado: ZonaSupervisionDistrital[] = [];
        const ordenZonas = Array.from(mapa.keys()).sort((a, b) => Number(a) - Number(b));

        ordenZonas.forEach(zsKey => {
          const list = mapa.get(zsKey)!;
          const totalPacientes = list.reduce((a, b) => a + (b.totalPacientes || 0), 0);
          const visitados = list.reduce((a, b) => a + (b.visitados || 0), 0);
          const pendientes = list.reduce((a, b) => a + (b.pendientes || 0), 0);
          const visitasHoyTotal = list.reduce((a, b) => a + (b.visitasHoy || 0), 0);
          const incidenciasTotal = list.reduce((a, b) => a + (b.incidencias || 0), 0);
          const metaDiariaTotal = list.length * 15;
          const progresoPct = totalPacientes > 0 ? Math.round((visitados / totalPacientes) * 100) : 0;
          const semaforo: 'optimo' | 'regular' | 'critico' = 
            progresoPct >= 55 ? 'optimo' : (progresoPct >= 40 ? 'regular' : 'critico');

          resultado.push({
            zs: zsKey,
            nombre: `Zona de Supervisión ${zsKey.padStart(2, '0')}`,
            totalEnfermeras: list.length,
            enfermeras: list,
            totalPacientes,
            visitados,
            pendientes,
            progresoPct,
            metaDiariaTotal,
            visitasHoyTotal,
            incidenciasTotal,
            semaforo
          });
        });

        return resultado;
      })
    );
  }

  /**
   * Resumen distrital ejecutivo consolidado
   */
  public getResumenGlobal(): Observable<ResumenGlobalDistrital> {
    return forkJoin({
      enfermeras: this.getEnfermeras(),
      zonas: this.getZonasSupervision()
    }).pipe(
      map(({ enfermeras, zonas }) => {
        const totalEnfermeras = enfermeras.length;
        const totalZonasSupervision = zonas.length;
        const totalPacientes = enfermeras.reduce((acc, e) => acc + (e.totalPacientes || 0), 0);
        const totalVisitados = enfermeras.reduce((acc, e) => acc + (e.visitados || 0), 0);
        const totalPendientes = enfermeras.reduce((acc, e) => acc + (e.pendientes || 0), 0);
        const totalIncidencias = enfermeras.reduce((acc, e) => acc + (e.incidencias || 0), 0);
        const totalRechazos = enfermeras.reduce((acc, e) => acc + (e.rechazos || 0), 0);
        const totalCambiosDomicilio = enfermeras.reduce((acc, e) => acc + (e.cambiosDomicilio || 0), 0);
        const totalFinados = enfermeras.reduce((acc, e) => acc + (e.finados || 0), 0);
        const visitasHoyTotal = enfermeras.reduce((acc, e) => acc + (e.visitasHoy || 0), 0);
        const metaTotalDiaria = totalEnfermeras * 15;
        const porcentajeGlobal = totalPacientes > 0 ? Math.round((totalVisitados / totalPacientes) * 100) : 0;

        const semaforoDistrital: 'optimo' | 'regular' | 'critico' =
          porcentajeGlobal >= 55 ? 'optimo' : (porcentajeGlobal >= 40 ? 'regular' : 'critico');

        return {
          totalEnfermeras,
          totalZonasSupervision,
          totalPacientes,
          totalVisitados,
          totalPendientes,
          totalIncidencias,
          totalRechazos,
          totalCambiosDomicilio,
          totalFinados,
          porcentajeGlobal,
          metaTotalDiaria,
          visitasHoyTotal,
          pamTotal: Math.round(totalPacientes * 0.88),
          pcdTotal: Math.round(totalPacientes * 0.12),
          semaforoDistrital
        };
      })
    );
  }

  private aplicarAuditoriaPacientes(items: any[]): any[] {
    if (!Array.isArray(items) || items.length === 0) return [];
    try {
      const rawAudit = localStorage.getItem('cuidalia_auditoria_pacientes');
      if (!rawAudit) return items;
      const auditMap = JSON.parse(rawAudit) || {};
      return items.map(p => {
        const aud = p && p.id !== undefined ? auditMap[p.id] : null;
        if (!aud) return p;
        return {
          ...p,
          direccion: aud.direccion || p.direccion,
          colonia: aud.colonia || p.colonia,
          lat: aud.lat ?? p.lat,
          lng: aud.lng ?? p.lng,
          coordenadas: aud.coordenadas || p.coordenadas,
          ref1: aud.ref1 ?? p.ref1,
          ref2: aud.ref2 ?? p.ref2,
          telefono: aud.telefono || p.telefono,
          telefonoCelular: aud.telefonoCelular ?? p.telefonoCelular,
          telefonoFijo: aud.telefonoFijo ?? p.telefonoFijo,
          estatus: aud.estatus || p.estatus,
          finado: aud.finado !== undefined ? aud.finado : p.finado
        };
      });
    } catch {
      return items;
    }
  }

  /**
   * Obtiene los pacientes de una enfermera específica desde el backend
   */
  public getPacientesPorEnfermera(idEnfermera: number): Observable<any[]> {
    if (this.cachePacientesPorEnfermera.has(idEnfermera)) {
      return of(this.aplicarAuditoriaPacientes(this.cachePacientesPorEnfermera.get(idEnfermera)!));
    }

    return this.http.get<any[]>(`${this.apiUrl}/pacientes/enfermera/${idEnfermera}`).pipe(
      switchMap(data => {
        if (Array.isArray(data) && data.length > 0) {
          const procesados = this.aplicarAuditoriaPacientes(data).map(p => this.formatearPaciente(p, idEnfermera));
          this.cachePacientesPorEnfermera.set(idEnfermera, procesados);
          return of(procesados);
        }
        return from(this.pacientesMapService.obtenerPacientesOfflineAsync(idEnfermera)).pipe(
          map(offline => {
            const procesados = this.aplicarAuditoriaPacientes(offline || []).map(p => this.formatearPaciente(p, idEnfermera));
            if (procesados.length > 0) this.cachePacientesPorEnfermera.set(idEnfermera, procesados);
            return procesados;
          })
        );
      }),
      catchError(() => {
        const local = localStorage.getItem('cuidalia_pacientes_raw_' + idEnfermera);
        if (local) {
          try {
            const raw = JSON.parse(local);
            if (Array.isArray(raw) && raw.length > 0) {
              return of(this.aplicarAuditoriaPacientes(raw).map((p: any) => this.formatearPaciente(p, idEnfermera)));
            }
          } catch (e) {}
        }
        return from(this.pacientesMapService.obtenerPacientesOfflineAsync(idEnfermera)).pipe(
          map(offline => this.aplicarAuditoriaPacientes(offline || []).map((p: any) => this.formatearPaciente(p, idEnfermera)))
        );
      })
    );
  }

  /**
   * Obtiene incidencias de todo el distrito enriquecidas con enfermera y prioridad distrital
   */
  public getIncidencias(): Observable<IncidenciaDistrital[]> {
    if (this.cacheIncidencias) {
      return of(this.cacheIncidencias);
    }

    return this.http.get<any[]>(`${this.apiUrl}/incidencias`).pipe(
      map(data => {
        let estadosLocales: Record<string, string> = {};
        try {
          const raw = localStorage.getItem('cuidalia_incidencias_estados_v1');
          if (raw) estadosLocales = JSON.parse(raw) || {};
        } catch {}

        const list: IncidenciaDistrital[] = (data || []).map((item, idx) => {
          const paciente = item.datosPaciente || {};
          const incId = item.id || item.idIncidencias;
          const enfIdItem = Number(item.enfermeraId || item.idPersonalEnfermeria || item.id_personal_enfermeria || 0);
          const enf =
            (enfIdItem > 0 ? this.enfermerasBase.find(e => e.id === enfIdItem) : undefined) ||
            this.enfermerasBase[Math.abs(Number(incId) || idx) % this.enfermerasBase.length];
          const tipo = (item.tipo || 'no_localizado').toLowerCase();
          const estadoGuardado = estadosLocales[String(incId)];
          if (estadoGuardado) {
            item = { ...item, estado: estadoGuardado, resuelta: estadoGuardado === 'resuelta' };
          }
          
          let prioridad: 'ALTA' | 'MEDIA' | 'BAJA' = 'MEDIA';
          if (tipo.includes('defuncion') || tipo.includes('finado') || tipo.includes('emergencia') || tipo.includes('inseguridad')) {
            prioridad = 'ALTA';
          } else if (tipo.includes('rechazo') || tipo.includes('domicilio')) {
            prioridad = 'MEDIA';
          } else {
            prioridad = 'BAJA';
          }

          return {
            id: item.id || item.idIncidencias,
            tipo: item.tipo || 'no_localizado',
            descripcion: item.descripcion || 'Incidencia en visita domiciliaria',
            direccion: item.direccion || paciente.direccion || 'Sin dirección registrada',
            fecha: item.fecha || item.fechas || item.createdAt || new Date().toISOString(),
            fotos: item.fotos || [],
            resuelta: item.resuelta || false,
            estado: item.estado || (item.resuelta ? 'resuelta' : 'pendiente'),
            prioridad,
            pacienteId: item.pacienteId,
            otroTexto: item.otroTexto,
            enfermeraId: enf.id,
            enfermeraNombre: enf.nombre_completo,
            enfermeraZona: enf.zona,
            zs: enf.zs,
            datosPaciente: {
              id: paciente.id || item.pacienteId,
              nombre: this.limpiarNombreDuplicadoSimple(paciente.nombre) || 'Paciente Registrado',
              direccion: paciente.direccion || item.direccion,
              telefono: paciente.telefono || 'Sin teléfono',
              colonia: paciente.colonia || '',
              seccion: paciente.seccion || '',
              programa: paciente.programa || 'PAM'
            }
          };
        });

        this.cacheIncidencias = list;
        return list;
      }),
      catchError(err => {
        console.warn('⚠️ Error al cargar incidencias en DistritalService:', err);
        return of([]);
      })
    );
  }

  /**
   * Actualiza el estado de una incidencia desde el mando distrital
   */
  public actualizarEstadoIncidencia(id: number, nuevoEstado: string): Observable<any> {
    const resuelta = nuevoEstado === 'resuelta';
    try {
      const raw = localStorage.getItem('cuidalia_incidencias_estados_v1');
      const mapa = raw ? JSON.parse(raw) : {};
      mapa[String(id)] = nuevoEstado;
      localStorage.setItem('cuidalia_incidencias_estados_v1', JSON.stringify(mapa));
    } catch {}
    if (this.cacheIncidencias) {
      const item = this.cacheIncidencias.find(i => i.id === id);
      if (item) {
        item.estado = nuevoEstado;
        item.resuelta = resuelta;
      }
    }
    return this.http.patch(`${this.apiUrl}/incidencias/${id}`, {
      estado: nuevoEstado,
      resuelta: resuelta
    }).pipe(
      catchError(() => of({ ok: true, local: true, id, estado: nuevoEstado, resuelta }))
    );
  }

  /**
   * Exporta a archivo Excel (.xlsx) real con columnas y filas auto-ajustadas y notificación Toastify
   */
  public exportarCSV(datos: any[], nombreArchivo: string): void {
    exportarAExcelProfesional(datos, nombreArchivo, 'Reporte Oficial');
  }

  private limpiarNombreDuplicadoSimple(nombre: string | undefined): string {
    const raw = (nombre || '').trim().replace(/\s+/g, ' ');
    if (!raw) return '';
    const words = raw.split(' ');
    for (let k = Math.min(3, Math.floor(words.length / 2)); k >= 1; k--) {
      const head = words.slice(0, k).join(' ').toUpperCase();
      const tail = words.slice(words.length - k).join(' ').toUpperCase();
      if (head === tail) {
        return words.slice(0, words.length - k).join(' ').trim();
      }
    }
    return raw;
  }

  private formatearPaciente(p: any, idEnfermera: number): any {
    const enf = this.enfermerasBase.find(e => e.id === idEnfermera);
    const nom = (p.nombre || '').trim();
    const apP = (p.apellidoPaterno || p.apellido_paterno || '').trim();
    const apM = (p.apellidoMaterno || p.apellido_materno || '').trim();
    let nomCompleto = nom;
    if (nom) {
      const nUpper = nom.toUpperCase();
      const contieneP = apP && nUpper.includes(apP.toUpperCase());
      const contieneM = apM && nUpper.includes(apM.toUpperCase());
      const partes = [nom];
      if (apP && !contieneP) partes.push(apP);
      if (apM && !contieneM) partes.push(apM);
      nomCompleto = partes.filter(Boolean).join(' ').trim();
    } else {
      nomCompleto = `${apP} ${apM}`.trim() || 'Nombre no disponible';
    }

    const latNum = Number(p.lat);
    const lngNum = Number(p.lng);
    const tieneCoords = !isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0;

    return {
      ...p,
      nombreCompleto: nomCompleto,
      enfermeraId: idEnfermera,
      enfermeraNombre: enf?.nombre_completo || `Enfermera #${idEnfermera}`,
      enfermeraZona: enf?.zona || p.zonaTrabajo || p.zona_trabajo || 'Zona asignada',
      zs: enf?.zs || 'N/A',
      programa: p.programa || 'PAM',
      estatus: p.estatus || 'PENDIENTE',
      lat: tieneCoords ? latNum : 0,
      lng: tieneCoords ? lngNum : 0,
      tieneCoords,
      direccion: p.direccion || 'Sin dirección registrada',
      colonia: p.colonia || this.extraerColonia(p.direccion),
      curp: p.curp || 'No especificada',
      telefono: p.telefonoCelular || p.telefonoFijo || p.telefono || 'Sin teléfono'
    };
  }

  private extraerColonia(dir: string): string {
    if (!dir) return 'León, Gto.';
    const partes = dir.split(',');
    if (partes.length >= 3) {
      return partes[2].trim();
    }
    return 'León, Gto.';
  }

  /**
   * Exporta el padrón maestro completo de TODAS las enfermeras y TODOS sus pacientes en un Excel multi-hoja.
   */
  public async exportarPadronMaestroCompletoExcel(): Promise<{ totalEnfermeras: number; totalPacientes: number }> {
    return this.enlaceService.exportarPadronMaestroCompletoExcel();
  }

  public limpiarCache() {
    this.cacheEnfermeras = null;
    this.cachePacientesPorEnfermera.clear();
    this.cacheIncidencias = null;
  }
}
