import { Injectable } from '@angular/core';
import { Usuario } from '../model/usuario';
import { firstValueFrom } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';

interface AuthResponse {
  token: string;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  httpHeaders = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  url: string = `${environment.apiUrl}/usuario`;
  authUrl: string = `${environment.apiUrl}/auth`;

  constructor(private httpClient: HttpClient) {}

  async salvar(usuario: Usuario): Promise<Usuario> {
    const res = await firstValueFrom(
      this.httpClient.post<AuthResponse>(`${this.authUrl}/register`, usuario, this.httpHeaders)
    );
    if (res?.token) {
      localStorage.setItem('mm_token', res.token);
    }
    return res.usuario;
  }

  async atualizar(usuario: Usuario): Promise<Usuario> {
    return await firstValueFrom(
      this.httpClient.put<Usuario>(this.url, usuario, this.httpHeaders)
    );
  }

  async buscarPorId(id: number): Promise<Usuario> {
    return await firstValueFrom(this.httpClient.get<Usuario>(`${this.url}/byid/${id}`));
  }

  async excluir(id: number): Promise<Usuario> {
    return await firstValueFrom(this.httpClient.delete<Usuario>(`${this.url}/${id}`));
  }

  async autenticar(login: string, senha: string): Promise<Usuario> {
    const res = await firstValueFrom(
      this.httpClient.post<AuthResponse>(
        `${this.authUrl}/login`,
        { Email: login, Senha: senha },
        this.httpHeaders
      )
    );
    if (res?.token) {
      localStorage.setItem('mm_token', res.token);
    }
    return res.usuario;
  }

  registrarAutenticacao(usuario: Usuario): void {
    localStorage.setItem('usuarioAutenticado', JSON.stringify(usuario));
  }

  recuperarAutenticacao(): Usuario {
    try {
      return JSON.parse(localStorage.getItem('usuarioAutenticado') || '{}');
    } catch {
      return new Usuario();
    }
  }

  encerrarAutenticacao(): void {
    localStorage.removeItem('usuarioAutenticado');
    localStorage.removeItem('mm_token');
  }
}
