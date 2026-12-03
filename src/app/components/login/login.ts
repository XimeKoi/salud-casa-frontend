import { PACIENTES_ADRIANA_XIMENA_DEFAULT } from '../../data/pacientes-adriana-ximena';
import { PACIENTES_DANIEL_RETANA_DEFAULT } from '../../data/pacientes-daniel-retana';
import { PACIENTES_JUAN_LOPEZ_DEFAULT } from '../../data/pacientes-juan-lopez';
import { PACIENTES_MONICA_MAGALLANES_DEFAULT } from '../../data/pacientes-monica-magallanes';
import { PACIENTES_REYNA_GOMEZ_DEFAULT } from '../../data/pacientes-reyna-gomez';
import { PACIENTES_ANA_GABRIELA_DEFAULT } from '../../data/pacientes-ana-gabriela';
import { PACIENTES_BRENDA_PEREZ_DEFAULT } from '../../data/pacientes-brenda-perez';
import { PACIENTES_SOLEDAD_MONTES_DEFAULT } from '../../data/pacientes-soledad-montes';
import { PACIENTES_XITLALI_DEFAULT } from '../../data/pacientes-xitlali';
import { PACIENTES_CECILIA_GODINEZ_DEFAULT } from '../../data/pacientes-cecilia-godinez';
import { PACIENTES_MARIA_MILAGROS_DEFAULT } from '../../data/pacientes-maria-milagros';
import { PACIENTES_MARIA_MARTINEZ_DEFAULT } from '../../data/pacientes-maria-martinez';
import { PACIENTES_BRENDA_MUNOZ_DEFAULT } from '../../data/pacientes-brenda-munoz';
import { PACIENTES_BEATRIZ_GALVAN_DEFAULT } from '../../data/pacientes-beatriz-galvan';
import { PACIENTES_ALEJANDRA_GARCIA_DEFAULT } from '../../data/pacientes-alejandra-garcia';
import { PACIENTES_JESSICA_ANDRADE_DEFAULT } from '../../data/pacientes-jessica-andrade';
import { PACIENTES_GLORIA_GONZALEZ_DEFAULT } from '../../data/pacientes-gloria-gonzalez';
import { PACIENTES_ARACELI_HERNANDEZ_DEFAULT } from '../../data/pacientes-araceli-hernandez';
import { PACIENTES_CLAUDIA_SOLIS_DEFAULT } from '../../data/pacientes-claudia-solis';
import { PACIENTES_CLAUDIA_RESENDIZ_DEFAULT } from '../../data/pacientes-claudia-resendiz';
import { PACIENTES_BRENDA_BECERRA_DEFAULT } from '../../data/pacientes-brenda-becerra';
import { PACIENTES_MARIA_BECERRA_DEFAULT } from '../../data/pacientes-maria-becerra';
import { PACIENTES_YOLANDA_TORRES_DEFAULT } from '../../data/pacientes-yolanda-torres';
import { PACIENTES_CLAUDIA_JIMENEZ_DEFAULT } from '../../data/pacientes-claudia-jimenez';
import { PACIENTES_KARINA_PEDROZA_DEFAULT } from '../../data/pacientes-karina-pedroza';
import { PACIENTES_MARIANA_ROSAS_DEFAULT } from '../../data/pacientes-mariana-rosas';
import { PACIENTES_JOSE_CASTILLO_DEFAULT } from '../../data/pacientes-jose-castillo';
import { PACIENTES_CHRISTIAN_MARTINEZ_DEFAULT } from '../../data/pacientes-christian-martinez';
import { PACIENTES_CAROLINA_MUNOZ_DEFAULT } from '../../data/pacientes-carolina-munoz';
import { PACIENTES_JAQUELINE_LEDEZMA_DEFAULT } from '../../data/pacientes-jaqueline-ledezma';
import { PACIENTES_CRISTINA_MARTINEZ_DEFAULT } from '../../data/pacientes-cristina-martinez';
import { PACIENTES_ROSARIO_RAMIREZ_DEFAULT } from '../../data/pacientes-rosario-ramirez';
import { PACIENTES_ELVIA_ANDREA_DEFAULT } from '../../data/pacientes-elvia-andrea';
import { PACIENTES_LAURA_ELENA_DEFAULT } from '../../data/pacientes-laura-elena';
import { PACIENTES_SILVIA_MARTINEZ_DEFAULT } from '../../data/pacientes-silvia-martinez';
import { PACIENTES_GUADALUPE_PERALES_DEFAULT } from '../../data/pacientes-guadalupe-perales';
import { PACIENTES_LAURA_MONJARAZ_DEFAULT } from '../../data/pacientes-laura-monjaraz';
import { PACIENTES_ULISES_DEFAULT } from '../../data/pacientes-ulises';
import { PACIENTES_GUILLERMO_DEFAULT } from '../../data/pacientes-guillermo';
import { PACIENTES_DULCE_DEFAULT } from '../../data/pacientes-dulce';
import { PACIENTES_BEATRIZ_DEFAULT } from '../../data/pacientes-beatriz';
import { PACIENTES_FATIMA_DEFAULT } from '../../data/pacientes-fatima';
import { PACIENTES_YOLANDA_DEFAULT } from '../../data/pacientes-yolanda';
import { PACIENTES_MARISOL_DEFAULT } from '../../data/pacientes-marisol';
import { PACIENTES_JOSEFINA_DEFAULT } from '../../data/pacientes-josefina';
import { PACIENTES_SUSANA_DEFAULT } from '../../data/pacientes-susana';
import { PACIENTES_NORMA_DEFAULT } from '../../data/pacientes-norma';
import { PACIENTES_ROSARIO_DEFAULT } from '../../data/pacientes-rosario';
import { PACIENTES_LUIS_DEFAULT } from '../../data/pacientes-luis';
import { PACIENTES_GLORIA_DEFAULT } from '../../data/pacientes-gloria';
import { PACIENTES_YATANA_DEFAULT } from '../../data/pacientes-yatana';
// src/app/components/login/login.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { retry } from 'rxjs';
import Swal from 'sweetalert2';
import { AppState } from '../../store/app.state';
import * as AppActions from '../../store/app.actions';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent implements OnInit {
  // ============================================
  // PROPIEDADES DEL FORMULARIO
  // ============================================
  username: string = '';
  password: string = '';
  errorMsg: string = '';
  loading: boolean = false;

  showPassword: boolean = false;
  rememberMe: boolean = false;

  // PWA Instalación
  deferredPrompt: any = null;
  canInstallPwa: boolean = false;
  isIos: boolean = false;
  isStandalone: boolean = false;

  private apiUrl = environment.apiUrl;

  constructor(
    private router: Router,
    private store: Store<{ app: AppState }>,
    private http: HttpClient
  ) {
    console.log('🌍 [Login] API URL:', this.apiUrl);
  }

  ngOnInit(): void {
    if (typeof document !== 'undefined') {
      document.body.classList.remove('theme-distrital');
    }
    // Detectar si la app ya está instalada / corriendo como PWA standalone
    if (typeof window !== 'undefined') {
      this.isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;

      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIpadDesktop = navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
      this.isIos = (/iphone|ipad|ipod/.test(userAgent) || isIpadDesktop) && !(window as any).MSStream;

      window.addEventListener('appinstalled', () => {
        this.canInstallPwa = false;
        this.deferredPrompt = null;
        this.isStandalone = true;
      });
    }
  }

  // ============================================
  // INSTALACIÓN DIRECTA DE LA PWA
  // ============================================
  instalarPwa(): void {
    const promptEvent = this.deferredPrompt || (window as any).__cuidaliaInstallPrompt;
    const ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '').toLowerCase();
    const esNavegadorInterno = /whatsapp|fban|fbav|instagram|line|messenger/.test(ua);

    if (promptEvent) {
      promptEvent.prompt();
      promptEvent.userChoice.then((choiceResult: any) => {
        if (choiceResult && choiceResult.outcome === 'accepted') {
          console.log('✅ El usuario aceptó instalar Cuidalia');
          this.canInstallPwa = false;
        }
        this.deferredPrompt = null;
        (window as any).__cuidaliaInstallPrompt = null;
      });
    } else if (esNavegadorInterno) {
      Swal.fire({
        title: '📲 Abre el enlace en Chrome o Safari',
        html: `
          <div style="text-align: left; font-size: 13.5px; line-height: 1.6; color: #333;">
            <p>Abriste este enlace dentro de WhatsApp o redes sociales. Para instalar <b>Cuidalia</b>:</p>
            <ol style="padding-left: 20px; margin-top: 10px;">
              <li>Toca los <b>3 puntos (⋮)</b> o el ícono de navegador arriba a la derecha.</li>
              <li>Selecciona <b>"Abrir en Chrome"</b> (Android / Tablet) o <b>"Abrir en Safari"</b> (iPhone / iPad).</li>
              <li>Presiona de nuevo <b>"Instalar App en Celular o Tablet"</b>.</li>
            </ol>
          </div>
        `,
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#7A192B'
      });
    } else if (this.isIos) {
      const esNavegadorNoSafariIos = /crios|fxios|edgios|opios/.test(ua);
      Swal.fire({
        title: '📲 Instalar en iPhone o iPad',
        html: esNavegadorNoSafariIos ? `
          <div style="text-align: left; font-size: 13.5px; line-height: 1.6; color: #333;">
            <p>En iPhone/iPad, <b>Apple solo permite instalar apps desde Safari</b> (estás en otro navegador como Chrome).</p>
            <ol style="padding-left: 20px; margin-top: 10px;">
              <li>Copia este enlace y ábrelo en <b>Safari</b> (o toca <b>Compartir</b> <i class="fas fa-arrow-up-from-bracket" style="color: #007aff;"></i> en la barra superior).</li>
              <li>Toca <b>Compartir</b> <i class="fas fa-arrow-up-from-bracket" style="color: #007aff;"></i> abajo al centro.</li>
              <li>Desliza y selecciona <b>"Agregar a inicio"</b> ➕ → <b>"Agregar"</b>.</li>
            </ol>
            <p style="margin-top: 10px; font-size: 12px; color: #666;">¡Listo! Se guardará el ícono de Cuidalia en tu pantalla principal a pantalla completa.</p>
          </div>
        ` : `
          <div style="text-align: left; font-size: 13.5px; line-height: 1.6; color: #333;">
            <p>En iPhone/iPad Apple no permite descarga automática con botón; se instala directo desde <b>Safari</b> en 3 pasos:</p>
            <ol style="padding-left: 20px; margin-top: 10px;">
              <li>Toca el botón <b>Compartir</b> <i class="fas fa-arrow-up-from-bracket" style="color: #007aff;"></i> (barra inferior en iPhone o superior en iPad).</li>
              <li>Desliza hacia abajo y presiona <b>"Agregar a inicio"</b> ➕.</li>
              <li>Toca <b>"Agregar"</b> arriba a la derecha.</li>
            </ol>
            <p style="margin-top: 10px; font-size: 12px; color: #666;">¡Listo! Aparecerá el ícono de Cuidalia como cualquier otra app y funcionará sin internet.</p>
          </div>
        `,
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#7A192B'
      });
    } else {
      Swal.fire({
        title: '📲 Instalar en Celular, Tablet o PC',
        html: `
          <div style="text-align: left; font-size: 13.5px; line-height: 1.6; color: #333;">
            <p>Para instalar <b>Cuidalia</b> directamente desde Google Chrome o Edge:</p>
            <ol style="padding-left: 20px; margin-top: 10px;">
              <li>Toca el menú del navegador (los <b>3 puntos ⋮</b> arriba a la derecha).</li>
              <li>Selecciona <b>"Instalar aplicación"</b> o <b>"Agregar a la pantalla principal"</b>.</li>
              <li>Presiona <b>"Instalar"</b>.</li>
            </ol>
            <p style="margin-top: 10px; font-size: 12px; color: #666;">No ocupa espacio de tienda (Play Store / App Store) y se actualiza sola cada vez que haya mejoras.</p>
          </div>
        `,
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#7A192B'
      });
    }
  }

  // ============================================
  // MÉTODO PRINCIPAL DE LOGIN
  // ============================================
  login() {
    const usuarioLimpio = (this.username || '').trim();
    const passwordLimpio = (this.password || '').trim();

    if (!usuarioLimpio || !passwordLimpio) {
      this.errorMsg = 'Ingrese su usuario / CURP y contraseña';
      return;
    }

    // ========================================================
    // ACCESO OFICIAL: JEFE / COORDINADOR DISTRITAL (RAFAEL GOMEZ MORENO)
    // ========================================================
    const usuarioUpper = usuarioLimpio.toUpperCase();
    const esCuentaDistrital = [
      'RAFAEL.GOMEZ',
      'RAFAEL GOMEZ',
      'RAFAEL GOMEZ MORENO',
      'RAFAEL.GOMEZ.MORENO',
      'DISTRITAL',
      'DISTRITAL3',
      'DISTRITAL03',
      'GOMR980827HHGMRF06'
    ].includes(usuarioUpper);

    if (esCuentaDistrital) {
      const passwordsDistritalValidas = ['Distrital2026', 'distrital2026', 'DISTRITAL2026', 'Rafael2026', 'GOMR980827HHGMRF06'];
      if (!passwordsDistritalValidas.includes(passwordLimpio)) {
        this.errorMsg = 'Contraseña incorrecta para la cuenta de Jefe Distrital';
        return;
      }

      if (this.rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
      }

      this.iniciarSesionDistrital();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    const usuarioParaApi = usuarioLimpio.includes('_') ? usuarioLimpio.replace(/\s+/g, '') : usuarioLimpio;
    this.http.post(`${this.apiUrl}/auth/login`, {
      usuario: usuarioParaApi,
      password: passwordLimpio
    }).pipe(
      retry({ count: 2, delay: 1500 })
    ).subscribe({
      next: (response: any) => {
        this.loading = false;

        if (response.success) {
          const userData = response.user;

          console.log('✅ Login exitoso:', userData);
          console.log('📌 Recordar sesión:', this.rememberMe);

          if (this.rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          } else {
            localStorage.removeItem('rememberMe');
          }

          this.store.dispatch(AppActions.loginSuccess({
            user: { username: userData.username },
            role: userData.role,
            userData: userData
          }));

          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', userData.role);
          localStorage.setItem('userData', JSON.stringify(userData));

          if (userData.role === 'distrital') {
            this.router.navigate(['/distrital/dashboard']);
          } else if (userData.role === 'enlace') {
            this.router.navigate(['/enlace/dashboard']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        } else {
          const msgLower = String(response.message || '').toLowerCase();
          if (msgLower.includes('no encontrado') || msgLower.includes('not found') || msgLower.includes('no existe')) {
            this.manejarFallbackLocal(usuarioLimpio, { status: 404, error: { message: response.message } });
            return;
          }
          this.errorMsg = response.message || 'CURP o contraseña incorrectos';
        }
      },
      error: (err) => {
        this.loading = false;
        console.warn('⚠️ Error de conexión con el servidor, verificando sesión local offline...', err);
        this.manejarFallbackLocal(usuarioLimpio, err);
      }
    });
  }

  private iniciarSesionDistrital(): void {
    const distritalUser = {
      id: 2,
      id_usuario: 2,
      id_personal_enfermeria: 2,
      id_interno: 'DIST-03-001',
      idInterno: 'DIST-03-001',
      username: 'rafael.gomez',
      nombre: 'RAFAEL',
      apellidoPaterno: 'GOMEZ',
      apellidoMaterno: 'MORENO',
      apellidos: 'GOMEZ MORENO',
      nombreCompleto: 'RAFAEL GOMEZ MORENO',
      nombre_completo: 'RAFAEL GOMEZ MORENO',
      cargo: 'Jefe / Coordinador Distrital',
      nivelAcademico: 'COORDINADOR DISTRITAL DE SALUD',
      nivel_academico: 'COORDINADOR DISTRITAL DE SALUD',
      noCedula: 'DIR-D03-GTO-2026',
      no_cedula: 'DIR-D03-GTO-2026',
      curp: 'GOMR980827HHGMRF06',
      rfc: 'GOMR980827EA8',
      role: 'distrital',
      rol: 'distrital',
      distrito: 'DISTRITO 03',
      region: '5-LEON',
      municipio: 'LEÓN',
      entidad: 'GUANAJUATO',
      zona: 'DISTRITO 03 LEÓN (COBERTURA GENERAL)',
      zs: 'TODAS',
      telefono: '4791103945',
      telefonoPrincipal: '4791103945',
      supervisa: ['enlace', 'enfermeras']
    };

    this.store.dispatch(AppActions.loginSuccess({
      user: { username: distritalUser.username },
      role: distritalUser.role,
      userData: distritalUser
    }));

    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('rol', distritalUser.role);
    localStorage.setItem('user_role', distritalUser.role);
    localStorage.setItem('usuario', JSON.stringify(distritalUser));
    localStorage.setItem('userData', JSON.stringify(distritalUser));
    sessionStorage.setItem('rol', distritalUser.role);
    if (typeof document !== 'undefined') {
      document.body.classList.add('theme-distrital');
    }

    Swal.fire({
      icon: 'success',
      title: 'Bienvenido RAFAEL GOMEZ MORENO',
      text: 'Acceso autorizado — Jefatura y Coordinación Distrital (Distrito 03 León)',
      timer: 2200,
      showConfirmButton: false,
      confirmButtonColor: '#691C32'
    });

    this.router.navigate(['/distrital/dashboard']);
  }

  private manejarFallbackLocal(usuarioLimpio: string, err: any): void {

        // ⭐ MODO OFFLINE: Si no hay internet, verificar si el usuario ya inició sesión previamente
        try {
          const userStr = localStorage.getItem('userData');
          if (userStr) {
            const cachedUser = JSON.parse(userStr);
            const matchCurp = (cachedUser.curp || '').toUpperCase() === usuarioLimpio.toUpperCase();
            const matchUser = (cachedUser.username || '').toUpperCase() === usuarioLimpio.toUpperCase();

            if (matchCurp || matchUser) {
              console.log('📶 [Login Offline] Autenticación local offline exitosa:', cachedUser);
              this.store.dispatch(AppActions.loginSuccess({
                user: { username: cachedUser.username },
                role: cachedUser.role,
                userData: cachedUser
              }));
              localStorage.setItem('isAuthenticated', 'true');

              Swal.fire({
                icon: 'info',
                title: 'Modo sin conexión activado',
                text: 'Ingresaste a Cuidalia con tus datos guardados en este dispositivo.',
                timer: 2600,
                showConfirmButton: false,
                confirmButtonColor: '#7A192B'
              });

              if (cachedUser.role === 'distrital') {
                this.router.navigate(['/distrital/dashboard']);
              } else if (cachedUser.role === 'enlace') {
                this.router.navigate(['/enlace/dashboard']);
              } else {
                this.router.navigate(['/dashboard']);
              }
              return;
            }
          }
        } catch (e) {
          console.error('Error en validación offline:', e);
        }


        // ========================================================
        // ACCESOS DIRECTOS / OFFLINE PARA PERSONAL DE ENFERMERÍA Y ENLACE
        // ========================================================
        const userUpper = usuarioLimpio.toUpperCase();

        // 0. ENLACE OPERATIVO (ALMA BEATRIZ MONTIEL MORENO)
        const esEnlaceUser = ['ENLACE', 'ENLACE3', 'SUPERVISOR', 'ALMA BEATRIZ', 'MONTIEL'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esEnlaceUser) {
          const enlaceUser = {
            id: 999,
            id_usuario: 999,
            id_personal_enfermeria: 999,
            username: 'enlace3',
            nombre: 'ALMA BEATRIZ',
            apellidos: 'MONTIEL MORENO',
            nombreCompleto: 'ALMA BEATRIZ MONTIEL MORENO',
            curp: 'MOMA850315MGTNLN01',
            role: 'enlace',
            rol: 'enlace',
            distrito: 'DISTRITO 03',
            region: 'LEON',
            telefono: '4772763103'
          };
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: enlaceUser.username },
            role: enlaceUser.role,
            userData: enlaceUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', enlaceUser.role);
          localStorage.setItem('usuario', JSON.stringify(enlaceUser));
          localStorage.setItem('userData', JSON.stringify(enlaceUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida ALMA BEATRIZ MONTIEL MORENO',
            text: 'Acceso autorizado - Supervisión Enlace Distrito 03 León',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/enlace/dashboard']);
          return;
        }

        // 1. YATANA JOSELIN GOMEZ MEDINA (ID: 7)
        const esYatana = ['YATANA', 'GOMY921013MGTMDTA4', 'GOMY051013MGTMDTA6', '67010', 'YATANA.GOMEZ', 'YATANA JOSELIN GOMEZ MEDINA', "11020_LEON_232", "11 LEON 232"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esYatana) {
          const yatanaUser = {
            id: 7,
            id_usuario: 22,
            id_personal_enfermeria: 7,
            username: 'yatana.gomez',
            nombre: 'YATANA JOSELIN',
            apellidos: 'GOMEZ MEDINA',
            nombreCompleto: 'YATANA JOSELIN GOMEZ MEDINA',
            curp: 'GOMY921013MGTMDTA4',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 232',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '67010',
            telefono: '4772895695',
            no_cedula: '14460592',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_7', JSON.stringify(PACIENTES_YATANA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_7', JSON.stringify(PACIENTES_YATANA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: yatanaUser.username },
            role: yatanaUser.role,
            userData: yatanaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', yatanaUser.role);
          localStorage.setItem('userData', JSON.stringify(yatanaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Yatana Joselin',
            text: 'Acceso autorizado - Zona 11 LEON 232 (666 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 2. GLORIA MARIA HILARIA TORRES RAMIREZ (ID: 39)
        const esGloria = ['GLORIA', 'TORG830114MGTRML00', '4023', '11020_LEON_70', 'GLORIA.TORRES', 'GLORIA_TORRES', 'GLORIA MARIA HILARIA TORRES', 'GLORIA MARIA HILARIA TORRES RAMIREZ', 'HILARIA'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esGloria) {
          const gloriaUser = {
            id: 39,
            id_usuario: 203,
            id_personal_enfermeria: 39,
            username: 'gloria.torres',
            nombre: 'GLORIA MARIA HILARIA',
            apellidos: 'TORRES RAMIREZ',
            nombreCompleto: 'GLORIA MARIA HILARIA TORRES RAMIREZ',
            curp: 'TORG830114MGTRML00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 70',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '4023',
            telefono: '4776789012',
            no_cedula: '12345678',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_39', JSON.stringify(PACIENTES_GLORIA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_39', JSON.stringify(PACIENTES_GLORIA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: gloriaUser.username },
            role: gloriaUser.role,
            userData: gloriaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', gloriaUser.role);
          localStorage.setItem('userData', JSON.stringify(gloriaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Gloria María Hilaria',
            text: 'Acceso autorizado - Zona 11 LEON 70 (477 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 3. LUIS FERNANDO ORTEGA RAMIREZ (ID: 38)
        const esLuis = ['LUIS', 'OARL950212MGTMRN01', '4024', '11020_LEON_36', '11020_LEON_64', 'LUIS.ORTEGA', 'LUIS_ORTEGA', 'LUIS FERNANDO ORTEGA', 'LUIS FERNANDO ORTEGA RAMIREZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esLuis) {
          const luisUser = {
            id: 38,
            id_usuario: 204,
            id_personal_enfermeria: 38,
            username: '11020_LEON_36',
            nombre: 'LUIS FERNANDO',
            apellidos: 'ORTEGA RAMIREZ',
            nombreCompleto: 'LUIS FERNANDO ORTEGA RAMIREZ',
            curp: 'OARL950212MGTMRN01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 64',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '75789',
            telefono: '4771347368',
            no_cedula: '14696465',
            nivel_academico: 'TECNICO EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_38', JSON.stringify(PACIENTES_LUIS_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_38', JSON.stringify(PACIENTES_LUIS_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: luisUser.username },
            role: luisUser.role,
            userData: luisUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', luisUser.role);
          localStorage.setItem('userData', JSON.stringify(luisUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido Luis Fernando',
            text: 'Acceso autorizado - Zona 11 LEON 64 (472 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 4. MARIA DEL ROSARIO OLIVARES ALVAREZ (ID: 54)
        const esRosario = ['ROSARIO', 'OIAR890315MGTLRN02', '4025', '11020_LEON_32', '11020_LEON_ 32', '11020_LEON_29', 'ROSARIO.OLIVARES', 'ROSARIO_OLIVARES', 'MARIA DEL ROSARIO OLIVARES', 'MARIA DEL ROSARIO OLIVARES ALVAREZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esRosario) {
          const rosarioUser = {
            id: 54,
            id_usuario: 205,
            id_personal_enfermeria: 54,
            username: '11020_LEON_32',
            nombre: 'MARIA DEL ROSARIO',
            apellidos: 'OLIVARES ALVAREZ',
            nombreCompleto: 'MARIA DEL ROSARIO OLIVARES ALVAREZ',
            curp: 'OIAR890315MGTLRN02',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 29',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '4046',
            telefono: '4771531214',
            no_cedula: '8683344',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_54', JSON.stringify(PACIENTES_ROSARIO_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_54', JSON.stringify(PACIENTES_ROSARIO_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: rosarioUser.username },
            role: rosarioUser.role,
            userData: rosarioUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', rosarioUser.role);
          localStorage.setItem('userData', JSON.stringify(rosarioUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida María del Rosario',
            text: 'Acceso autorizado - Zona 11 LEON 29 (456 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 5. NORMA LIZETH ARAIZA FLORES (ID: 53)
        const esNorma = ['NORMA', 'ARAIZA', 'OAFD860611MGTRRN01', '77057', '11020_LEON_75', 'NORMA.ARAIZA', 'NORMA_ARAIZA', 'NORMA.FLORES', 'NORMA LIZETH ARAIZA FLORES'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esNorma) {
          const normaUser = {
            id: 53,
            id_usuario: 300,
            id_personal_enfermeria: 53,
            username: 'norma.araiza',
            nombre: 'NORMA LIZETH',
            apellidos: 'ARAIZA FLORES',
            nombreCompleto: 'NORMA LIZETH ARAIZA FLORES',
            curp: 'OAFD860611MGTRRN01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 75',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '77057',
            telefono: '4771234567',
            no_cedula: '45678901',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_53', JSON.stringify(PACIENTES_NORMA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_53', JSON.stringify(PACIENTES_NORMA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: normaUser.username },
            role: normaUser.role,
            userData: normaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', normaUser.role);
          localStorage.setItem('userData', JSON.stringify(normaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Norma Lizeth',
            text: 'Acceso autorizado - Zona 11 LEON 75 (583 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 6. SUSANA ALEJANDRA PADILLA MORAN (ID: 57)
        const esSusana = ['SUSANA', 'PADILLA', 'PAMS970409MGTDRS01', '159120', '11020_LEON_4', 'SUSANA.PADILLA', 'SUSANA_PADILLA', 'SUSANA.MORAN', 'SUSANA ALEJANDRA PADILLA MORAN', 'SUSANA ALEJANDRA', 'LEON4_SUSANA', '62A8A_SUSANA_ALEJANDRA_PADILLA_MORAN'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esSusana) {
          const susanaUser = {
            id: 57,
            id_usuario: 328,
            id_personal_enfermeria: 57,
            username: 'susana.padilla',
            nombre: 'SUSANA ALEJANDRA',
            apellidos: 'PADILLA MORAN',
            nombreCompleto: 'SUSANA ALEJANDRA PADILLA MORAN',
            curp: 'PAMS970409MGTDRS01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 4',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159120',
            telefono: '4771781515',
            no_cedula: '14744780',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_57', JSON.stringify(PACIENTES_SUSANA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_57', JSON.stringify(PACIENTES_SUSANA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: susanaUser.username },
            role: susanaUser.role,
            userData: susanaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', susanaUser.role);
          localStorage.setItem('userData', JSON.stringify(susanaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Susana Alejandra',
            text: 'Acceso autorizado - Zona 11 LEON 4 (581 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 7. JOSEFINA LOPEZ GOMEZ (ID: 56)
        const esJosefina = ['JOSEFINA', 'LOGJ730312MGTPMS05', '159141', '11020_LEON_37', 'JOSEFINA.LOPEZ', 'JOSEFINA_LOPEZ', 'JOSEFINA.GOMEZ', 'JOSEFINA LOPEZ GOMEZ', 'LEON37_JOSEFINA', '11D93_JOSEFINA_LOPEZ_GOMEZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esJosefina) {
          const josefinaUser = {
            id: 56,
            id_usuario: 321,
            id_personal_enfermeria: 56,
            username: 'josefina.lopez',
            nombre: 'JOSEFINA',
            apellidos: 'LOPEZ GOMEZ',
            nombreCompleto: 'JOSEFINA LOPEZ GOMEZ',
            curp: 'LOGJ730312MGTPMS05',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 37',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159141',
            telefono: '4778175495',
            no_cedula: '8683130',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_56', JSON.stringify(PACIENTES_JOSEFINA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_56', JSON.stringify(PACIENTES_JOSEFINA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: josefinaUser.username },
            role: josefinaUser.role,
            userData: josefinaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', josefinaUser.role);
          localStorage.setItem('userData', JSON.stringify(josefinaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Josefina López Gómez',
            text: 'Acceso autorizado - Zona 11 LEON 37 (390 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 8. MARISOL RODRIGUEZ GALINDO (ID: 52)
        const esMarisol = ['MARISOL', 'ROGM920116MGTDLR07', '4018', '11020_LEON_55', 'MARISOL.RODRIGUEZ', 'MARISOL_RODRIGUEZ', 'MARISOL.GALINDO', 'MARISOL RODRIGUEZ GALINDO', 'LEON55_MARISOL', 'FBA6A_MARISOL_RODRIGUEZ_GALINDO'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esMarisol) {
          const marisolUser = {
            id: 52,
            id_usuario: 294,
            id_personal_enfermeria: 52,
            username: 'marisol.rodriguez',
            nombre: 'MARISOL',
            apellidos: 'RODRIGUEZ GALINDO',
            nombreCompleto: 'MARISOL RODRIGUEZ GALINDO',
            curp: 'ROGM920116MGTDLR07',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 55',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '4018',
            telefono: '4775587826',
            no_cedula: '12794546',
            nivel_academico: 'TECNICO EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_52', JSON.stringify(PACIENTES_MARISOL_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_52', JSON.stringify(PACIENTES_MARISOL_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: marisolUser.username },
            role: marisolUser.role,
            userData: marisolUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', marisolUser.role);
          localStorage.setItem('userData', JSON.stringify(marisolUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Marisol Rodríguez Galindo',
            text: 'Acceso autorizado - Zona 11 LEON 55 (429 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 9. YOLANDA NORIEGA TAVARES (ID: 10)
        const esYolanda = ['YOLANDA', 'NOTY961223MGTRVL02', '159265', '11020_LEON_16', 'YOLANDA.NORIEGA', 'YOLANDA_NORIEGA', 'YOLANDA NORIEGA TAVARES', 'LEON16_YOLANDA', '48909_YOLANDA_NORIEGA'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esYolanda) {
          const yolandaUser = {
            id: 10,
            id_usuario: 32,
            id_personal_enfermeria: 10,
            username: 'yolanda.noriega',
            nombre: 'YOLANDA',
            apellidos: 'NORIEGA TAVARES',
            nombreCompleto: 'YOLANDA NORIEGA TAVARES',
            curp: 'NOTY961223MGTRVL02',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 16',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159265',
            telefono: '4779190047',
            no_cedula: '12732375',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_10', JSON.stringify(PACIENTES_YOLANDA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_10', JSON.stringify(PACIENTES_YOLANDA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: yolandaUser.username },
            role: yolandaUser.role,
            userData: yolandaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', yolandaUser.role);
          localStorage.setItem('userData', JSON.stringify(yolandaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Yolanda Noriega Tavares',
            text: 'Acceso autorizado - Zona 11 LEON 16 (505 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 10. FATIMA RODRIGUEZ LOPEZ (ID: 51)
        const esFatima = ['FATIMA', 'ROLF740601MGTDPT08', '17163', '11020_LEON_36', 'FATIMA.RODRIGUEZ', 'FATIMA_RODRIGUEZ', 'FATIMA RODRIGUEZ LOPEZ', 'LEON36_FATIMA', '426FE_FATIMA_RODRIGUEZ_LOPEZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esFatima) {
          const fatimaUser = {
            id: 51,
            id_usuario: 286,
            id_personal_enfermeria: 51,
            username: 'fatima.rodriguez',
            nombre: 'FATIMA',
            apellidos: 'RODRIGUEZ LOPEZ',
            nombreCompleto: 'FATIMA RODRIGUEZ LOPEZ',
            curp: 'ROLF740601MGTDPT08',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 36',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '17163',
            telefono: '4792048186',
            no_cedula: '9409844',
            nivel_academico: 'TECNICO EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_51', JSON.stringify(PACIENTES_FATIMA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_51', JSON.stringify(PACIENTES_FATIMA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: fatimaUser.username },
            role: fatimaUser.role,
            userData: fatimaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', fatimaUser.role);
          localStorage.setItem('userData', JSON.stringify(fatimaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Fátima Rodríguez López',
            text: 'Acceso autorizado - Zona 11 LEON 36 (436 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 11. BEATRIZ GUADALUPE SERRANO RAMIREZ (ID: 46)
        const esBeatriz = ['BEATRIZ', 'SERB960112MGTRMT08', '3977', '11020_LEON_245', 'BEATRIZ.SERRANO', 'BEATRIZ_SERRANO', 'BEATRIZ GUADALUPE SERRANO', 'BEATRIZ GUADALUPE SERRANO RAMIREZ', 'LEON245_BEATRIZ', '7F9A7_BEATRIZ_GUADALUPE_SERRANO_RAMIREZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esBeatriz) {
          const beatrizUser = {
            id: 46,
            id_usuario: 251,
            id_personal_enfermeria: 46,
            username: 'beatriz.serrano',
            nombre: 'BEATRIZ GUADALUPE',
            apellidos: 'SERRANO RAMIREZ',
            nombreCompleto: 'BEATRIZ GUADALUPE SERRANO RAMIREZ',
            curp: 'SERB960112MGTRMT08',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 245',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '3977',
            telefono: '4776504971',
            no_cedula: '13429392',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_46', JSON.stringify(PACIENTES_BEATRIZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_46', JSON.stringify(PACIENTES_BEATRIZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: beatrizUser.username },
            role: beatrizUser.role,
            userData: beatrizUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', beatrizUser.role);
          localStorage.setItem('userData', JSON.stringify(beatrizUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Beatriz Guadalupe Serrano Ramírez',
            text: 'Acceso autorizado - Zona 11 LEON 245 (512 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 12. DULCE JERALDINE VARGAS PEÑAFLOR (ID: 45)
        const esDulce = ['DULCE', 'VAPD001120MGTRXLA3', '61119', '11020_LEON_213', 'DULCE.VARGAS', 'DULCE_VARGAS', 'DULCE JERALDINE VARGAS', 'DULCE JERALDINE VARGAS PEÑAFLOR', 'LEON213_DULCE', 'DC443_DULCE_JERALDINE_VARGAS_PENAFLOR'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esDulce) {
          const dulceUser = {
            id: 45,
            id_usuario: 244,
            id_personal_enfermeria: 45,
            username: 'dulce.vargas',
            nombre: 'DULCE JERALDINE',
            apellidos: 'VARGAS PEÑAFLOR',
            nombreCompleto: 'DULCE JERALDINE VARGAS PEÑAFLOR',
            curp: 'VAPD001120MGTRXLA3',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 213',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '61119',
            telefono: '4771114717',
            no_cedula: '14813331',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_45', JSON.stringify(PACIENTES_DULCE_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_45', JSON.stringify(PACIENTES_DULCE_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: dulceUser.username },
            role: dulceUser.role,
            userData: dulceUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', dulceUser.role);
          localStorage.setItem('userData', JSON.stringify(dulceUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Dulce Jeraldine Vargas Peñaflor',
            text: 'Acceso autorizado - Zona 11 LEON 213 (440 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 13. GUILLERMO JOAQUIN PEÑA HERNANDEZ (ID: 58)
        const esGuillermo = ['GUILLERMO', 'PEHG981019HDFXRL07', '159624', 'GUILLERMO.PENA', 'GUILLERMO_PENA', 'GUILLERMO JOAQUIN PEÑA', 'GUILLERMO JOAQUIN PEÑA HERNANDEZ', '38FA5_GUILLERMO_JOAQUIN_PENA_HERNANDEZ', "11020_LEON_6", "11 LEON 6", "LEON6_GUILLERMO"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esGuillermo) {
          const guillermoUser = {
            id: 58,
            id_usuario: 335,
            id_personal_enfermeria: 58,
            username: 'guillermo.pena',
            nombre: 'GUILLERMO JOAQUIN',
            apellidos: 'PEÑA HERNANDEZ',
            nombreCompleto: 'GUILLERMO JOAQUIN PEÑA HERNANDEZ',
            curp: 'PEHG981019HDFXRL07',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 6',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159624',
            telefono: '4775573326',
            no_cedula: '14834466',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_58', JSON.stringify(PACIENTES_GUILLERMO_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_58', JSON.stringify(PACIENTES_GUILLERMO_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: guillermoUser.username },
            role: guillermoUser.role,
            userData: guillermoUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', guillermoUser.role);
          localStorage.setItem('userData', JSON.stringify(guillermoUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido Guillermo Joaquin Peña Hernandez',
            text: 'Acceso autorizado - Zona 11 LEON 6 (479 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }


        // 14. ULISES ISRAEL RUVALCABA MEDINA (ID: 61)
        const esUlises = ['ULISES', 'RUMU961011HGTVSL00', '152777', 'LEON-10', 'LEON10', '11020_LEON_10', 'ULISES.RUVALCABA', 'ULISES_RUVALCABA', 'B3A4F_ULISES_ISRAEL_RUVALCABA_MEDINA'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esUlises) {
          const ulisesUser = {
            id: 61,
            id_usuario: 36,
            id_personal_enfermeria: 61,
            username: 'ulises.ruvalcaba',
            nombre: 'ULISES ISRAEL',
            apellidos: 'RUVALCABA MEDINA',
            nombreCompleto: 'ULISES ISRAEL RUVALCABA MEDINA',
            curp: 'RUMU961011HGTVSL00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 10',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '152777',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_61', JSON.stringify(PACIENTES_ULISES_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_61', JSON.stringify(PACIENTES_ULISES_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: ulisesUser.username },
            role: ulisesUser.role,
            userData: ulisesUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', ulisesUser.role);
          localStorage.setItem('userData', JSON.stringify(ulisesUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido Ulises Israel',
            text: 'Acceso autorizado - Zona 11 LEON 10 (523 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 15. LAURA MONJARAZ OLVERA (ID: 48)
        const esLaura = ['LAURA', 'MOOL920406MGNNLR04', '4032', 'LEON-287', 'LEON287', '11020_LEON_287', 'LAURA.MONJARAZ', 'LAURA_MONJARAZ', 'D1350_LAURA_MONJARAZ_OLVERA'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esLaura) {
          const lauraUser = {
            id: 48,
            id_usuario: 63,
            id_personal_enfermeria: 48,
            username: 'laura.monjaraz',
            nombre: 'LAURA',
            apellidos: 'MONJARAZ OLVERA',
            nombreCompleto: 'LAURA MONJARAZ OLVERA',
            curp: 'MOOL920406MGNNLR04',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 287',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '4032',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_48', JSON.stringify(PACIENTES_LAURA_MONJARAZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_48', JSON.stringify(PACIENTES_LAURA_MONJARAZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: lauraUser.username },
            role: lauraUser.role,
            userData: lauraUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', lauraUser.role);
          localStorage.setItem('userData', JSON.stringify(lauraUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Laura',
            text: 'Acceso autorizado - Zona 11 LEON 287 (509 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 16. MA GUADALUPE PERALES ALFEREZ (ID: 65)
        const esPerales = ['PERALES', 'PEAM800101MGTLLP01', '152781', 'LEON-25', 'LEON25', '11020_LEON_25', 'MA.PERALES', 'MA_PERALES', 'MA GUADALUPE PERALES', 'GUADALUPE PERALES', 'C92A1_MA_GUADALUPE_PERALES_ALFEREZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esPerales) {
          const peralesUser = {
            id: 65,
            id_usuario: 382,
            id_personal_enfermeria: 65,
            username: 'ma.perales',
            nombre: 'MA GUADALUPE',
            apellidos: 'PERALES ALFEREZ',
            nombreCompleto: 'MA GUADALUPE PERALES ALFEREZ',
            curp: 'PEAM800101MGTLLP01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 25',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '152781',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_65', JSON.stringify(PACIENTES_GUADALUPE_PERALES_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_65', JSON.stringify(PACIENTES_GUADALUPE_PERALES_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: peralesUser.username },
            role: peralesUser.role,
            userData: peralesUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', peralesUser.role);
          localStorage.setItem('userData', JSON.stringify(peralesUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Ma Guadalupe Perales Alferez',
            text: 'Acceso autorizado - Zona 11 LEON 25 (557 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 17. SILVIA ELIZABETH MARTINEZ RAMIREZ (ID: 64)
        const esSilvia = ['SILVIA', 'MARS850515MGTTML02', '152780', 'LEON-252', 'LEON252', '11020_LEON_252', 'SILVIA.MARTINEZ', 'SILVIA_MARTINEZ', 'SILVIA ELIZABETH MARTINEZ', 'SILVIA ELIZABETH', 'SILVIA.ELIZABETH', 'E418B_SILVIA_ELIZABETH_MARTINEZ_RAMIREZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esSilvia) {
          const silviaUser = {
            id: 64,
            id_usuario: 381,
            id_personal_enfermeria: 64,
            username: 'silvia.elizabeth',
            nombre: 'SILVIA ELIZABETH',
            apellidos: 'MARTINEZ RAMIREZ',
            nombreCompleto: 'SILVIA ELIZABETH MARTINEZ RAMIREZ',
            curp: 'MARS850515MGTTML02',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 252',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '152780',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_64', JSON.stringify(PACIENTES_SILVIA_MARTINEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_64', JSON.stringify(PACIENTES_SILVIA_MARTINEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: silviaUser.username },
            role: silviaUser.role,
            userData: silviaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', silviaUser.role);
          localStorage.setItem('userData', JSON.stringify(silviaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Silvia Elizabeth Martinez Ramirez',
            text: 'Acceso autorizado - Zona 11 LEON 252 (536 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 18. LAURA ELENA LOPEZ LOPEZ (ID: 35)
        const esLauraElena = ['LAURA ELENA', 'LOLL850815MGTPLR01', '141895', '11 LEON 227', '11LEON227', '11020_LEON_35', 'LAURA.ELENA', 'LAURA_ELENA', 'LAURA ELENA LOPEZ', 'E318A_LAURA_ELENA_LOPEZ_LOPEZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esLauraElena) {
          const lauraElenaUser = {
            id: 35,
            id_usuario: 35,
            id_personal_enfermeria: 35,
            username: 'laura.elena',
            nombre: 'LAURA ELENA',
            apellidos: 'LOPEZ LOPEZ',
            nombreCompleto: 'LAURA ELENA LOPEZ LOPEZ',
            curp: 'LOLL850815MGTPLR01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 227',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '141895',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_35', JSON.stringify(PACIENTES_LAURA_ELENA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_35', JSON.stringify(PACIENTES_LAURA_ELENA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: lauraElenaUser.username },
            role: lauraElenaUser.role,
            userData: lauraElenaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', lauraElenaUser.role);
          localStorage.setItem('userData', JSON.stringify(lauraElenaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Laura Elena Lopez Lopez',
            text: 'Acceso autorizado - Zona 11 LEON 227 (524 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 19. ELVIA ANDREA DOMINGUEZ VERA (ID: 63)
        const esElviaAndrea = ['ELVIA ANDREA', 'ELVIA', 'ANDREA', 'DOVE930101MGTMRL01', '152779', 'LEON-261', 'LEON261', '11020_LEON_63', 'ELVIA.DOMINGUEZ', 'ELVIA_DOMINGUEZ', 'ELVIA ANDREA DOMINGUEZ', 'D8471_ELVIA_ANDREA_DOMINGUEZ_VERA'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esElviaAndrea) {
          const elviaUser = {
            id: 63,
            id_usuario: 380,
            id_personal_enfermeria: 63,
            username: 'elvia.dominguez',
            nombre: 'ELVIA ANDREA',
            apellidos: 'DOMINGUEZ VERA',
            nombreCompleto: 'ELVIA ANDREA DOMINGUEZ VERA',
            curp: 'DOVE930101MGTMRL01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 261',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '152779',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_63', JSON.stringify(PACIENTES_ELVIA_ANDREA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_63', JSON.stringify(PACIENTES_ELVIA_ANDREA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: elviaUser.username },
            role: elviaUser.role,
            userData: elviaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', elviaUser.role);
          localStorage.setItem('userData', JSON.stringify(elviaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Elvia Andrea Dominguez Vera',
            text: 'Acceso autorizado - Zona 11 LEON 261 (518 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 20. MARIA DEL ROSARIO RAMIREZ GUTIERREZ (ID: 50)
        const esRosarioRamirez = ['ROSARIO RAMIREZ', 'RAGR820315MGTMLR01', '152778', 'ROSARIO.RAMIREZ', 'ROSARIO_RAMIREZ', 'MARIA DEL ROSARIO RAMIREZ', 'C7352_MARIA_DEL_ROSARIO_RAMIREZ_GUTIERREZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esRosarioRamirez) {
          const rosarioUser = {
            id: 50,
            id_usuario: 50,
            id_personal_enfermeria: 50,
            username: 'rosario.ramirez',
            nombre: 'MARIA DEL ROSARIO',
            apellidos: 'RAMIREZ GUTIERREZ',
            nombreCompleto: 'MARIA DEL ROSARIO RAMIREZ GUTIERREZ',
            curp: 'RAGR820315MGTMLR01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 293',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '152778',
            telefono: '4774567890',
            no_cedula: '12487458',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_50', JSON.stringify(PACIENTES_ROSARIO_RAMIREZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_50', JSON.stringify(PACIENTES_ROSARIO_RAMIREZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: rosarioUser.username },
            role: rosarioUser.role,
            userData: rosarioUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', rosarioUser.role);
          localStorage.setItem('userData', JSON.stringify(rosarioUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Maria del Rosario Ramirez Gutierrez',
            text: 'Acceso autorizado - Zona 11 LEON 293 (512 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 21. CRISTINA MARTINEZ LOPEZ (ID: 66)
        const esCristina = ['CRISTINA', 'MALC860920MGTRPN05', '141926', '11 LEON 234', '11LEON234', '11020_LEON_66', 'CRISTINA.MARTINEZ', 'CRISTINA_MARTINEZ', '14460593', '4771234567', '7F46B_CRISTINA_MARTINEZ_LOPEZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esCristina) {
          const cristinaUser = {
            id: 66,
            id_usuario: 383,
            id_personal_enfermeria: 66,
            username: 'cristina.martinez',
            nombre: 'CRISTINA',
            apellidos: 'MARTINEZ LOPEZ',
            nombreCompleto: 'CRISTINA MARTINEZ LOPEZ',
            curp: 'MALC860920MGTRPN05',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 234',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '141926',
            telefono: '4771234567',
            no_cedula: '14460593',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_66', JSON.stringify(PACIENTES_CRISTINA_MARTINEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_66', JSON.stringify(PACIENTES_CRISTINA_MARTINEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: cristinaUser.username },
            role: cristinaUser.role,
            userData: cristinaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', cristinaUser.role);
          localStorage.setItem('userData', JSON.stringify(cristinaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Cristina Martinez Lopez',
            text: 'Acceso autorizado - Zona 11 LEON 234 (510 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 22. JAQUELINE LEDEZMA MORALES (ID: 55)
        const esJaqueline = ['JAQUELINE', 'JACQUELINE', 'LEMJ951120MGTDRS00', '141915', '11 LEON 30', '11LEON30', '11020_LEON_30', 'JAQUELINE.LEDEZMA', 'JAQUELINE_LEDEZMA', '15257361', '4772895690', '8E55C_JAQUELINE_LEDEZMA_MORALES'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esJaqueline) {
          const jaquelineUser = {
            id: 55,
            id_usuario: 338,
            id_personal_enfermeria: 55,
            username: 'jaqueline.ledezma',
            nombre: 'JAQUELINE',
            apellidos: 'LEDEZMA MORALES',
            nombreCompleto: 'JAQUELINE LEDEZMA MORALES',
            curp: 'LEMJ951120MGTDRS00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 30',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '141915',
            telefono: '4772895690',
            no_cedula: '15257361',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_55', JSON.stringify(PACIENTES_JAQUELINE_LEDEZMA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_55', JSON.stringify(PACIENTES_JAQUELINE_LEDEZMA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: jaquelineUser.username },
            role: jaquelineUser.role,
            userData: jaquelineUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', jaquelineUser.role);
          localStorage.setItem('userData', JSON.stringify(jaquelineUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Jaqueline Ledezma Morales',
            text: 'Acceso autorizado - Zona 11 LEON 30 (508 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 23. CAROLIN GUADALUPE MUÑOZ CAMACHO (ID: 67)
        const esCarolin = ['CAROLIN', 'CAROLINA', 'MUCC980115MGTMRR05', '153711', 'LEON-201', 'LEON201', '11020_LEON_67', 'CAROLIN.MUNOZ', 'CAROLIN_MUNOZ', '15580296', '4773891234', '9F66D_CAROLIN_GUADALUPE_MUNOZ_CAMACHO'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esCarolin) {
          const carolinUser = {
            id: 67,
            id_usuario: 384,
            id_personal_enfermeria: 67,
            username: 'carolin.munoz',
            nombre: 'CAROLIN GUADALUPE',
            apellidos: 'MUÑOZ CAMACHO',
            nombreCompleto: 'CAROLIN GUADALUPE MUÑOZ CAMACHO',
            curp: 'MUCC980115MGTMRR05',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 201',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '153711',
            telefono: '4773891234',
            no_cedula: '15580296',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_67', JSON.stringify(PACIENTES_CAROLINA_MUNOZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_67', JSON.stringify(PACIENTES_CAROLINA_MUNOZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: carolinUser.username },
            role: carolinUser.role,
            userData: carolinUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', carolinUser.role);
          localStorage.setItem('userData', JSON.stringify(carolinUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Carolin Guadalupe Muñoz Camacho',
            text: 'Acceso autorizado - Zona 11 LEON 201 (512 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 24. CHRISTIAN RAMON MARTINEZ BARRIENTOS (ID: 69)
        const esChristian = ['CHRISTIAN RAMON MARTINEZ', 'CHRISTIAN RAMON', 'CHRISTIAN MARTINEZ', 'CHRISTIAN', 'MABC020820HGTRRHA3', '152759', 'LEON-14', 'LEON14', '11020_LEON_14', 'CHRISTIAN.MARTINEZ', 'CHRISTIAN_MARTINEZ', 'CHRISTIAN.BARRIENTOS', 'CHRISTIAN_BARRIENTOS', '15679876', '4321050263', 'FB5A7_CHRISTIAN_RAMON_MARTINEZ_BARRIENTOS', 'LEON14_CHRISTIAN', 'LEON14_MARTINEZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esChristian) {
          const christianUser = {
            id: 69,
            id_usuario: 405,
            id_personal_enfermeria: 69,
            username: 'christian.martinez',
            nombre: 'CHRISTIAN RAMON',
            apellidos: 'MARTINEZ BARRIENTOS',
            nombreCompleto: 'CHRISTIAN RAMON MARTINEZ BARRIENTOS',
            curp: 'MABC020820HGTRRHA3',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 14',
            zs: null,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '152759',
            telefono: '4321050263',
            no_cedula: '15679876',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_69', JSON.stringify(PACIENTES_CHRISTIAN_MARTINEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_69', JSON.stringify(PACIENTES_CHRISTIAN_MARTINEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: christianUser.username },
            role: christianUser.role,
            userData: christianUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', christianUser.role);
          localStorage.setItem('userData', JSON.stringify(christianUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido Christian Ramon Martinez Barrientos',
            text: 'Acceso autorizado - Zona 11 LEON 14 (525 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 25. JOSE DE JESUS CASTILLO (ID: 59)
        const esJoseCastillo = ['JOSE DE JESUS CASTILLO', 'JOSE DE JESUS', 'JOSE CASTILLO', 'JOSE JESUS', 'CAVJ961001HGTSLS08', '327474', 'LEON-31', 'LEON31', '11020_LEON_31', 'JOSE.CASTILLO', 'JOSE_CASTILLO', '15653912', '4776463239', 'FC4E4_JOSE_DE_JESUS_CASTILLO', 'LEON31_JOSE', 'LEON31_CASTILLO'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esJoseCastillo) {
          const joseUser = {
            id: 59,
            id_usuario: 342,
            id_personal_enfermeria: 59,
            username: 'jose.castillo',
            nombre: 'JOSE DE JESUS',
            apellidos: 'CASTILLO',
            nombreCompleto: 'JOSE DE JESUS CASTILLO',
            curp: 'CAVJ961001HGTSLS08',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 31',
            zs: null,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '327474',
            telefono: '4776463239',
            no_cedula: '15653912',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_59', JSON.stringify(PACIENTES_JOSE_CASTILLO_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_59', JSON.stringify(PACIENTES_JOSE_CASTILLO_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: joseUser.username },
            role: joseUser.role,
            userData: joseUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', joseUser.role);
          localStorage.setItem('userData', JSON.stringify(joseUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido Jose de Jesus Castillo',
            text: 'Acceso autorizado - Zona 11 LEON 31 (546 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 26. MARIANA ROSAS ALDERETE (ID: 70)
        const esMarianaRosas = ['MARIANA ROSAS ALDERETE', 'MARIANA ROSAS', 'MARIANA ALDERETE', 'MARIANA', 'ROAM900127MGTSLR00', '141930', 'LEON-116', 'LEON116', '11020_LEON_116_70', 'MARIANA.ROSAS', 'MARIANA_ROSAS', '15257367', '4772398390', 'DCCBB_MARIANA_ROSAS_ALDERETE', 'LEON116_MARIANA', 'LEON116_ROSAS'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esMarianaRosas) {
          const marianaUser = {
            id: 70,
            id_usuario: 418,
            id_personal_enfermeria: 70,
            username: 'mariana.rosas',
            nombre: 'MARIANA',
            apellidos: 'ROSAS ALDERETE',
            nombreCompleto: 'MARIANA ROSAS ALDERETE',
            curp: 'ROAM900127MGTSLR00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 116',
            zs: null,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '141930',
            telefono: '4772398390',
            no_cedula: '15257367',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_70', JSON.stringify(PACIENTES_MARIANA_ROSAS_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_70', JSON.stringify(PACIENTES_MARIANA_ROSAS_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: marianaUser.username },
            role: marianaUser.role,
            userData: marianaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', marianaUser.role);
          localStorage.setItem('userData', JSON.stringify(marianaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Mariana Rosas Alderete',
            text: 'Acceso autorizado - Zona 11 LEON 116 (510 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 27. KARINA PEDROZA HERNANDEZ (ID: 68)
        const esKarinaPedroza = ['KARINA PEDROZA HERNANDEZ', 'KARINA PEDROZA', 'KARINA HERNANDEZ', 'KARINA', 'PEHK940910MGTDRR06', '153712', 'LEON-187', 'LEON187', '11020_LEON_187', 'KARINA.PEDROZA', 'KARINA_PEDROZA', '15580297', '4771718015', '0D967_KARINA_PEDROZA_HERNANDEZ', 'LEON187_KARINA', 'LEON187_PEDROZA'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esKarinaPedroza) {
          const karinaUser = {
            id: 68,
            id_usuario: 404,
            id_personal_enfermeria: 68,
            username: 'karina.pedroza',
            nombre: 'KARINA',
            apellidos: 'PEDROZA HERNANDEZ',
            nombreCompleto: 'KARINA PEDROZA HERNANDEZ',
            curp: 'PEHK940910MGTDRR06',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 187',
            zs: null,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '153712',
            telefono: '4771718015',
            no_cedula: '15580297',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_68', JSON.stringify(PACIENTES_KARINA_PEDROZA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_68', JSON.stringify(PACIENTES_KARINA_PEDROZA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: karinaUser.username },
            role: karinaUser.role,
            userData: karinaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', karinaUser.role);
          localStorage.setItem('userData', JSON.stringify(karinaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Karina Pedroza Hernandez',
            text: 'Acceso autorizado - Zona 11 LEON 187 (612 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 28. CLAUDIA GISELA JIMENEZ GARCIA (ID: 76)
        const esClaudiaJimenez = ['CLAUDIA GISELA JIMENEZ GARCIA', 'CLAUDIA GISELA JIMENEZ', 'CLAUDIA GISELA', 'CLAUDIA JIMENEZ', 'CLAUDIA GARCIA', 'JIGC890320MGTMRL01', '151866', 'LEON-32', 'LEON32', '11020_LEON_32', 'CLAUDIA.JIMENEZ', 'CLAUDIA_JIMENEZ', '8076605', '4775063587', 'B67B8_CLAUDIA_GISELA_JIMENEZ_GARCIA', 'LEON32_CLAUDIA', 'CJIMENEZ'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esClaudiaJimenez) {
          const claudiaUser = {
            id: 76,
            id_usuario: 460,
            id_personal_enfermeria: 76,
            username: 'claudia.jimenez',
            nombre: 'CLAUDIA GISELA',
            apellidos: 'JIMENEZ GARCIA',
            nombreCompleto: 'CLAUDIA GISELA JIMENEZ GARCIA',
            curp: 'JIGC890320MGTMRL01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 32',
            zs: null,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '151866',
            telefono: '4775063587',
            no_cedula: '8076605',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_76', JSON.stringify(PACIENTES_CLAUDIA_JIMENEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_76', JSON.stringify(PACIENTES_CLAUDIA_JIMENEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: claudiaUser.username },
            role: claudiaUser.role,
            userData: claudiaUser
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', claudiaUser.role);
          localStorage.setItem('userData', JSON.stringify(claudiaUser));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida Claudia Gisela Jimenez Garcia',
            text: 'Acceso autorizado - Zona 11 LEON 32 (633 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 29. BEATRIZ GALVAN PARADA (ID: 24)
        const esBeatrizGalvanParada = ["BEATRIZ GALVAN PARADA", "GAPB870816MGTLRT01", "40471", "2d564_beatriz_galvan", "beatriz.galvan.parada", "11 LEON 286", "BEATRIZ GALVAN"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esBeatrizGalvanParada) {
          const uData = {
            id: 24,
            id_usuario: 470,
            id_personal_enfermeria: 24,
            username: 'beatriz.galvan.parada',
            nombre: 'BEATRIZ GALVAN',
            apellidos: 'PARADA',
            nombreCompleto: 'BEATRIZ GALVAN PARADA',
            curp: 'GAPB870816MGTLRT01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 286',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '40471',
            telefono: '4774056007',
            no_cedula: '4753817',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_24', JSON.stringify(PACIENTES_BEATRIZ_GALVAN_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_24', JSON.stringify(PACIENTES_BEATRIZ_GALVAN_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida BEATRIZ GALVAN PARADA',
            text: 'Acceso autorizado - Zona 11 LEON 286 (596 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 30. ALEJANDRA GISELA GARCIA LOPEZ (ID: 25)
        const esAlejandraGiselaGarciaLopez = ["ALEJANDRA GISELA GARCIA LOPEZ", "GALA810314MGTRPL07", "4029", "11020_LEON_ 211", "alejandra.gisela.garcia.lopez", "11 LEON 44", "ALEJANDRA GISELA"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esAlejandraGiselaGarciaLopez) {
          const uData = {
            id: 25,
            id_usuario: 471,
            id_personal_enfermeria: 25,
            username: 'alejandra.gisela.garcia.lopez',
            nombre: 'ALEJANDRA GISELA',
            apellidos: 'GARCIA LOPEZ',
            nombreCompleto: 'ALEJANDRA GISELA GARCIA LOPEZ',
            curp: 'GALA810314MGTRPL07',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 44',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '4029',
            telefono: '4794830993',
            no_cedula: '5973072',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_25', JSON.stringify(PACIENTES_ALEJANDRA_GARCIA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_25', JSON.stringify(PACIENTES_ALEJANDRA_GARCIA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida ALEJANDRA GISELA GARCIA LOPEZ',
            text: 'Acceso autorizado - Zona 11 LEON 44 (683 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 31. JESSICA SUGEY GUADALUPE ANDRADE MUÑOZ (ID: 26)
        const esJessicaSugeyGuadalupeAndradeMuñoz = ["JESSICA SUGEY GUADALUPE ANDRADE MUÑOZ", "AAMJ990214MGTNXS06", "3979", "2e5db_jessica_sugey_guadalupe_andrade", "jessica.sugey.guadalupe.andrade.muñoz", "11 LEON 33", "JESSICA SUGEY"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esJessicaSugeyGuadalupeAndradeMuñoz) {
          const uData = {
            id: 26,
            id_usuario: 472,
            id_personal_enfermeria: 26,
            username: 'jessica.sugey.guadalupe.andrade.muñoz',
            nombre: 'JESSICA SUGEY',
            apellidos: 'GUADALUPE ANDRADE MUÑOZ',
            nombreCompleto: 'JESSICA SUGEY GUADALUPE ANDRADE MUÑOZ',
            curp: 'AAMJ990214MGTNXS06',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 33',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '3979',
            telefono: '4776676521',
            no_cedula: '13371108',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_26', JSON.stringify(PACIENTES_JESSICA_ANDRADE_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_26', JSON.stringify(PACIENTES_JESSICA_ANDRADE_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida JESSICA SUGEY GUADALUPE ANDRADE MUÑOZ',
            text: 'Acceso autorizado - Zona 11 LEON 33 (480 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 32. GLORIA BERENICE GONZALEZ VILLANUEVA (ID: 27)
        const esGloriaBereniceGonzalezVillanueva = ["GLORIA BERENICE GONZALEZ VILLANUEVA", "GOVG850406MGTNLL00", "78914", "4db6d_gloria_berenice_gonzalez", "gloria.berenice.gonzalez.villanueva", "11 LEON 34", "GLORIA BERENICE"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esGloriaBereniceGonzalezVillanueva) {
          const uData = {
            id: 27,
            id_usuario: 473,
            id_personal_enfermeria: 27,
            username: 'gloria.berenice.gonzalez.villanueva',
            nombre: 'GLORIA BERENICE',
            apellidos: 'GONZALEZ VILLANUEVA',
            nombreCompleto: 'GLORIA BERENICE GONZALEZ VILLANUEVA',
            curp: 'GOVG850406MGTNLL00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 34',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '78914',
            telefono: '4774950799',
            no_cedula: '6392946',
            nivel_academico: 'TECNICO EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_27', JSON.stringify(PACIENTES_GLORIA_GONZALEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_27', JSON.stringify(PACIENTES_GLORIA_GONZALEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida GLORIA BERENICE GONZALEZ VILLANUEVA',
            text: 'Acceso autorizado - Zona 11 LEON 34 (415 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 33. ARACELI HERNANDEZ BARRIENTOS (ID: 28)
        const esAraceliHernandezBarrientos = ["ARACELI HERNANDEZ BARRIENTOS", "HEBA761214MGTRRR00", "22953", "1acaf_araceli_hernandez", "araceli.hernandez.barrientos", "11 LEON 285", "ARACELI HERNANDEZ"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esAraceliHernandezBarrientos) {
          const uData = {
            id: 28,
            id_usuario: 474,
            id_personal_enfermeria: 28,
            username: 'araceli.hernandez.barrientos',
            nombre: 'ARACELI HERNANDEZ',
            apellidos: 'BARRIENTOS',
            nombreCompleto: 'ARACELI HERNANDEZ BARRIENTOS',
            curp: 'HEBA761214MGTRRR00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 285',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '22953',
            telefono: '4771365707',
            no_cedula: '6986569',
            nivel_academico: 'TECNICO EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_28', JSON.stringify(PACIENTES_ARACELI_HERNANDEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_28', JSON.stringify(PACIENTES_ARACELI_HERNANDEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida ARACELI HERNANDEZ BARRIENTOS',
            text: 'Acceso autorizado - Zona 11 LEON 285 (497 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 34. CLAUDIA LORENA SOLIS MARTINEZ (ID: 29)
        const esClaudiaLorenaSolisMartinez = [
          "CLAUDIA LORENA SOLIS MARTINEZ", "SOMC801211MGTLRL08", "159257",
          "F2ADB_CLAUDIA_LORENA_SOLIS", "CLAUDIA_LORENA_SOLIS", "CLAUDIA.LORENA.SOLIS.MARTINEZ",
          "11 LEON 13", "LEON-13", "LEON 13", "11020_LEON_13", "CLAUDIA LORENA", "SOLIS MARTINEZ"
        ].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esClaudiaLorenaSolisMartinez) {
          const uData = {
            id: 29,
            id_usuario: 475,
            id_personal_enfermeria: 29,
            username: 'f2adb_claudia_lorena_solis',
            nombre: 'CLAUDIA LORENA',
            apellidos: 'SOLIS MARTINEZ',
            apellidoPaterno: 'SOLIS',
            apellidoMaterno: 'MARTINEZ',
            nombreCompleto: 'CLAUDIA LORENA SOLIS MARTINEZ',
            nombre_completo: 'CLAUDIA LORENA SOLIS MARTINEZ',
            curp: 'SOMC801211MGTLRL08',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 13',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            municipio: 'LEÓN',
            entidad: 'GUANAJUATO',
            id_interno: '159257',
            idInterno: '159257',
            telefono: '4772731880',
            no_cedula: '159257',
            noCedula: '159257',
            nivel_academico: 'LIC EN ENFERMERIA',
            nivelAcademico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.removeItem('user_role');
            sessionStorage.removeItem('rol');
            sessionStorage.removeItem('user_role');
            sessionStorage.removeItem('enlace_enfermera_mapa');
            localStorage.setItem('cuidalia_pacientes_raw_29', JSON.stringify(PACIENTES_CLAUDIA_SOLIS_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_29', JSON.stringify(PACIENTES_CLAUDIA_SOLIS_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          sessionStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida CLAUDIA LORENA SOLIS MARTINEZ',
            text: 'Acceso autorizado - Zona 11 LEON 13 (519 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 35. CLAUDIA EDITH RESENDIZ RODRIGUEZ (ID: 30)
        const esClaudiaEdithResendizRodriguez = ["CLAUDIA EDITH RESENDIZ RODRIGUEZ", "RERC911202MSPSDL04", "159274", "45038_claudia_edith_resendiz", "claudia.edith.resendiz.rodriguez", "11 LEON 11", "CLAUDIA EDITH"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esClaudiaEdithResendizRodriguez) {
          const uData = {
            id: 30,
            id_usuario: 476,
            id_personal_enfermeria: 30,
            username: 'claudia.edith.resendiz.rodriguez',
            nombre: 'CLAUDIA EDITH',
            apellidos: 'RESENDIZ RODRIGUEZ',
            nombreCompleto: 'CLAUDIA EDITH RESENDIZ RODRIGUEZ',
            curp: 'RERC911202MSPSDL04',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 11',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159274',
            telefono: '4775951993',
            no_cedula: '9540537',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_30', JSON.stringify(PACIENTES_CLAUDIA_RESENDIZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_30', JSON.stringify(PACIENTES_CLAUDIA_RESENDIZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida CLAUDIA EDITH RESENDIZ RODRIGUEZ',
            text: 'Acceso autorizado - Zona 11 LEON 11 (547 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 36. BRENDA YANELI BECERRA GONZALEZ (ID: 31)
        const esBrendaYaneliBecerraGonzalez = ["BRENDA YANELI BECERRA GONZALEZ", "MATM000719MGTGRNA7", "159628", "303da_brenda_yanely_becerra", "brenda.yaneli.becerra.gonzalez", "11 LEON 256", "BRENDA YANELI"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esBrendaYaneliBecerraGonzalez) {
          const uData = {
            id: 31,
            id_usuario: 477,
            id_personal_enfermeria: 31,
            username: 'brenda.yaneli.becerra.gonzalez',
            nombre: 'BRENDA YANELI',
            apellidos: 'BECERRA GONZALEZ',
            nombreCompleto: 'BRENDA YANELI BECERRA GONZALEZ',
            curp: 'MATM000719MGTGRNA7',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 256',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159628',
            telefono: '4776319033',
            no_cedula: '13615511',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_31', JSON.stringify(PACIENTES_BRENDA_BECERRA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_31', JSON.stringify(PACIENTES_BRENDA_BECERRA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida BRENDA YANELI BECERRA GONZALEZ',
            text: 'Acceso autorizado - Zona 11 LEON 256 (563 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 37. MARIA JAZMIN BECERRA MARQUEZ (ID: 32)
        const esMariaJazminBecerraMarquez = ["MARIA JAZMIN BECERRA MARQUEZ", "BEMJ900401MGTCRZ00", "76746", "11020_LEON_216", "maria.jazmin.becerra.marquez", "11 LEON 251", "MARIA JAZMIN"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esMariaJazminBecerraMarquez) {
          const uData = {
            id: 32,
            id_usuario: 478,
            id_personal_enfermeria: 32,
            username: 'maria.jazmin.becerra.marquez',
            nombre: 'MARIA JAZMIN',
            apellidos: 'BECERRA MARQUEZ',
            nombreCompleto: 'MARIA JAZMIN BECERRA MARQUEZ',
            curp: 'BEMJ900401MGTCRZ00',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 251',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '76746',
            telefono: '4791043947',
            no_cedula: '8398020',
            nivel_academico: 'TECNICO EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_32', JSON.stringify(PACIENTES_MARIA_BECERRA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_32', JSON.stringify(PACIENTES_MARIA_BECERRA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida MARIA JAZMIN BECERRA MARQUEZ',
            text: 'Acceso autorizado - Zona 11 LEON 251 (557 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 38. YOLANDA MARIBEL TORRES RAMIREZ (ID: 33)
        const esYolandaMaribelTorresRamirez = ["YOLANDA MARIBEL TORRES RAMIREZ", "TORY881020MGTRML05", "159624", "a2407_yolanda_maribel_torres", "yolanda.maribel.torres.ramirez", "11 LEON 257", "YOLANDA MARIBEL"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esYolandaMaribelTorresRamirez) {
          const uData = {
            id: 33,
            id_usuario: 479,
            id_personal_enfermeria: 33,
            username: 'yolanda.maribel.torres.ramirez',
            nombre: 'YOLANDA MARIBEL',
            apellidos: 'TORRES RAMIREZ',
            nombreCompleto: 'YOLANDA MARIBEL TORRES RAMIREZ',
            curp: 'TORY881020MGTRML05',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 257',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '159624',
            telefono: '4793368345',
            no_cedula: '14834466',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_33', JSON.stringify(PACIENTES_YOLANDA_TORRES_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_33', JSON.stringify(PACIENTES_YOLANDA_TORRES_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida YOLANDA MARIBEL TORRES RAMIREZ',
            text: 'Acceso autorizado - Zona 11 LEON 257 (547 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 39. BRENDA ESTEPAHNY MUÑOZ (ID: 60)
        const esBrendaEstephanyMunoz = ["BRENDA ESTEPAHNY MUÑOZ", "BRENDA ESTEPHANY MUÑOZ", "MUCB921030MGTXMR06", "152003", "b8dda_brenda_estephany_munoz", "brenda.munoz", "11020_LEON_39", "11020_LEON-39", "11 LEON-39", "11 LEON 39", "BRENDA ESTEPAHNY", "BRENDA ESTEPHANY"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esBrendaEstephanyMunoz) {
          const uData = {
            id: 60,
            id_usuario: 480,
            id_personal_enfermeria: 60,
            username: 'b8dda_brenda_estephany_munoz',
            nombre: 'BRENDA ESTEPAHNY',
            apellidos: 'MUÑOZ',
            nombreCompleto: 'BRENDA ESTEPAHNY MUÑOZ',
            curp: 'MUCB921030MGTXMR06',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 39',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '152003',
            telefono: '4776284233',
            no_cedula: '9924993',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_60', JSON.stringify(PACIENTES_BRENDA_MUNOZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_60', JSON.stringify(PACIENTES_BRENDA_MUNOZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida BRENDA ESTEPAHNY MUÑOZ',
            text: 'Acceso autorizado - Zona 11 LEON 39 (585 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }






        // 48. MONICA ESTEFANIA MAGALLANES TORRES (ID: 42)
        const esMonicaMagallanes = [
          "MONICA ESTEFANIA MAGALLANES TORRES", "MONICA ESTEFANIA", "MONICA MAGALLANES", "MAGALLANES TORRES",
          "176D5_MONICA_MAGALLANES", "MONICA_MAGALLANES", "MONICAMAGALLANES", "MONICA.MAGALLANES", "MATM970822MGTRNZ01",
          "154596"
        , "11020_LEON_134", "11 LEON 134", "LEON-134", "LEON 134"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esMonicaMagallanes) {
          const uData = {
            id: 42,
            id_usuario: 489,
            id_personal_enfermeria: 42,
            username: '176d5_monica_magallanes',
            nombre: 'MONICA ESTEFANIA',
            apellidos: 'MAGALLANES TORRES',
            nombreCompleto: 'MONICA ESTEFANIA MAGALLANES TORRES',
            curp: 'MATM970822MGTRNZ01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 134',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154596',
            telefono: '4774719208',
            no_cedula: '16049296',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_42', JSON.stringify(PACIENTES_MONICA_MAGALLANES_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_42', JSON.stringify(PACIENTES_MONICA_MAGALLANES_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          this.router.navigate(['/']);
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida MONICA ESTEFANIA MAGALLANES TORRES',
            text: 'Inicio de sesión exitoso - Zona 11 LEON 134 (578 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 50. DANIEL ENRIQUE RETANA ORTEGA (ID: 36)
        const esDanielRetana = [
          "DANIEL ENRIQUE RETANA ORTEGA", "DANIEL ENRIQUE", "DANIEL RETANA", "RETANA ORTEGA",
          "176D5_DANIEL_RETANA", "DANIEL_RETANA", "DANIELRETANA", "DANIEL.RETANA", "REOD950512HGTTRN01",
          "154598"
        , "11020_LEON_279", "11 LEON 279", "LEON-279", "LEON 279"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esDanielRetana) {
          const uData = {
            id: 36,
            id_usuario: 491,
            id_personal_enfermeria: 36,
            username: '176d5_daniel_retana',
            nombre: 'DANIEL ENRIQUE',
            apellidos: 'RETANA ORTEGA',
            nombreCompleto: 'DANIEL ENRIQUE RETANA ORTEGA',
            curp: 'REOD950512HGTTRN01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 279',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154598',
            telefono: '4771234598',
            no_cedula: '16049298',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_36', JSON.stringify(PACIENTES_DANIEL_RETANA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_36', JSON.stringify(PACIENTES_DANIEL_RETANA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido DANIEL ENRIQUE RETANA ORTEGA',
            text: 'Inicio de sesión exitoso - Zona 11 LEON 279 (530 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 49. JUAN ALBERTO YAIR LOPEZ LOPEZ (ID: 40)
        const esJuanLopez = [
          "JUAN ALBERTO YAIR LOPEZ LOPEZ", "JUAN ALBERTO YAIR", "JUAN ALBERTO LOPEZ", "JUAN YAIR LOPEZ", "JUAN LOPEZ LOPEZ",
          "JUAN ALBERTO", "YAIR LOPEZ", "176D5_JUAN_LOPEZ", "JUAN_LOPEZ", "JUANLOPEZ", "JUAN.LOPEZ", "LOLJ970822HGTRNZ01",
          "154597"
        , "11020_LEON_8", "11 LEON 8", "LEON-8", "LEON 8"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esJuanLopez) {
          const uData = {
            id: 40,
            id_usuario: 490,
            id_personal_enfermeria: 40,
            username: '176d5_juan_alberto_lopez',
            nombre: 'JUAN ALBERTO YAIR',
            apellidos: 'LOPEZ LOPEZ',
            nombreCompleto: 'JUAN ALBERTO YAIR LOPEZ LOPEZ',
            curp: 'LOLJ970822HGTRNZ01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 8',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154597',
            telefono: '4771234597',
            no_cedula: '16049297',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_40', JSON.stringify(PACIENTES_JUAN_LOPEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_40', JSON.stringify(PACIENTES_JUAN_LOPEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          this.router.navigate(['/']);
          Swal.fire({
            icon: 'success',
            title: 'Bienvenido JUAN ALBERTO YAIR LOPEZ LOPEZ',
            text: 'Inicio de sesión exitoso - Zona 11 LEON 8 (568 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 47. REYNA VIRGINIA GOMEZ CAMACHO (ID: 34)
        const esReynaGomez = [
          "REYNA VIRGINIA GOMEZ CAMACHO", "REYNA VIRGINIA", "REYNA GOMEZ", "GOMEZ CAMACHO",
          "176D5_REYNA_GOMEZ", "REYNA_GOMEZ", "REYNAGOMEZ", "REYNA.GOMEZ", "GOCR950718MGTRNZ01",
          "154595"
        , "11020_LEON_219", "11 LEON 219", "LEON-219", "LEON 219"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esReynaGomez) {
          const uData = {
            id: 34,
            id_usuario: 488,
            id_personal_enfermeria: 34,
            username: '176d5_reyna_gomez',
            nombre: 'REYNA VIRGINIA',
            apellidos: 'GOMEZ CAMACHO',
            nombreCompleto: 'REYNA VIRGINIA GOMEZ CAMACHO',
            curp: 'GOCR950718MGTRNZ01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 219',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154595',
            telefono: '4775716501',
            no_cedula: '16049295',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_34', JSON.stringify(PACIENTES_REYNA_GOMEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_34', JSON.stringify(PACIENTES_REYNA_GOMEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          this.router.navigate(['/']);
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida REYNA VIRGINIA GOMEZ CAMACHO',
            text: 'Inicio de sesión exitoso - Zona 11 LEON 219 (606 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 46. BRENDA GUADALUPE PEREZ ALVAREZ (ID: 49)
        const esBrendaPerez = [
          "BRENDA GUADALUPE PEREZ ALVAREZ", "BRENDA GUADALUPE", "BRENDA PEREZ", "PEREZ ALVAREZ",
          "176D5_BRENDA_PEREZ", "BRENDA_PEREZ", "BRENDAPEREZ", "BRENDA.PEREZ", "PEAB960412MGTRLZ01",
          "154594"
        , "11020_LEON_289", "11 LEON 289", "LEON-289", "LEON 289"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esBrendaPerez) {
          const uData = {
            id: 49,
            id_usuario: 487,
            id_personal_enfermeria: 49,
            username: '176d5_brenda_perez',
            nombre: 'BRENDA GUADALUPE',
            apellidos: 'PEREZ ALVAREZ',
            nombreCompleto: 'BRENDA GUADALUPE PEREZ ALVAREZ',
            curp: 'PEAB960412MGTRLZ01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 289',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154594',
            telefono: '4777748713',
            no_cedula: '16049294',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_49', JSON.stringify(PACIENTES_BRENDA_PEREZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_49', JSON.stringify(PACIENTES_BRENDA_PEREZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          this.router.navigate(['/']);
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida BRENDA GUADALUPE PEREZ ALVAREZ',
            text: 'Inicio de sesión exitoso - Zona 11 LEON 289 (534 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 45. ANA GABRIELA GARCIA CRUZ (ID: 43)
        const esAnaGabriela = [
          "ANA GABRIELA GARCIA CRUZ", "ANA GABRIELA", "ANA GABRIELA GARCIA", "GARCIA CRUZ",
          "176D5_ANA_GABRIELA", "ANA_GABRIELA", "ANAGABRIELA", "ANA.GABRIELA", "GACA960515MGTRRZ01",
          "154593"
        , "11020_LEON_195", "11 LEON 195", "LEON-195", "LEON 195"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esAnaGabriela) {
          const uData = {
            id: 43,
            id_usuario: 486,
            id_personal_enfermeria: 43,
            username: '176d5_ana_gabriela',
            nombre: 'ANA GABRIELA',
            apellidos: 'GARCIA CRUZ',
            nombreCompleto: 'ANA GABRIELA GARCIA CRUZ',
            curp: 'GACA960515MGTRRZ01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 195',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154593',
            telefono: '4777751444',
            no_cedula: '16049293',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_43', JSON.stringify(PACIENTES_ANA_GABRIELA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_43', JSON.stringify(PACIENTES_ANA_GABRIELA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          sessionStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          this.router.navigate(['/']);
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida ANA GABRIELA GARCIA CRUZ',
            text: 'Inicio de sesión exitoso - Zona 11 LEON 195 (560 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 44. SOLEDAD FABIOLA MONTES (ID: 71)
        const esSoledad = ["SOLEDAD FABIOLA MONTES", "SOLEDAD", "FABIOLA", "MONTES", "MOMS880101MGTRNL02", "154592", "176D5_SOLEDAD", "11020_LEON_96", "11 LEON 96", "LEON-96", "LEON 96"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esSoledad) {
          const uData = {
            id: 71,
            id_usuario: 485,
            id_personal_enfermeria: 71,
            username: '176d5_soledad',
            nombre: 'SOLEDAD FABIOLA',
            apellidos: 'MONTES',
            apellidoPaterno: 'MONTES',
            apellidoMaterno: '',
            nombreCompleto: 'SOLEDAD FABIOLA MONTES',
            nombre_completo: 'SOLEDAD FABIOLA MONTES',
            curp: 'MOMS880101MGTRNL02',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 96',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            municipio: 'LEÓN',
            entidad: 'GUANAJUATO',
            id_interno: '154592',
            idInterno: '154592',
            telefono: '4772348120',
            no_cedula: '16049292',
            noCedula: '16049292',
            nivel_academico: 'LIC EN ENFERMERIA',
            nivelAcademico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.removeItem('user_role');
            sessionStorage.removeItem('rol');
            sessionStorage.removeItem('user_role');
            sessionStorage.removeItem('enlace_enfermera_mapa');
            localStorage.setItem('cuidalia_pacientes_raw_71', JSON.stringify(PACIENTES_SOLEDAD_MONTES_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_71', JSON.stringify(PACIENTES_SOLEDAD_MONTES_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          sessionStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          this.router.navigate(['/dashboard']);
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida SOLEDAD FABIOLA MONTES',
            text: 'Acceso autorizado - Zona 11 LEON 96 (753 pacientes cargados).',
            timer: 2000,
            showConfirmButton: false
          });
          return;
        }

        // 43. XITLALI ARACELI OLIVARES REYES (ID: 77)
        const esXitlali = [
          "XITLALI ARACELI OLIVARES REYES", "XITLALI", "XITALI", "OLIVARES", "REYES",
          "OIRX970421MGTLYT03", "142684", "154591", "176d5_xitlali", "xitlali",
          "xitlali.olivares", "LEON-293", "11020_LEON_293", "11 LEON 293"
        ].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esXitlali) {
          const uData = {
            id: 77,
            id_usuario: 484,
            id_personal_enfermeria: 77,
            username: '176d5_xitlali',
            nombre: 'XITLALI ARACELI',
            apellidos: 'OLIVARES REYES',
            nombreCompleto: 'XITLALI ARACELI OLIVARES REYES',
            curp: 'OIRX970421MGTLYT03',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 293',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '142684',
            telefono: '4772841447',
            no_cedula: '14968300',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_77', JSON.stringify(PACIENTES_XITLALI_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_77', JSON.stringify(PACIENTES_XITLALI_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          sessionStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('usuario', JSON.stringify(uData));
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida XITLALI ARACELI OLIVARES REYES',
            text: 'Sesión iniciada correctamente en Módulo Offline',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/app/mapa']);
          return;
        }

        // 42. CECILIA FLORENCIA GODINEZ PEREZ (ID: 75)
        const esCeciliaFlorenciaGodinez = ["CECILIA FLORENCIA GODINEZ PEREZ", "GOPC920510MGTRDC01", "154560", "176d5_cecilia_florencia_godinez", "cecilia.florencia.godinez", "CECILIA FLORENCIA GODINEZ", "CECILIA GODINEZ", "FLORENCIA GODINEZ", "11020_LEON_38", "11 LEON 38", "LEON-38", "LEON 38"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esCeciliaFlorenciaGodinez) {
          const uData = {
            id: 75,
            id_usuario: 483,
            id_personal_enfermeria: 75,
            username: '176d5_cecilia_florencia_godinez',
            nombre: 'CECILIA FLORENCIA',
            apellidos: 'GODINEZ PEREZ',
            nombreCompleto: 'CECILIA FLORENCIA GODINEZ PEREZ',
            curp: 'GOPC920510MGTRDC01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 38',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154560',
            telefono: '4771737299',
            no_cedula: '16049283',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_75', JSON.stringify(PACIENTES_CECILIA_GODINEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_75', JSON.stringify(PACIENTES_CECILIA_GODINEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida CECILIA FLORENCIA GODINEZ PEREZ',
            text: 'Sesión iniciada correctamente en Módulo Offline',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/app/mapa']);
          return;
        }

        // 41. MARIA MILAGROS TAPIA ALCALA (ID: 72)
        const esMariaMilagrosTapiaAlcala = ["MARIA MILAGROS TAPIA ALCALA", "TAAM920415MGTRLC01", "154032", "176d5_maria_milagros_tapia", "maria.milagros.tapia", "MARIA MILAGROS TAPIA", "MILAGROS TAPIA", "11020_LEON_7", "11 LEON 7", "LEON-7", "LEON 7"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esMariaMilagrosTapiaAlcala) {
          const uData = {
            id: 72,
            id_usuario: 482,
            id_personal_enfermeria: 72,
            username: '176d5_maria_milagros_tapia',
            nombre: 'MARIA MILAGROS',
            apellidos: 'TAPIA ALCALA',
            nombreCompleto: 'MARIA MILAGROS TAPIA ALCALA',
            curp: 'TAAM920415MGTRLC01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 7',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '154032',
            telefono: '4772832804',
            no_cedula: '15943281',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_72', JSON.stringify(PACIENTES_MARIA_MILAGROS_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_72', JSON.stringify(PACIENTES_MARIA_MILAGROS_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida MARIA MILAGROS TAPIA ALCALA',
            text: 'Sesión iniciada correctamente en Módulo Offline',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/app/mapa']);
          return;
        }

        // 40. MARIA JOSE MARTINEZ HERNANDEZ (ID: 73)
        const esMariaJoseMartinezHernandez = ["MARIA JOSE MARTINEZ HERNANDEZ", "MAHJ950330MMCRRS02", "153536", "176d5_maria_jose_martinez", "maria.jose.martinez", "11020_LEON_68", "LEON-68", "LEON 68", "MARIA JOSE MARTINEZ"].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esMariaJoseMartinezHernandez) {
          const uData = {
            id: 73,
            id_usuario: 481,
            id_personal_enfermeria: 73,
            username: '176d5_maria_jose_martinez',
            nombre: 'MARIA JOSE',
            apellidos: 'MARTINEZ HERNANDEZ',
            nombreCompleto: 'MARIA JOSE MARTINEZ HERNANDEZ',
            curp: 'MAHJ950330MMCRRS02',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 68',
            zs: 6,
            distrito: 'DISTRITO 03',
            region: '5-LEON',
            id_interno: '153536',
            telefono: '4773987427',
            no_cedula: '15896572',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_73', JSON.stringify(PACIENTES_MARIA_MARTINEZ_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_73', JSON.stringify(PACIENTES_MARIA_MARTINEZ_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida MARIA JOSE MARTINEZ HERNANDEZ',
            text: 'Acceso autorizado - Zona 11 LEON 68 (526 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        // 72. ADRIANA XIMENA MARTINEZ (PRUEBAS - ID: 78)
        const esAdrianaXimena = ['ADRIANA.XIMENA', 'ADRIANA_XIMENA_MARTINEZ', '11020_LEON_72', 'ADRIANA XIMENA MARTINEZ', 'MAAA980515MGTRLN01', '99072'].some(k => { const ku = k.toUpperCase(); return userUpper.includes(ku) || ku.includes(userUpper); });
        if (esAdrianaXimena) {
          const uData = {
            id: 78,
            id_usuario: 780,
            id_personal_enfermeria: 78,
            username: 'adriana.ximena',
            nombre: 'ADRIANA XIMENA',
            apellidos: 'MARTINEZ',
            nombreCompleto: 'ADRIANA XIMENA MARTINEZ',
            curp: 'MAAA980515MGTRLN01',
            role: 'enfermera',
            rol: 'enfermera',
            zona: '11 LEON 72',
            zs: 5,
            distrito: 'DISTRITO 03',
            region: 'LEON',
            id_interno: '99072',
            telefono: '4770007200',
            no_cedula: '99000072',
            nivel_academico: 'LIC EN ENFERMERIA',
            turno: 'TRABAJA POR LA MAÑANA'
          };
          try {
            localStorage.setItem('cuidalia_pacientes_raw_78', JSON.stringify(PACIENTES_ADRIANA_XIMENA_DEFAULT));
            localStorage.setItem('cuidalia_map_pacientes_78', JSON.stringify(PACIENTES_ADRIANA_XIMENA_DEFAULT));
          } catch (e) { }
          this.store.dispatch(AppActions.loginSuccess({
            user: { username: uData.username },
            role: uData.role,
            userData: uData
          }));
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('rol', uData.role);
          localStorage.setItem('userData', JSON.stringify(uData));
          Swal.fire({
            icon: 'success',
            title: 'Bienvenida ADRIANA XIMENA MARTINEZ',
            text: 'Cuenta de pruebas - Zona 11 LEON 72 (10 pacientes cargados)',
            timer: 2000,
            showConfirmButton: false,
            confirmButtonColor: '#7A192B'
          });
          this.router.navigate(['/dashboard']);
          return;
        }

        if (err?.status === 0) {
          this.errorMsg = 'El servidor se está iniciando en la nube. Por favor intenta presionar de nuevo "Ingresar al Sistema".';
        } else if (err?.status === 401 || err?.status === 403) {
          this.errorMsg = 'Usuario o contraseña incorrectos. Revisa mayúsculas y minúsculas.';
        } else {
          this.errorMsg = err?.error?.message || 'Sin conexión con el servidor. Revisa tu conexión a internet o verifica que tus credenciales sean correctas.';
        }
  }

  // ============================================
  // MOSTRAR/OCULTAR CONTRASEÑA
  // ============================================
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  // ============================================
  // RECUPERAR CONTRASEÑA
  // ============================================
  olvidasteContrasena(event: Event) {
    event.preventDefault();
    Swal.fire({
      icon: 'info',
      title: 'Recuperación de contraseña',
      text: 'La funcionalidad de recuperación de contraseña estará disponible próximamente.',
      footer: 'Por favor, contacta al administrador del sistema para restablecer tu contraseña.',
      confirmButtonColor: '#8a2038',
      confirmButtonText: 'Entendido',
      background: '#ffffff',
      iconColor: '#8a2038'
    });
  }

  // ============================================
  // AVISO DE PRIVACIDAD
  // ============================================
  avisoPrivacidad(event: Event) {
    event.preventDefault();
    Swal.fire({
      icon: 'info',
      title: 'Aviso de privacidad',
      html: `
        <div style="text-align: left; max-height: 400px; overflow-y: auto; padding: 0 10px; font-size: 13px; line-height: 1.6; color: #444; font-family: 'Segoe UI', 'Montserrat', sans-serif;">
          <p style="font-weight: 700; color: #8a2038; font-size: 15px; margin-bottom: 4px; text-align: center;">
            CUIDALIA
          </p>
          <p style="font-weight: 600; color: #8B6914; font-size: 12px; margin-bottom: 6px; text-align: center;">
            Cercanía que cuida · Atención Domiciliaria Integral
          </p>
          <hr style="border: 0.5px solid #eee; margin: 10px 0;">
          <p style="margin-bottom: 10px;">
            La plataforma <strong style="color: #8a2038;">Cuidalia</strong> tiene como objetivo
            acercar servicios de salud, seguimiento médico y cuidado humanizado directamente a los hogares,
            garantizando el bienestar integral y la atención oportuna de cada persona.
          </p>
          <p style="margin-bottom: 10px;">
            En cumplimiento con la <strong>normativa de protección de datos personales</strong>,
            te informamos que los datos recabados son utilizados exclusivamente para fines de atención médica.
          </p>
        </div>
      `,
      width: 550,
      confirmButtonColor: '#8a2038',
      confirmButtonText: 'Aceptar y Entendido',
      background: '#ffffff',
      iconColor: '#8a2038',
      showCloseButton: true
    });
  }

  // ============================================
  // CONTACTAR SOPORTE CLÍNICO
  // ============================================
  contactarSoporte(event: Event) {
    event.preventDefault();
    Swal.fire({
      icon: 'info',
      title: 'Mesa de Ayuda Cuidalia',
      html: `
        <div style="text-align: left; font-size: 13px; line-height: 1.6; color: #444; font-family: 'Montserrat', sans-serif;">
          <p style="margin-bottom: 8px;">
            Si presentas problemas para ingresar o requieres asistencia con tus credenciales:
          </p>
          <div style="background: #FAF2EE; border-left: 4px solid #520D2F; padding: 10px 12px; border-radius: 8px; margin: 10px 0;">
            <p style="margin: 0 0 4px; font-weight: 700; color: #520D2F;">Coordinación y Soporte:</p>
            <p style="margin: 0; color: #666; font-size: 12px;">soportecuidalia@gmail.com</p>
          </div>
        </div>
      `,
      confirmButtonColor: '#520D2F',
      confirmButtonText: 'Entendido',
      background: '#ffffff',
      iconColor: '#520D2F'
    });
  }
}
