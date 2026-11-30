// src/app/services/notificaciones.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, interval, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface EstadoPersistenciaNotificaciones {
    eliminadas: number[];
    leidas: Record<string, boolean>;
}

export interface Notificacion {
    id: number;
    titulo: string;
    mensaje: string;
    tipo: string;
    prioridad: string;
    leida: boolean;
    usuarioId?: number;
    usuario_id?: number;
    metadata: any;
    url?: string;
    createdAt: string;
    tiempo?: string;
}

@Injectable({
    providedIn: 'root'
})
export class NotificacionesService {
    private notificacionesSubject = new BehaviorSubject<Notificacion[]>([]);
    private contadorSubject = new BehaviorSubject<any>({ total: 0, noLeidas: 0, urgentes: 0 });

    // ⭐⭐⭐ USAR ENVIRONMENT ⭐⭐⭐
    private apiUrl = environment.apiUrl;

    private usuarioIdOverride: number | null = null;
    private lastLoadedUserId: number | null = null;
    private allNotificaciones: Notificacion[] = [];
    private pageSize: number = 10;
    private currentPage: number = 1;
    private hasMore: boolean = true;
    private totalItems: number = 0;

    constructor(private http: HttpClient) {
        console.log('🌍 [NotificacionesService] API URL:', this.apiUrl);
        this.cargarNotificaciones();
        interval(30000).subscribe(() => this.cargarNotificaciones());
    }

    /**
     * Obtiene dinámicamente el ID del usuario actualmente autenticado (nunca comparte notificaciones entre perfiles)
     */
    public obtenerUsuarioIdActual(): number {
        if (this.usuarioIdOverride !== null && this.usuarioIdOverride > 0) {
            return this.usuarioIdOverride;
        }
        try {
            const raw = localStorage.getItem('userData') || localStorage.getItem('usuario') || sessionStorage.getItem('usuario');
            if (raw) {
                const u = JSON.parse(raw);
                const id = Number(u.id_usuario || u.id_personal_enfermeria || u.id || 0);
                if (!isNaN(id) && id > 0) return id;
            }
        } catch { }
        return 0;
    }

    /**
     * Clave de caché aislada por usuario para que cada perfil vea únicamente sus propias notificaciones
     */
    public obtenerClaveCacheUsuario(uid?: number): string {
        const id = uid !== undefined ? uid : this.obtenerUsuarioIdActual();
        return `notificacionesCache_u_${id || 'anon'}`;
    }

    public obtenerClaveEstadoUsuario(uid?: number): string {
        const id = uid !== undefined ? uid : this.obtenerUsuarioIdActual();
        return `notificacionesEstado_u_${id || 'anon'}`;
    }

    public leerEstadoPersistente(uid?: number): EstadoPersistenciaNotificaciones {
        try {
            const raw = localStorage.getItem(this.obtenerClaveEstadoUsuario(uid));
            if (raw) {
                const parsed = JSON.parse(raw);
                return {
                    eliminadas: Array.isArray(parsed?.eliminadas) ? parsed.eliminadas.map(Number) : [],
                    leidas: parsed?.leidas && typeof parsed.leidas === 'object' ? parsed.leidas : {}
                };
            }
        } catch { }
        return { eliminadas: [], leidas: {} };
    }

    private guardarEstadoPersistente(estado: EstadoPersistenciaNotificaciones, uid?: number): void {
        try {
            localStorage.setItem(this.obtenerClaveEstadoUsuario(uid), JSON.stringify(estado));
        } catch { }
    }

    /**
     * Aplica eliminaciones y cambios de leída/no leída guardados localmente sobre cualquier lista de notificaciones
     */
    public aplicarEstadoPersistente(lista: Notificacion[], uid?: number): Notificacion[] {
        if (!Array.isArray(lista)) return [];
        const estado = this.leerEstadoPersistente(uid);
        const setEliminadas = new Set<number>(estado.eliminadas);
        return lista
            .filter(n => !setEliminadas.has(Number(n.id)))
            .map(n => {
                const key = String(n.id);
                if (Object.prototype.hasOwnProperty.call(estado.leidas, key)) {
                    return { ...n, leida: Boolean(estado.leidas[key]) };
                }
                return n;
            });
    }

    private actualizarMemoriaYContadorDesdeServicio(uid?: number): void {
        const cacheKey = this.obtenerClaveCacheUsuario(uid);
        let enlaceCache: Notificacion[] = [];
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed)) {
                    enlaceCache = parsed.filter((n: Notificacion) => Number(n.id) >= 880000);
                }
            }
        } catch { }
        const combinadas = this.aplicarEstadoPersistente([...enlaceCache, ...this.allNotificaciones], uid);
        const total = combinadas.length;
        const noLeidas = combinadas.filter(n => !n.leida).length;
        const urgentes = combinadas.filter(n => n.prioridad === 'urgente' || n.prioridad === 'alta').length;
        this.contadorSubject.next({ total, noLeidas, urgentes });
        try {
            localStorage.setItem(cacheKey, JSON.stringify(combinadas));
        } catch { }
    }

    public registrarEliminadas(ids: number[], uid?: number): void {
        if (!ids || ids.length === 0) return;
        const estado = this.leerEstadoPersistente(uid);
        const setElim = new Set<number>(estado.eliminadas);
        ids.forEach(rawId => {
            const id = Number(rawId);
            setElim.add(id);
            delete estado.leidas[String(id)];
        });
        estado.eliminadas = Array.from(setElim);
        this.guardarEstadoPersistente(estado, uid);

        // Actualizar estado en memoria y caché inmediatamente
        this.allNotificaciones = this.allNotificaciones.filter(n => !setElim.has(Number(n.id)));
        this.totalItems = this.allNotificaciones.length;
        this.mostrarPagina(1);
        this.actualizarMemoriaYContadorDesdeServicio(uid);
    }

    public registrarEstadoLeida(ids: number[], leida: boolean, uid?: number): void {
        if (!ids || ids.length === 0) return;
        const estado = this.leerEstadoPersistente(uid);
        const setIds = new Set<number>(ids.map(Number));
        setIds.forEach(id => {
            estado.leidas[String(id)] = leida;
        });
        this.guardarEstadoPersistente(estado, uid);

        // Actualizar estado en memoria inmediatamente
        this.allNotificaciones = this.allNotificaciones.map(n =>
            setIds.has(Number(n.id)) ? { ...n, leida } : n
        );
        this.mostrarPagina(this.currentPage);
        this.actualizarMemoriaYContadorDesdeServicio(uid);
    }

    public sincronizarContadorExterno(lista: Notificacion[], uid?: number): void {
        const filtrada = this.aplicarEstadoPersistente(lista, uid);
        const total = filtrada.length;
        const noLeidas = filtrada.filter(n => !n.leida).length;
        const urgentes = filtrada.filter(n => n.prioridad === 'urgente' || n.prioridad === 'alta').length;
        this.contadorSubject.next({ total, noLeidas, urgentes });
        try {
            localStorage.setItem(this.obtenerClaveCacheUsuario(uid), JSON.stringify(filtrada));
        } catch { }
    }

    private filtrarParaUsuario(lista: Notificacion[], uid: number): Notificacion[] {
        if (!Array.isArray(lista) || !uid) return [];
        return lista.filter(n => {
            const owner = Number(n.usuarioId ?? n.usuario_id ?? n.metadata?.usuarioId ?? 0);
            // Si la notificación trae propietario explícito, solo mostrarla si coincide con el usuario activo
            if (owner > 0 && owner !== uid) return false;
            return true;
        });
    }

    public limpiarEstadoEnMemoria(): void {
        this.allNotificaciones = [];
        this.totalItems = 0;
        this.currentPage = 1;
        this.hasMore = false;
        this.lastLoadedUserId = null;
        this.notificacionesSubject.next([]);
        this.contadorSubject.next({ total: 0, noLeidas: 0, urgentes: 0 });
    }

    getNotificacionesSnapshot(): Notificacion[] {
        return this.notificacionesSubject.getValue();
    }

    cargarNotificaciones() {
        const uid = this.obtenerUsuarioIdActual();
        if (!uid) {
            this.limpiarEstadoEnMemoria();
            return;
        }

        if (this.lastLoadedUserId !== uid) {
            this.allNotificaciones = [];
            this.notificacionesSubject.next([]);
            this.contadorSubject.next({ total: 0, noLeidas: 0, urgentes: 0 });
            this.lastLoadedUserId = uid;
        }

        const cacheKey = this.obtenerClaveCacheUsuario(uid);
        this.currentPage = 1;
        this.allNotificaciones = [];
        this.hasMore = true;
        this.totalItems = 0;

        this.obtenerNotificaciones().subscribe({
            next: (response: any) => {
                // Evitar condiciones de carrera si cambió el usuario mientras respondía el backend
                if (this.obtenerUsuarioIdActual() !== uid) return;

                let data: Notificacion[] = [];
                if (response && response.data && Array.isArray(response.data)) {
                    data = response.data;
                } else if (Array.isArray(response)) {
                    data = response;
                }

                data = this.filtrarParaUsuario(data, uid);

                // Combinar con las notificaciones locales exclusivas de este usuario (si existen)
                let locales: Notificacion[] = [];
                try {
                    const cached = localStorage.getItem(cacheKey);
                    if (cached) {
                        const parsed = JSON.parse(cached);
                        if (Array.isArray(parsed)) {
                            locales = this.filtrarParaUsuario(parsed, uid);
                        }
                    }
                } catch { }

                const idsBackend = new Set(data.map(n => n.id));
                const soloLocales = locales.filter(n => !idsBackend.has(n.id) && n.id < 880000);
                const combinadasRaw = [...data, ...soloLocales].sort(
                    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
                );
                const combinadas = this.aplicarEstadoPersistente(combinadasRaw, uid);

                // Mantener intactas las notificaciones de incidencias en caché si existen para el contador del header
                const enlaceCache = this.aplicarEstadoPersistente(locales.filter(n => n.id >= 880000), uid);
                const paraContador = [...enlaceCache, ...combinadas];

                this.allNotificaciones = combinadas;
                this.totalItems = combinadas.length;
                this.hasMore = combinadas.length > this.pageSize;
                this.mostrarPagina(1);

                const noLeidas = paraContador.filter(n => !n.leida).length;
                const urgentes = paraContador.filter(n => n.prioridad === 'urgente' || n.prioridad === 'alta').length;
                this.contadorSubject.next({ total: paraContador.length, noLeidas, urgentes });

                try {
                    localStorage.setItem(cacheKey, JSON.stringify(paraContador));
                } catch { }
            },
            error: () => {
                if (this.obtenerUsuarioIdActual() !== uid) return;
                const cached = localStorage.getItem(cacheKey);
                if (cached) {
                    try {
                        const data = this.aplicarEstadoPersistente(this.filtrarParaUsuario(JSON.parse(cached), uid), uid);
                        this.allNotificaciones = data.filter(n => n.id < 880000);
                        this.totalItems = this.allNotificaciones.length;
                        this.hasMore = this.allNotificaciones.length > this.pageSize;
                        this.mostrarPagina(1);
                        const noLeidas = data.filter(n => !n.leida).length;
                        const urgentes = data.filter(n => n.prioridad === 'urgente' || n.prioridad === 'alta').length;
                        this.contadorSubject.next({ total: data.length, noLeidas, urgentes });
                        return;
                    } catch { }
                }
                this.allNotificaciones = [];
                this.totalItems = 0;
                this.hasMore = false;
                this.notificacionesSubject.next([]);
                this.contadorSubject.next({ total: 0, noLeidas: 0, urgentes: 0 });
            }
        });
    }

    mostrarPagina(page: number) {
        const start = (page - 1) * this.pageSize;
        const end = Math.min(start + this.pageSize, this.allNotificaciones.length);
        const pageData = this.allNotificaciones.slice(start, end);
        this.notificacionesSubject.next(pageData);
        this.currentPage = page;
        this.hasMore = end < this.allNotificaciones.length;
    }

    cargarMasNotificaciones() {
        if (!this.hasMore) return;
        this.currentPage++;
        this.mostrarPagina(this.currentPage);
    }

    obtenerContador(): Observable<any> {
        const uid = this.obtenerUsuarioIdActual();
        return this.http.get(`${this.apiUrl}/notificaciones/contador/${uid}`);
    }

    obtenerNotificaciones(): Observable<any> {
        const uid = this.obtenerUsuarioIdActual();
        return this.http.get(`${this.apiUrl}/notificaciones/usuario/${uid}`);
    }

    getNotificaciones(): Observable<Notificacion[]> {
        return this.notificacionesSubject.asObservable();
    }

    getContador(): Observable<any> {
        return this.contadorSubject.asObservable();
    }

    marcarLeida(id: number): Observable<any> {
        this.registrarEstadoLeida([id], true);
        return this.http.patch(`${this.apiUrl}/notificaciones/${id}/leida`, {
            usuarioId: this.obtenerUsuarioIdActual()
        }).pipe(catchError(() => of({ ok: true, local: true })));
    }

    marcarTodasLeidas(): Observable<any> {
        const idsMemoria = this.allNotificaciones.map(n => n.id);
        if (idsMemoria.length > 0) {
            this.registrarEstadoLeida(idsMemoria, true);
        }
        return this.http.patch(`${this.apiUrl}/notificaciones/usuario/${this.obtenerUsuarioIdActual()}/leidas`, {})
            .pipe(catchError(() => of({ ok: true, local: true })));
    }

    eliminarNotificacion(id: number): Observable<any> {
        this.registrarEliminadas([id]);
        return this.http.delete(`${this.apiUrl}/notificaciones/${id}`, {
            body: { usuarioId: this.obtenerUsuarioIdActual() }
        }).pipe(catchError(() => of({ ok: true, local: true })));
    }

    cambiarEstado(id: number, leida: boolean): Observable<any> {
        this.registrarEstadoLeida([id], leida);
        return this.http.patch(`${this.apiUrl}/notificaciones/${id}/estado`, {
            leida,
            usuarioId: this.obtenerUsuarioIdActual()
        }).pipe(catchError(() => of({ ok: true, local: true })));
    }

    setUsuarioId(id: number) {
        this.usuarioIdOverride = id > 0 ? id : null;
        this.cargarNotificaciones();
    }

    resetPagination() {
        this.currentPage = 1;
        this.hasMore = true;
    }

    getHasMore(): boolean {
        return this.hasMore;
    }

    getTotalItems(): number {
        return this.totalItems;
    }
}