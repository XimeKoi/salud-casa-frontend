import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Distrito {
    id: number;
    nombre: string;
    lat: number;
    lng: number;
    zoom: number;
    idEnfermera: number;
    secciones?: string[];
}

@Injectable({
    providedIn: 'root'
})
export class DistritoService {
    // ⭐ CAMBIADO: Distrito 11 en lugar de 3
    private distritoActual: Distrito = {
        id: 11,
        nombre: 'Distrito 11',
        lat: 21.1165,
        lng: -101.6865,
        zoom: 15,
        idEnfermera: 1,
        secciones: ['277']
    };

    private distritoSubject = new BehaviorSubject<Distrito>(this.distritoActual);
    distrito$ = this.distritoSubject.asObservable();

    constructor() {
        console.log(`📌 Distrito actual: ${this.distritoActual.nombre}`);
    }

    getDistritoActual(): Distrito {
        try {
            const rol = (localStorage.getItem('rol') || '').toLowerCase();
            const userStr = localStorage.getItem('userData');
            let userObj: any = null;
            if (userStr) {
                userObj = JSON.parse(userStr);
            }
            const uRole = (userObj?.role || '').toLowerCase();
            const esEnlace = rol === 'enlace' || rol === 'distrital' || uRole === 'enlace' || uRole === 'distrital';

            if (esEnlace) {
                const saved = sessionStorage.getItem('enlace_enfermera_mapa');
                if (saved && !isNaN(Number(saved)) && Number(saved) > 0) {
                    this.distritoActual.idEnfermera = Number(saved);
                } else {
                    this.distritoActual.idEnfermera = 1;
                }
                return this.distritoActual;
            }

            if (userObj) {
                const id = userObj.id_personal_enfermeria || userObj.id || 1;
                this.distritoActual.idEnfermera = Number(id);
            }
        } catch (e) {
            console.error('Error parsing userData in DistritoService', e);
        }
        return this.distritoActual;
    }

    setEnfermeraId(id: number): void {
        this.distritoActual.idEnfermera = Number(id);
        this.distritoSubject.next({ ...this.distritoActual });
    }

    getDistritos(): Distrito[] {
        return [this.distritoActual];
    }

    setDistrito(id: number): void {
        if (id === 11) {
            this.distritoSubject.next(this.distritoActual);
        }
    }
}