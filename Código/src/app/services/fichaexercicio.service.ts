import { Injectable } from '@angular/core';
import { Fichaexercicio } from '../model/fichaexercicio';
import { firstValueFrom } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FichaexercicioService {

  httpHeaders = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  }

  url: string = `${environment.apiUrl}/fichaexercicio`;

  constructor(private httpClient: HttpClient) { }

  async salvar(fichaexercicio: Fichaexercicio): Promise<Fichaexercicio> {
    
      return await firstValueFrom(this.httpClient.post<Fichaexercicio>(this.url, JSON.stringify(fichaexercicio), this.httpHeaders));
    
  }

  async listar(): Promise<Fichaexercicio[]> {
    const res = await firstValueFrom(this.httpClient.get<Fichaexercicio[]>(this.url));
    return Array.isArray(res) ? res : [];
  }

  async buscarPorId(id: number): Promise<Fichaexercicio[]> {
    let urlAuxiliar = this.url + "/ficha/" + id;
    const res = await firstValueFrom(this.httpClient.get<Fichaexercicio[]>(urlAuxiliar));
    return Array.isArray(res) ? res : [];
  }


}