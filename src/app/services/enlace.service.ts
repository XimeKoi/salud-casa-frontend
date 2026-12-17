// src/app/services/enlace.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, from, forkJoin, firstValueFrom, catchError, map, switchMap, tap, timeout } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';
import { cargarPacientesOfflinePorId } from '../data/pacientes-offline-loader';
import { exportarMultiHojaAExcelProfesional } from '../utils/excel-exporter.util';
import { descomponerDireccion } from '../utils/direccion.util';

export interface EnfermeraResumen {
  id: number;
  nombre_completo: string;
  username?: string;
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
  // Métricas operativas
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
}

export interface IncidenciaEnlace {
  id: number;
  tipo: string;
  descripcion: string;
  direccion: string;
  fecha: string;
  fotos: string[];
  resuelta: boolean;
  estado: string;
  pacienteId: number;
  otroTexto?: string;
  enfermeraId?: number;
  enfermeraNombre?: string;
  enfermeraZona?: string;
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

export interface ResumenGlobalEnlace {
  totalEnfermeras: number;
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
}

@Injectable({
  providedIn: 'root'
})
export class EnlaceService {
  private apiUrl = environment.apiUrl;
  private cacheEnfermeras: EnfermeraResumen[] | null = null;
  private cachePacientesPorEnfermera = new Map<number, any[]>();
  private cacheIncidencias: IncidenciaEnlace[] | null = null;

  // Catálogo base de enfermeras del Distrito 03 (con sus datos institucionales)
  private enfermerasBase: EnfermeraResumen[] = [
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
      curp: 'GOMY921013MGTMDTA4',
      no_cedula: '2409622',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 618,
      visitados: 345,
      pendientes: 273,
      rechazos: 62,
      cambiosDomicilio: 51,
      incidencias: 186,
      finados: 1,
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
    },
    {
      id: 39,
      nombre_completo: 'GLORIA MARIA HILARIA TORRES RAMIREZ',
      zona: '11 LEON 70',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4023',
      telefono: '4775950544',
      curp: 'TORG830114MGTRML00',
      no_cedula: '14381424',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 625,
      visitados: 268,
      pendientes: 24,
      rechazos: 6,
      cambiosDomicilio: 26,
      incidencias: 299,
      finados: 2,
      progresoPct: 43,
      metaDiaria: 15,
      visitasHoy: 14
    },
    {
      id: 38,
      nombre_completo: 'LUIS FERNANDO ORTEGA RAMIREZ',
      zona: '11 LEON 64',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '75789',
      telefono: '4771347368',
      curp: 'OERL961216HGTRMS04',
      no_cedula: '14696465',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 630,
      visitados: 478,
      pendientes: 31,
      rechazos: 30,
      cambiosDomicilio: 25,
      incidencias: 65,
      finados: 1,
      progresoPct: 76,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 54,
      nombre_completo: 'MARIA DEL ROSARIO OLIVARES ALVAREZ',
      zona: '11 LEON 29',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4046',
      telefono: '4771531214',
      curp: 'OIAR790415MGTLLS06',
      no_cedula: '8683344',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 456,
      visitados: 314,
      pendientes: 0,
      rechazos: 27,
      cambiosDomicilio: 33,
      incidencias: 81,
      finados: 1,
      progresoPct: 69,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 53,
      nombre_completo: 'NORMA LIZETH ARAIZA FLORES',
      zona: '11 LEON 75',
      zs: 6,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '77057',
      telefono: '4777511239',
      curp: 'OAFD860611MGTRRN01',
      no_cedula: '6694559',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 583,
      visitados: 457,
      pendientes: 0,
      rechazos: 4,
      cambiosDomicilio: 10,
      incidencias: 110,
      finados: 2,
      progresoPct: 78,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 57,
      nombre_completo: 'SUSANA ALEJANDRA PADILLA MORAN',
      zona: '11 LEON 4',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159120',
      telefono: '4771781515',
      curp: 'PAMS970409MGTDRS01',
      no_cedula: '14744780',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 581,
      visitados: 232,
      pendientes: 3,
      rechazos: 95,
      cambiosDomicilio: 102,
      incidencias: 148,
      finados: 1,
      progresoPct: 40,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 56,
      nombre_completo: 'JOSEFINA LOPEZ GOMEZ',
      zona: '11 LEON 37',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159141',
      telefono: '4778175495',
      curp: 'LOGJ730312MGTPMS05',
      no_cedula: '8683130',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 390,
      visitados: 296,
      pendientes: 2,
      rechazos: 18,
      cambiosDomicilio: 32,
      incidencias: 39,
      finados: 3,
      progresoPct: 76,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 52,
      nombre_completo: 'MARISOL RODRIGUEZ GALINDO',
      zona: '11 LEON 55 / Aux. 11 LEON 5',
      zonaAuxiliar: '11 LEON 5',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4018',
      telefono: '4775587826',
      curp: 'ROGM920116MGTDLR07',
      no_cedula: '12794546',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 1029,
      visitados: 567,
      pendientes: 462,
      rechazos: 140,
      cambiosDomicilio: 100,
      incidencias: 205,
      finados: 9,
      progresoPct: 55,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 65,
      nombre_completo: 'MA GUADALUPE PERALES ALFEREZ',
      zona: '11 LEON 25',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '137380',
      telefono: '4777024793',
      curp: 'PEAG750510MGTRLD21',
      no_cedula: '9882276',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 557,
      visitados: 542,
      pendientes: 15,
      rechazos: 0,
      cambiosDomicilio: 0,
      incidencias: 0,
      finados: 0,
      progresoPct: 97,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 76,
      nombre_completo: 'CLAUDIA GISELA JIMENEZ GARCIA',
      zona: '11 LEON 32',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '151866',
      telefono: '4775063587',
      curp: 'JIGC890320MGTMRL01',
      no_cedula: '8076605',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 633,
      visitados: 464,
      pendientes: 11,
      rechazos: 38,
      cambiosDomicilio: 42,
      incidencias: 76,
      finados: 2,
      progresoPct: 73,
      metaDiaria: 15,
      visitasHoy: 11
    },
    {
      id: 68,
      nombre_completo: 'KARINA PEDROZA HERNANDEZ',
      zona: '11 LEON 187',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '153712',
      telefono: '4771718015',
      curp: 'PEHK940910MGTDRR06',
      no_cedula: '15580297',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 612,
      visitados: 293,
      pendientes: 18,
      rechazos: 105,
      cambiosDomicilio: 78,
      incidencias: 117,
      finados: 1,
      progresoPct: 48,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 70,
      nombre_completo: 'MARIANA ROSAS ALDERETE',
      zona: '11 LEON 116',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '141930',
      telefono: '4772398390',
      curp: 'ROAM900127MGTSLR00',
      no_cedula: '15257367',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 510,
      visitados: 319,
      pendientes: 5,
      rechazos: 24,
      cambiosDomicilio: 21,
      incidencias: 137,
      finados: 4,
      progresoPct: 63,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 59,
      nombre_completo: 'JOSE DE JESUS CASTILLO',
      zona: '11 LEON 31',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '327474',
      telefono: '4776463239',
      curp: 'CAVJ961001HGTSLS08',
      no_cedula: '15653912',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 546,
      visitados: 134,
      pendientes: 0,
      rechazos: 92,
      cambiosDomicilio: 17,
      incidencias: 301,
      finados: 2,
      progresoPct: 25,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 69,
      nombre_completo: 'CHRISTIAN RAMON MARTINEZ BARRIENTOS',
      zona: '11 LEON 14',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '152759',
      telefono: '4321050263',
      curp: 'MABC020820HGTRRHA3',
      no_cedula: '15679876',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 525,
      visitados: 112,
      pendientes: 15,
      rechazos: 98,
      cambiosDomicilio: 25,
      incidencias: 275,
      finados: 0,
      progresoPct: 21,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 67,
      nombre_completo: 'CAROLIN GUADALUPE MUÑOZ CAMACHO',
      zona: '11 LEON 201',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '151986',
      telefono: '4772635805',
      curp: 'MUCC820826MGTXMR05',
      no_cedula: '8722446',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 645,
      visitados: 143,
      pendientes: 0,
      rechazos: 84,
      cambiosDomicilio: 18,
      incidencias: 397,
      finados: 3,
      progresoPct: 22,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 55,
      nombre_completo: 'JACQUELINE LEDEZMA MORALES',
      zona: '11 LEON 30',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '17161',
      telefono: '7222505738',
      curp: 'LOLL800903MGTPPZ08',
      no_cedula: '12245091',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 874,
      visitados: 11,
      pendientes: 779,
      rechazos: 66,
      cambiosDomicilio: 13,
      incidencias: 5,
      finados: 0,
      progresoPct: 1,
      metaDiaria: 15,
      visitasHoy: 5
    },
    {
      id: 66,
      nombre_completo: 'CRISTINA MARTINEZ',
      zona: '11 LEON 234',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '152045',
      telefono: '4778488025',
      curp: 'MAXC790920MGTRXR08',
      no_cedula: '12828866',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 510,
      visitados: 378,
      pendientes: 14,
      rechazos: 19,
      cambiosDomicilio: 30,
      incidencias: 68,
      finados: 1,
      progresoPct: 74,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 50,
      nombre_completo: 'MARIA DEL ROSARIO RAMIREZ GUTIERREZ',
      zona: '11 LEON 293',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '321456',
      telefono: '4773865060',
      curp: 'RAGR841113MGTMTS01',
      no_cedula: '15469090',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 785,
      visitados: 530,
      pendientes: 1,
      rechazos: 53,
      cambiosDomicilio: 50,
      incidencias: 147,
      finados: 4,
      progresoPct: 68,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 63,
      nombre_completo: 'ELVIA ANDREA DOMINGUEZ VERA',
      zona: '11 LEON 261',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '152483',
      telefono: '4791044931',
      curp: 'DOVE910714MGTMRL04',
      no_cedula: '9925005',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 458,
      visitados: 295,
      pendientes: 8,
      rechazos: 45,
      cambiosDomicilio: 45,
      incidencias: 63,
      finados: 2,
      progresoPct: 64,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 35,
      nombre_completo: 'LAURA ELENA LOPEZ LOPEZ',
      zona: '11 LEON 227',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '78265',
      telefono: '4793000517',
      curp: 'LOLL971205MGTPPR04',
      no_cedula: '13690329',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 446,
      visitados: 292,
      pendientes: 1,
      rechazos: 50,
      cambiosDomicilio: 25,
      incidencias: 78,
      finados: 0,
      progresoPct: 65,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 64,
      nombre_completo: 'SILVIA ELIZABETH MARTINEZ RAMIREZ',
      zona: '11 LEON 252',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '152244',
      telefono: '4771149876',
      curp: 'MARS941103MGTRML04',
      no_cedula: '12487457',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 694,
      visitados: 300,
      pendientes: 4,
      rechazos: 104,
      cambiosDomicilio: 106,
      incidencias: 180,
      finados: 0,
      progresoPct: 43,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 48,
      nombre_completo: 'LAURA MONJARAZ OLVERA',
      zona: '11 LEON 287',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '70647',
      telefono: '4775516289',
      curp: 'MOOL831101MGTNLR00',
      no_cedula: '11777503',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 545,
      visitados: 148,
      pendientes: 372,
      rechazos: 12,
      cambiosDomicilio: 9,
      incidencias: 25,
      finados: 1,
      progresoPct: 27,
      metaDiaria: 15,
      visitasHoy: 6
    },
    {
      id: 61,
      nombre_completo: 'ULISES ISRAEL RUVALCABA MEDINA',
      zona: '11 LEON 10',
      zs: 10,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '151852',
      telefono: '4771758405',
      curp: 'RUMU880329HGTVDL09',
      no_cedula: '9142018',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 530,
      visitados: 359,
      pendientes: 0,
      rechazos: 39,
      cambiosDomicilio: 31,
      incidencias: 171,
      finados: 0,
      progresoPct: 68,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 58,
      nombre_completo: 'GUILLERMO JOAQUIN PEÑA HERNANDEZ',
      zona: '11 LEON 6',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159624',
      telefono: '4775573326',
      curp: 'PEHG981019HDFXRL07',
      no_cedula: '14834466',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 479,
      visitados: 145,
      pendientes: 2,
      rechazos: 129,
      cambiosDomicilio: 32,
      incidencias: 171,
      finados: 0,
      progresoPct: 30,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 45,
      nombre_completo: 'DULCE JERALDINE VARGAS PEÑAFLOR',
      zona: '11 LEON 213',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '61119',
      telefono: '4771114717',
      curp: 'VAPD001120MGTRXLA3',
      no_cedula: '14813331',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 440,
      visitados: 333,
      pendientes: 66,
      rechazos: 5,
      cambiosDomicilio: 34,
      incidencias: 66,
      finados: 2,
      progresoPct: 76,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 46,
      nombre_completo: 'BEATRIZ GUADALUPE SERRANO RAMIREZ',
      zona: '11 LEON 245',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '3977',
      telefono: '4776504971',
      curp: 'SERB960112MGTRMT08',
      no_cedula: '13429392',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 512,
      visitados: 318,
      pendientes: 139,
      rechazos: 23,
      cambiosDomicilio: 27,
      incidencias: 123,
      finados: 5,
      progresoPct: 62,
      metaDiaria: 15,
      visitasHoy: 8
    },
    {
      id: 51,
      nombre_completo: 'FATIMA RODRIGUEZ LOPEZ',
      zona: '11 LEON 36',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '17163',
      telefono: '4792048186',
      curp: 'ROLF740601MGTDPT08',
      no_cedula: '9409844',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 436,
      visitados: 323,
      pendientes: 113,
      rechazos: 27,
      cambiosDomicilio: 41,
      incidencias: 32,
      finados: 1,
      progresoPct: 74,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 24,
      nombre_completo: 'BEATRIZ GALVAN PARADA',
      zona: '11 LEON 286',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '40471',
      telefono: '4774056007',
      curp: 'GAPB870816MGTLRT01',
      no_cedula: '4753817',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 596,
      visitados: 410,
      pendientes: 32,
      rechazos: 114,
      cambiosDomicilio: 36,
      incidencias: 32,
      finados: 4,
      progresoPct: 69,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 25,
      nombre_completo: 'ALEJANDRA GISELA GARCIA LOPEZ',
      zona: '11 LEON 44',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '4029',
      telefono: '4794830993',
      curp: 'GALA810314MGTRPL07',
      no_cedula: '5973072',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 683,
      visitados: 341,
      pendientes: 150,
      rechazos: 45,
      cambiosDomicilio: 147,
      incidencias: 150,
      finados: 2,
      progresoPct: 50,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 26,
      nombre_completo: 'JESSICA SUGEY GUADALUPE ANDRADE MUÑOZ',
      zona: '11 LEON 33',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '3979',
      telefono: '4776676521',
      curp: 'AAMJ990214MGTNXS06',
      no_cedula: '13371108',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 480,
      visitados: 319,
      pendientes: 64,
      rechazos: 32,
      cambiosDomicilio: 64,
      incidencias: 64,
      finados: 1,
      progresoPct: 66,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 27,
      nombre_completo: 'GLORIA BERENICE GONZALEZ VILLANUEVA',
      zona: '11 LEON 34',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '78914',
      telefono: '4774950799',
      curp: 'GOVG850406MGTNLL00',
      no_cedula: '6392946',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 415,
      visitados: 355,
      pendientes: 53,
      rechazos: 15,
      cambiosDomicilio: 4,
      incidencias: 53,
      finados: 3,
      progresoPct: 86,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 28,
      nombre_completo: 'ARACELI HERNANDEZ BARRIENTOS',
      zona: '11 LEON 285',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '22953',
      telefono: '4771365707',
      curp: 'HEBA761214MGTRRR00',
      no_cedula: '6986569',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 497,
      visitados: 347,
      pendientes: 26,
      rechazos: 64,
      cambiosDomicilio: 55,
      incidencias: 26,
      finados: 5,
      progresoPct: 70,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 29,
      nombre_completo: 'CLAUDIA LORENA SOLIS MARTINEZ',
      username: 'f2adb_claudia_lorena_solis',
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
      id: 30,
      nombre_completo: 'CLAUDIA EDITH RESENDIZ RODRIGUEZ',
      zona: '11 LEON 11',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159274',
      telefono: '4775951993',
      curp: 'RERC911202MSPSDL04',
      no_cedula: '9540537',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 547,
      visitados: 315,
      pendientes: 94,
      rechazos: 74,
      cambiosDomicilio: 60,
      incidencias: 94,
      finados: 4,
      progresoPct: 58,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 31,
      nombre_completo: 'BRENDA YANELI BECERRA GONZALEZ',
      zona: '11 LEON 256',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159628',
      telefono: '4776319033',
      curp: 'MATM000719MGTGRNA7',
      no_cedula: '13615511',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 563,
      visitados: 416,
      pendientes: 92,
      rechazos: 13,
      cambiosDomicilio: 39,
      incidencias: 92,
      finados: 3,
      progresoPct: 74,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 32,
      nombre_completo: 'MARIA JAZMIN BECERRA MARQUEZ',
      zona: '11 LEON 251',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '76746',
      telefono: '4791043947',
      curp: 'BEMJ900401MGTCRZ00',
      no_cedula: '8398020',
      nivel_academico: 'TECNICO EN ENFERMERIA',
      totalPacientes: 557,
      visitados: 382,
      pendientes: 134,
      rechazos: 12,
      cambiosDomicilio: 27,
      incidencias: 134,
      finados: 2,
      progresoPct: 69,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 33,
      nombre_completo: 'YOLANDA MARIBEL TORRES RAMIREZ',
      zona: '11 LEON 257',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '159624',
      telefono: '4793368345',
      curp: 'TORY881020MGTRML05',
      no_cedula: '14834466',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 547,
      visitados: 330,
      pendientes: 141,
      rechazos: 15,
      cambiosDomicilio: 56,
      incidencias: 141,
      finados: 5,
      progresoPct: 60,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 60,
      nombre_completo: 'BRENDA ESTEPAHNY MUÑOZ',
      zona: '11 LEON 39',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '152003',
      telefono: '4776284233',
      curp: 'MUCB921030MGTXMR06',
      no_cedula: '9924993',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 585,
      visitados: 388,
      pendientes: 96,
      rechazos: 39,
      cambiosDomicilio: 55,
      incidencias: 91,
      finados: 7,
      progresoPct: 66,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 73,
      nombre_completo: 'MARIA JOSE MARTINEZ HERNANDEZ',
      zona: '11 LEON 68',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '153536',
      telefono: '4773987427',
      curp: 'MAHJ950330MMCRRS02',
      no_cedula: '15896572',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 526,
      visitados: 228,
      pendientes: 298,
      rechazos: 0,
      cambiosDomicilio: 0,
      incidencias: 0,
      finados: 0,
      progresoPct: 43,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 72,
      nombre_completo: 'MARIA MILAGROS TAPIA ALCALA',
      zona: '11 LEON 7',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154032',
      telefono: '4772832804',
      curp: 'TAAM920415MGTRLC01',
      no_cedula: '15943281',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 454,
      visitados: 246,
      pendientes: 9,
      rechazos: 75,
      cambiosDomicilio: 33,
      incidencias: 87,
      finados: 4,
      progresoPct: 54,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 75,
      nombre_completo: 'CECILIA FLORENCIA GODINEZ PEREZ',
      zona: '11 LEON 38',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154560',
      telefono: '4771737299',
      curp: 'GOPC920510MGTRDC01',
      no_cedula: '16049283',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 524,
      visitados: 198,
      pendientes: 2,
      rechazos: 45,
      cambiosDomicilio: 31,
      incidencias: 245,
      finados: 3,
      progresoPct: 38,
      metaDiaria: 15,
      visitasHoy: 10
    },
    {
      id: 77,
      nombre_completo: 'XITLALI ARACELI OLIVARES REYES',
      zona: '11 LEON 293',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '142684',
      telefono: '4772841447',
      curp: 'OIRX970421MGTLYT03',
      no_cedula: '14968300',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 700,
      visitados: 584,
      pendientes: 19,
      rechazos: 14,
      cambiosDomicilio: 28,
      incidencias: 53,
      finados: 2,
      progresoPct: 83,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 71,
      nombre_completo: 'SOLEDAD FABIOLA MONTES',
      username: '176d5_soledad',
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
      id: 43,
      nombre_completo: 'ANA GABRIELA GARCIA CRUZ',
      zona: '11 LEON 195',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154593',
      telefono: '4777751444',
      curp: 'GACA960515MGTRRZ01',
      no_cedula: '16049293',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 560,
      visitados: 450,
      pendientes: 0,
      rechazos: 9,
      cambiosDomicilio: 6,
      incidencias: 94,
      finados: 1,
      progresoPct: 80,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 49,
      nombre_completo: 'BRENDA GUADALUPE PEREZ ALVAREZ',
      zona: '11 LEON 289',
      zs: 6,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154594',
      telefono: '4777748713',
      curp: 'PEAB960412MGTRLZ01',
      no_cedula: '16049294',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 534,
      visitados: 252,
      pendientes: 4,
      rechazos: 70,
      cambiosDomicilio: 21,
      incidencias: 187,
      finados: 0,
      progresoPct: 47,
      metaDiaria: 15,
      visitasHoy: 11
    },
    {
      id: 34,
      nombre_completo: 'REYNA VIRGINIA GOMEZ CAMACHO',
      zona: '11 LEON 219',
      zs: 5,
      region: '5-LEON',
      distrito: 'DISTRITO 03',
      id_interno: '154595',
      telefono: '4775716501',
      curp: 'GOCR950718MGTRNZ01',
      no_cedula: '16049295',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 606,
      visitados: 440,
      pendientes: 16,
      rechazos: 15,
      cambiosDomicilio: 52,
      incidencias: 146,
      finados: 4,
      progresoPct: 73,
      metaDiaria: 15,
      visitasHoy: 12
    },
    {
      id: 42,
      nombre_completo: 'MONICA ESTEFANIA MAGALLANES TORRES',
      zona: '11 LEON 134',
      zs: 6,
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
      id: 78,
      nombre_completo: 'ADRIANA XIMENA MARTINEZ',
      zona: '11 LEON 72',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '99072',
      telefono: '4770007200',
      curp: 'MAAA980515MGTRLN01',
      no_cedula: '99000072',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 10,
      visitados: 3,
      pendientes: 5,
      rechazos: 1,
      cambiosDomicilio: 1,
      incidencias: 0,
      finados: 0,
      progresoPct: 30,
      metaDiaria: 15,
      visitasHoy: 3
    },
    {
      id: 79,
      nombre_completo: 'JENNIFER EDITH SANCHEZ ZERTUCHE',
      zona: '11 LEON 73',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: '60c1c',
      telefono: '',
      curp: '',
      no_cedula: '',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 465,
      visitados: 0,
      pendientes: 314,
      rechazos: 28,
      cambiosDomicilio: 18,
      incidencias: 101,
      finados: 4,
      progresoPct: 0,
      metaDiaria: 15,
      visitasHoy: 0
    },
    {
      id: 80,
      nombre_completo: 'MIRIAM AURORA HERNANDEZ ALCOCER',
      zona: '11 LEON 74',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: 'ba947',
      telefono: '',
      curp: '',
      no_cedula: '',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 499,
      visitados: 0,
      pendientes: 181,
      rechazos: 137,
      cambiosDomicilio: 58,
      incidencias: 119,
      finados: 4,
      progresoPct: 0,
      metaDiaria: 15,
      visitasHoy: 0
    },
    {
      id: 81,
      nombre_completo: 'MARIA DE JESUS AYALA CAMPOS',
      zona: '11 LEON 75',
      zs: 5,
      region: 'LEON',
      distrito: 'DISTRITO 03',
      id_interno: 'edeb3',
      telefono: '',
      curp: '',
      no_cedula: '',
      nivel_academico: 'LIC EN ENFERMERIA',
      totalPacientes: 752,
      visitados: 0,
      pendientes: 310,
      rechazos: 70,
      cambiosDomicilio: 36,
      incidencias: 335,
      finados: 1,
      progresoPct: 0,
      metaDiaria: 15,
      visitasHoy: 0
    },
  ];

  constructor(private http: HttpClient) { }

  /**
   * Determina si el usuario actual tiene el rol de ENLACE o ADMINISTRADOR
   */
  public isEnlace(): boolean {
    try {
      const rol = localStorage.getItem('rol');
      if (rol === 'enlace' || rol === 'distrital' || rol === 'admin') {
        return true;
      }
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        return u.role === 'enlace' || u.role === 'distrital' || u.role === 'admin';
      }
    } catch (e) { }
    return false;
  }

  /**
   * Obtiene la información del usuario Enlace en sesión
   */
  public getUsuarioEnlace(): any {
    try {
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        return JSON.parse(userStr);
      }
    } catch (e) { }
    return {
      nombre: 'ALMA BEATRIZ',
      apellidoPaterno: 'MONTIEL',
      apellidoMaterno: 'MORENO',
      distrito: 'DISTRITO 03',
      username: 'enlace3',
      telefono: '4772763103',
      role: 'enlace'
    };
  }

  /**
   * Obtiene el listado completo de enfermeras supervisadas
   */
  public getEnfermeras(): Observable<EnfermeraResumen[]> {
    const dedup = (list: EnfermeraResumen[]): EnfermeraResumen[] => {
      const seenId = new Set<number>();
      const seenName = new Set<string>();
      return list.filter(e => {
        const norm = (e.nombre_completo || '').trim().toUpperCase();
        if (norm.includes('XITLALI') || norm.includes('XITALI')) {
          if (seenName.has('XITLALI')) return false;
          seenName.add('XITLALI');
        }
        if (seenId.has(Number(e.id))) return false;
        seenId.add(Number(e.id));
        return true;
      });
    };

    if (this.cacheEnfermeras && this.cacheEnfermeras.length > 0) {
      return of(dedup(this.cacheEnfermeras));
    }

    // Intentar leer de userData si viene poblado pero garantizando el catálogo completo de 23 enfermeras
    try {
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        if (Array.isArray(u.enfermeras) && u.enfermeras.length > 0) {
          const mapUserEnf = new Map<number, any>(u.enfermeras.map((e: any) => [Number(e.id), e]));
          const unificadas: EnfermeraResumen[] = this.enfermerasBase.map(base => {
            const e: any = mapUserEnf.get(Number(base.id));
            if (!e) return { ...base };
            return {
              ...base,
              nombre_completo: e.nombre_completo || base.nombre_completo,
              zona: e.zona || base.zona,
              zs: e.zs || base.zs,
              region: e.region || base.region,
              distrito: e.distrito || base.distrito,
              id_interno: e.id_interno || base.id_interno,
              telefono: e.telefono || base.telefono,
              curp: e.curp || base.curp,
              no_cedula: e.no_cedula || base.no_cedula,
              nivel_academico: e.nivel_academico || base.nivel_academico,
              totalPacientes: e.totalPacientes || base.totalPacientes,
              visitados: e.visitados || base.visitados,
              pendientes: e.pendientes || base.pendientes,
              rechazos: e.rechazos || base.rechazos,
              cambiosDomicilio: e.cambiosDomicilio || base.cambiosDomicilio,
              incidencias: e.incidencias !== undefined ? e.incidencias : base.incidencias,
              finados: e.finados !== undefined ? e.finados : base.finados,
              progresoPct: e.progresoPct || base.progresoPct,
              metaDiaria: 15,
              visitasHoy: e.visitasHoy || base.visitasHoy
            };
          });

          this.cacheEnfermeras = dedup(unificadas);
          return of(this.cacheEnfermeras);
        }
      }
    } catch (e) { }

    this.cacheEnfermeras = dedup([...this.enfermerasBase]);
    return of(this.cacheEnfermeras);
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
      const cacheados = this.aplicarAuditoriaPacientes(this.cachePacientesPorEnfermera.get(idEnfermera)!);
      if (cacheados.length > 0) return of(cacheados);
    }

    return this.http.get<any[]>(`${this.apiUrl}/pacientes/enfermera/${idEnfermera}`).pipe(
      switchMap(data => {
        if (data && Array.isArray(data) && data.length > 0) {
          const procesados = this.aplicarAuditoriaPacientes(data).map(p => this.formatearPaciente(p, idEnfermera));
          this.cachePacientesPorEnfermera.set(idEnfermera, procesados);
          return of(procesados);
        }
        return from(this.obtenerPacientesRespaldoAsync(idEnfermera)).pipe(
          map(items => {
            const procesados = this.aplicarAuditoriaPacientes(items || []).map(p => this.formatearPaciente(p, idEnfermera));
            if (procesados.length > 0) this.cachePacientesPorEnfermera.set(idEnfermera, procesados);
            return procesados;
          })
        );
      }),
      catchError(() =>
        from(this.obtenerPacientesRespaldoAsync(idEnfermera)).pipe(
          map(items => {
            const procesados = this.aplicarAuditoriaPacientes(items || []).map(p => this.formatearPaciente(p, idEnfermera));
            if (procesados.length > 0) this.cachePacientesPorEnfermera.set(idEnfermera, procesados);
            return procesados;
          })
        )
      )
    );
  }

  public async obtenerPacientesRespaldoAsync(idEnfermera: number): Promise<any[]> {
    const sync = this.obtenerPacientesRespaldo(idEnfermera);
    if (sync.length > 0) return sync;

    const id = Number(idEnfermera);
    const lista = await cargarPacientesOfflinePorId(id);
    if (lista && lista.length > 0) {
      this.memoriaRespaldoPacientes.set(id, lista);
      return lista;
    }
    return [];
  }

  private memoriaRespaldoPacientes: Map<number, any[]> = new Map();

  public obtenerPacientesRespaldo(idEnfermera: number): any[] {
    const id = Number(idEnfermera);
    if (this.memoriaRespaldoPacientes.has(id)) {
      return this.memoriaRespaldoPacientes.get(id)!;
    }
    try {
      const local = localStorage.getItem('cuidalia_pacientes_raw_' + id);
      if (local) {
        const raw = JSON.parse(local);
        if (Array.isArray(raw) && raw.length > 0) return raw;
      }
      const mapCache = localStorage.getItem('cuidalia_map_pacientes_' + id);
      if (mapCache) {
        const raw = JSON.parse(mapCache);
        if (Array.isArray(raw) && raw.length > 0) return raw;
      }
    } catch (e) { }

    cargarPacientesOfflinePorId(id).then((lista) => {
      if (lista && lista.length > 0) {
        this.memoriaRespaldoPacientes.set(id, lista);
      }
    }).catch(() => { });
    return [];
  }

  /**
   * Obtiene incidencias de todo el distrito enriquecidas con enfermera
   */
  public getIncidencias(): Observable<IncidenciaEnlace[]> {
    if (this.cacheIncidencias) {
      this.emitirConteoIncidenciasPendientes(this.cacheIncidencias);
      return of(this.cacheIncidencias);
    }

    return this.http.get<any[]>(`${this.apiUrl}/incidencias`).pipe(
      map(data => {
        const estadosLocales = this.leerEstadosIncidenciasLocales();
        const list: IncidenciaEnlace[] = (data || []).map((item, idx) => {
          const paciente = item.datosPaciente || {};
          const incId = item.id || item.idIncidencias;
          // Resolver enfermera de forma determinista (primero por ID real si existe; si no, por índice estable)
          const enfIdItem = Number(item.enfermeraId || item.idPersonalEnfermeria || item.id_personal_enfermeria || 0);
          const enf =
            (enfIdItem > 0 ? this.enfermerasBase.find(e => e.id === enfIdItem) : undefined) ||
            this.enfermerasBase[Math.abs(Number(incId) || idx) % this.enfermerasBase.length];
          const estadoGuardado = estadosLocales[String(incId)];
          const estadoFinal = estadoGuardado || item.estado || (item.resuelta ? 'resuelta' : 'pendiente');
          const resueltaFinal = estadoGuardado ? estadoGuardado === 'resuelta' : Boolean(item.resuelta || estadoFinal === 'resuelta');
          return {
            id: incId,
            tipo: item.tipo || 'no_localizado',
            descripcion: item.descripcion || 'Incidencia en visita domiciliaria',
            direccion: item.direccion || paciente.direccion || 'Sin dirección registrada',
            fecha: item.fecha || item.fechas || item.createdAt || new Date().toISOString(),
            fotos: item.fotos || [],
            resuelta: resueltaFinal,
            estado: estadoFinal,
            pacienteId: item.pacienteId,
            otroTexto: item.otroTexto,
            enfermeraId: enf.id,
            enfermeraNombre: enf.nombre_completo,
            enfermeraZona: enf.zona,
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
        this.emitirConteoIncidenciasPendientes(list);
        return list;
      }),
      catchError(() => of([]))
    );
  }

  /**
   * Resumen numérico consolidado para tarjetas KPI
   */
  public getResumenGlobal(): Observable<ResumenGlobalEnlace> {
    return this.getEnfermeras().pipe(
      map(enfermeras => {
        const totalEnfermeras = enfermeras.length;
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

        return {
          totalEnfermeras,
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
          pcdTotal: Math.round(totalPacientes * 0.12)
        };
      })
    );
  }

  private limpiarNombreDuplicadoSimple(nombre: string | undefined): string {
    const raw = (nombre || '').trim().replace(/\s+/g, ' ');
    if (!raw) return '';
    const words = raw.split(' ');
    // Si los últimos 1..3 tokens repiten exactamente los primeros 1..3 tokens (ej. "ROCHA HERNANDEZ MA SOCORRO ROCHA HERNANDEZ")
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

    return {
      ...p,
      nombreCompleto: nomCompleto,
      enfermeraId: idEnfermera,
      enfermeraNombre: enf?.nombre_completo || `Enfermera #${idEnfermera}`,
      enfermeraZona: enf?.zona || p.zonaTrabajo || p.zona_trabajo || 'Zona asignada',
      programa: p.programa || 'PAM',
      estatus: p.estatus || 'PENDIENTE',
      lat: p.lat ? Number(p.lat) : 0,
      lng: p.lng ? Number(p.lng) : 0,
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

  private readonly INCIDENCIAS_ESTADOS_KEY = 'cuidalia_incidencias_estados_v1';
  private incidenciasPendientesSubject = new BehaviorSubject<number>(0);

  public getIncidenciasPendientesCount(): Observable<number> {
    return this.incidenciasPendientesSubject.asObservable();
  }

  private emitirConteoIncidenciasPendientes(lista: IncidenciaEnlace[] | null): void {
    if (!Array.isArray(lista)) {
      this.incidenciasPendientesSubject.next(0);
      return;
    }
    const recibidas = lista.filter(i => {
      const est = (i.estado || '').toLowerCase();
      return !i.resuelta && est !== 'resuelta' && est !== 'en proceso' && est !== 'en_proceso';
    }).length;
    this.incidenciasPendientesSubject.next(recibidas);
  }

  private leerEstadosIncidenciasLocales(): Record<string, string> {
    try {
      const raw = localStorage.getItem(this.INCIDENCIAS_ESTADOS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  private guardarEstadoIncidenciaLocal(id: number, nuevoEstado: string): void {
    try {
      const mapa = this.leerEstadosIncidenciasLocales();
      mapa[String(id)] = nuevoEstado;
      localStorage.setItem(this.INCIDENCIAS_ESTADOS_KEY, JSON.stringify(mapa));
    } catch {}
  }

  public actualizarEstadoIncidencia(id: number, nuevoEstado: string): Observable<any> {
    const resuelta = nuevoEstado === 'resuelta';

    // Persistir inmediatamente en caché y localStorage para conservar el movimiento entre vistas y recargas
    this.guardarEstadoIncidenciaLocal(id, nuevoEstado);
    if (this.cacheIncidencias) {
      const item = this.cacheIncidencias.find(i => i.id === id);
      if (item) {
        item.estado = nuevoEstado;
        item.resuelta = resuelta;
      }
      this.emitirConteoIncidenciasPendientes(this.cacheIncidencias);
    }

    return this.http.patch(`${this.apiUrl}/incidencias/${id}`, {
      estado: nuevoEstado,
      resuelta: resuelta
    }).pipe(
      catchError(() => of({ ok: true, local: true, id, estado: nuevoEstado, resuelta }))
    );
  }

  /**
   * Exporta un libro Excel (.xlsx) completo con TODAS las enfermeras y TODOS sus pacientes
   * del Distrito (Hoja 1: Padrón Completo Pacientes, Hoja 2: Resumen Enfermeras, Hoja 3: Resumen por ZS),
   * con selector opcional por ZS o por Pendientes/Incidencias.
   */
  public async exportarPadronMaestroCompletoExcel(preguntarFiltro: boolean = true): Promise<{ totalEnfermeras: number; totalPacientes: number }> {
    let filtroSeleccionado: 'todo' | 'zs5' | 'zs6' | 'pendientes_incidencias' = 'todo';

    if (preguntarFiltro) {
      const { value, isConfirmed } = await Swal.fire({
        title: 'Exportar Padrón Maestro en Excel',
        text: 'Elige el alcance del archivo que deseas descargar:',
        input: 'select',
        inputOptions: {
          todo: 'Todo el Distrito (Todas las ZS y todos los pacientes)',
          zs5: 'Solo Zona de Supervisión 5 (ZS 5)',
          zs6: 'Solo Zona de Supervisión 6 (ZS 6)',
          pendientes_incidencias: 'Solo Pendientes e Incidencias (Todo el Distrito)'
        },
        inputValue: 'todo',
        showCancelButton: true,
        confirmButtonText: 'Descargar Excel',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#059669',
        cancelButtonColor: '#64748B'
      });
      if (!isConfirmed || !value) {
        return { totalEnfermeras: 0, totalPacientes: 0 };
      }
      filtroSeleccionado = value;
    }

    const enfermerasTodas = await firstValueFrom(this.getEnfermeras());
    const enfermeras = enfermerasTodas.filter((enf) => {
      if (filtroSeleccionado === 'zs5') return String(enf.zs) === '5';
      if (filtroSeleccionado === 'zs6') return String(enf.zs) === '6';
      return true;
    });
    let notasMap: Record<string, string> = {};
    let prioritariosSet = new Set<string>();
    try {
      const rawNotas = localStorage.getItem('cuidalia_notas_supervision');
      if (rawNotas) notasMap = JSON.parse(rawNotas) || {};
      const rawPrio = localStorage.getItem('cuidalia_pacientes_prioritarios');
      if (rawPrio) {
        const arr = JSON.parse(rawPrio);
        if (Array.isArray(arr)) prioritariosSet = new Set(arr.map(String));
      }
    } catch {}

    const listasPorEnf: { enf: EnfermeraResumen; pacientes: any[] }[] = [];
    const batchSize = 10;
    for (let start = 0; start < enfermeras.length; start += batchSize) {
      const batch = enfermeras.slice(start, start + batchSize);
      const batchRes = await Promise.all(
        batch.map(async (enf) => {
          let backendPacientes: any[] = [];
          try {
            backendPacientes = await firstValueFrom(
              this.getPacientesPorEnfermera(enf.id).pipe(
                timeout(8000),
                catchError(() => of([]))
              )
            );
          } catch {
            backendPacientes = [];
          }

          let offlinePacientes: any[] = [];
          try {
            const rawOffline = await cargarPacientesOfflinePorId(enf.id);
            if (Array.isArray(rawOffline) && rawOffline.length > 0) {
              offlinePacientes = this.aplicarAuditoriaPacientes(rawOffline).map((p) => this.formatearPaciente(p, enf.id));
            }
          } catch {
            offlinePacientes = [];
          }

          // Combinar backend + respaldo offline sin duplicar por ID o nombreCompleto
          const mapa = new Map<string, any>();
          for (const p of offlinePacientes) {
            const k = p.id !== undefined && p.id !== null && p.id !== ''
              ? `id:${p.id}`
              : `nom:${(p.nombreCompleto || p.nombre || '').toUpperCase().trim()}`;
            mapa.set(k, p);
          }
          for (const p of (backendPacientes || [])) {
            const k = p.id !== undefined && p.id !== null && p.id !== ''
              ? `id:${p.id}`
              : `nom:${(p.nombreCompleto || p.nombre || '').toUpperCase().trim()}`;
            mapa.set(k, p);
          }

          const combinados = this.aplicarAuditoriaPacientes(Array.from(mapa.values()));
          if (combinados.length > 0) {
            this.cachePacientesPorEnfermera.set(enf.id, combinados);
          }
          return { enf, pacientes: combinados };
        })
      );
      listasPorEnf.push(...batchRes);
    }

    const resumenEnfermeras: Record<string, any>[] = [];
    const padronCompleto: Record<string, any>[] = [];
    const zsMap = new Map<string, { enfermeras: number; total: number; visitados: number; pendientes: number; incidencias: number; rechazos: number; cambios: number; finados: number }>();

    let globalIdx = 0;

    for (let i = 0; i < listasPorEnf.length; i++) {
      const { enf, pacientes } = listasPorEnf[i];
      let visitados = 0;
      let pendientes = 0;
      let incidencias = 0;
      let rechazos = 0;
      let cambios = 0;
      let finados = 0;

      for (const p of pacientes) {
        const est = (p.estatus || 'PENDIENTE').toUpperCase();
        if (filtroSeleccionado === 'pendientes_incidencias') {
          const esPendOInc = est === 'PENDIENTE' || est === 'INCIDENCIA' || (!p.finado && est !== 'VISITADO' && est !== 'COMPLETADO' && est !== 'RECHAZO' && est !== 'CAMBIO DE DOMICILIO' && est !== 'CAMBIO_DOMICILIO');
          if (!esPendOInc) continue;
        }
        if (p.finado || est === 'FINADO') finados++;
        else if (est === 'VISITADO' || est === 'COMPLETADO') visitados++;
        else if (est === 'INCIDENCIA') incidencias++;
        else if (est === 'RECHAZO') rechazos++;
        else if (est === 'CAMBIO DE DOMICILIO' || est === 'CAMBIO_DOMICILIO') cambios++;
        else pendientes++;

        globalIdx++;
        const dir = descomponerDireccion(p);
        const latNum = Number(p.lat);
        const lngNum = Number(p.lng);
        const tieneCoords = !isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0;
        const pidKey = String(p.id ?? `${enf.id}_${globalIdx}`);

        padronCompleto.push({
          'No. Global': globalIdx,
          'ID Enfermera': enf.id,
          'Enfermera Asignada': enf.nombre_completo,
          'Zona Territorial': enf.zona || p.zonaTrabajo || '',
          'Zona Supervisión (ZS)': enf.zs ? `ZS ${enf.zs}` : '',
          'ID Paciente': p.id || '',
          'No. Padrón': p.numero || '',
          'Nombre Completo': p.nombreCompleto || p.nombre || '',
          'Programa': p.programa || 'PAM',
          'Estatus de Visita': est,
          'Número de Visita': p.numeroVisita || p.numVisita || '',
          'Finado': p.finado ? 'SÍ' : 'NO',
          'Fecha Visita': p.fechaVisita || '',
          'Teléfono': p.telefono || 'Sin registro',
          'Teléfono Celular': p.telefonoCelular || '',
          'Teléfono Fijo': p.telefonoFijo || '',
          'CURP': p.curp || '',
          'Calle': dir.calle || p.calle || '',
          'Número Exterior': dir.numero || p.numeroExterior || '',
          'Colonia': dir.colonia || p.colonia || '',
          'Código Postal': dir.codigoPostal || p.codigoPostal || '',
          'Municipio': p.municipio || 'LEON, GUANAJUATO',
          'Dirección Completa': p.direccion || '',
          'Referencias': dir.referencias || p.referencias || '',
          'Georreferenciado': tieneCoords ? 'EN MAPA' : 'SIN UBICACIÓN GPS',
          'Latitud': tieneCoords ? latNum : '',
          'Longitud': tieneCoords ? lngNum : '',
          'Coordenadas GPS': tieneCoords ? `${latNum}, ${lngNum}` : 'No disponible',
          'Discapacidad Motriz': p.discapacidadMotriz ? 'SÍ' : 'NO',
          'Discapacidad Visual': p.discapacidadVisual ? 'SÍ' : 'NO',
          'Discapacidad Auditiva': p.discapacidadAuditiva ? 'SÍ' : 'NO',
          'Discapacidad Intelectual': p.discapacidadIntelectual ? 'SÍ' : 'NO',
          'Discapacidad Psicosocial': p.discapacidadPsicosocial ? 'SÍ' : 'NO',
          'Prioritario Enlace': prioritariosSet.has(pidKey) ? 'SÍ' : 'NO',
          'Nota Supervisión': notasMap[pidKey] || ''
        });
      }

      const total = pacientes.length;
      const pct = total > 0 ? Math.round((visitados / total) * 1000) / 10 : 0;

      resumenEnfermeras.push({
        'No.': i + 1,
        'ID Enfermera': enf.id,
        'ID Interno': enf.id_interno || '',
        'Nombre Completo': enf.nombre_completo,
        'Zona Territorial': enf.zona || '',
        'Zona Supervisión (ZS)': enf.zs ? `ZS ${enf.zs}` : '',
        'Región': enf.region || 'LEON',
        'Distrito': enf.distrito || 'DISTRITO 03',
        'Nivel Académico': enf.nivel_academico || '',
        'Teléfono': enf.telefono || '',
        'CURP': enf.curp || '',
        'No. Cédula': enf.no_cedula || '',
        'Total Pacientes': total,
        'Visitados': visitados,
        'Pendientes': pendientes,
        'Incidencias': incidencias,
        'Rechazos': rechazos,
        'Cambios Domicilio': cambios,
        'Finados': finados,
        '% Avance': `${pct}%`,
        'Meta Diaria': enf.metaDiaria || 15,
        'Visitas Hoy': enf.visitasHoy || 0
      });

      const zsKey = enf.zs ? `ZS ${enf.zs}` : 'Sin ZS';
      const zsAcc = zsMap.get(zsKey) || { enfermeras: 0, total: 0, visitados: 0, pendientes: 0, incidencias: 0, rechazos: 0, cambios: 0, finados: 0 };
      zsAcc.enfermeras++;
      zsAcc.total += total;
      zsAcc.visitados += visitados;
      zsAcc.pendientes += pendientes;
      zsAcc.incidencias += incidencias;
      zsAcc.rechazos += rechazos;
      zsAcc.cambios += cambios;
      zsAcc.finados += finados;
      zsMap.set(zsKey, zsAcc);
    }

    const resumenZs = Array.from(zsMap.entries()).map(([zs, d]) => ({
      'Zona Supervisión': zs,
      'Total Enfermeras': d.enfermeras,
      'Total Pacientes': d.total,
      'Visitados': d.visitados,
      'Pendientes': d.pendientes,
      'Incidencias': d.incidencias,
      'Rechazos': d.rechazos,
      'Cambios Domicilio': d.cambios,
      'Finados': d.finados,
      '% Avance': d.total > 0 ? `${Math.round((d.visitados / d.total) * 1000) / 10}%` : '0%'
    }));

    const nombreArchivoBase =
      filtroSeleccionado === 'zs5'
        ? 'Padron_Maestro_ZS5_Distrito03'
        : filtroSeleccionado === 'zs6'
          ? 'Padron_Maestro_ZS6_Distrito03'
          : filtroSeleccionado === 'pendientes_incidencias'
            ? 'Padron_Pendientes_Incidencias_Distrito03'
            : 'Padron_Maestro_Completo_Distrito03';

    exportarMultiHojaAExcelProfesional(
      [
        { nombre: 'Padrón Completo Pacientes', datos: padronCompleto },
        { nombre: 'Resumen Enfermeras', datos: resumenEnfermeras },
        { nombre: 'Resumen por ZS', datos: resumenZs }
      ],
      nombreArchivoBase
    );

    return { totalEnfermeras: resumenEnfermeras.length, totalPacientes: padronCompleto.length };
  }

  public limpiarCache() {
    this.cacheEnfermeras = null;
    this.cachePacientesPorEnfermera.clear();
    this.cacheIncidencias = null;
  }
}

