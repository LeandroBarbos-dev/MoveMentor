import { Injectable } from '@angular/core';
import { Treino } from '../model/treino';
import { firstValueFrom } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TreinoService {

  httpHeaders = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  }

  url: string = `${environment.apiUrl}/treino`;

  constructor(private httpClient: HttpClient) { }

  async salvar(treino: Treino): Promise<Treino> {
    if (treino.IDTreino === 0) {
      console.log(this.url, JSON.stringify(treino), this.httpHeaders);
      return await firstValueFrom(this.httpClient.post<Treino>(this.url, JSON.stringify(treino), this.httpHeaders));
    } else {
      return await firstValueFrom(this.httpClient.put<Treino>(this.url, JSON.stringify(treino), this.httpHeaders));
    }
  }

  async listar(id : number): Promise<Treino[]> {
    let urlAuxiliar = this.url + "/usu/" + id;
    const res = await firstValueFrom(this.httpClient.get<Treino[]>(urlAuxiliar));
    return Array.isArray(res) ? res : [];
  }

  async buscarPorId(id: number): Promise<Treino> {
    let urlAuxiliar = this.url + "/byid/" + id;
    return await firstValueFrom(this.httpClient.get<Treino>(urlAuxiliar));
  }

  async buscarPorData(data: string, id : number): Promise<Treino> {
    let urlAuxiliar = this.url + "/bydate/" + data +"/"+id;
    
    return await firstValueFrom(this.httpClient.get<Treino>(urlAuxiliar));
  }

  async desativar(id: number): Promise<Treino> {
    let urlAuxiliar = this.url + "/" + id;
    return await firstValueFrom(this.httpClient.delete<Treino>(urlAuxiliar ));
  }

  encerrarAutenticacao() {
    localStorage.removeItem('usuarioAutenticado');
  }

  
}