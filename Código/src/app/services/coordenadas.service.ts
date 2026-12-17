import { Injectable } from '@angular/core';
import { Coordenadas } from '../model/coordenadas';
import { firstValueFrom } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CoordenadasService {

  httpHeaders = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  }

  url: string = `${environment.apiUrl}/corridacoordenada`;

  constructor(private httpClient: HttpClient) { }

  async salvar(coordenada: Coordenadas): Promise<Coordenadas> {
    if (coordenada.IDCoordenada === 0) {
      console.log(this.url, JSON.stringify(coordenada), this.httpHeaders);
      return await firstValueFrom(this.httpClient.post<Coordenadas>(this.url, JSON.stringify(coordenada), this.httpHeaders));
    } else {
      return await firstValueFrom(this.httpClient.put<Coordenadas>(this.url, JSON.stringify(coordenada), this.httpHeaders));
    }
  }

  async salvarEmLote(idCorrida: number, coordenadas: Coordenadas[]): Promise<{ inserted: number }> {
    return await firstValueFrom(
      this.httpClient.post<{ inserted: number }>(
        `${this.url}/batch`,
        { IDCorrida: idCorrida, coordenadas },
        this.httpHeaders
      )
    );
  }

  async listar(id : number): Promise<Coordenadas[]> {
    let urlAuxiliar = this.url  +"/corrida/"+ id;
    const res = await firstValueFrom(this.httpClient.get<Coordenadas[]>(urlAuxiliar));
    return Array.isArray(res) ? res : [];
  }

  async buscarPorId(id: number): Promise<Coordenadas> {
    let urlAuxiliar = this.url + "/" + id;
    return await firstValueFrom(this.httpClient.get<Coordenadas>(urlAuxiliar));
  }

  async desativar(id: number): Promise<Coordenadas> {
    let urlAuxiliar = this.url + "/" + id ;
    return await firstValueFrom(this.httpClient.delete<Coordenadas>(urlAuxiliar));
  }


  encerrarAutenticacao() {
    localStorage.removeItem('usuarioAutenticado');
  }
}