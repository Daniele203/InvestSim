import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginRequest {
  email: string;
  senha: string;
}

interface UsuarioDb {
  id: number;
  email: string;
  senha: string;
  clienteId: number;
  nome: string;
  token: string;
}

export interface LoginResponse {
  token: string;
  clienteId: number;
  nome: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = environment.apiUrl;
  private readonly tokenKey = 'authToken';
  private readonly clienteIdKey = 'clienteId';
  private readonly nomeKey = 'clienteNome';

  constructor(private http: HttpClient) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    const params = new HttpParams()
      .set('email', credentials.email)
      .set('senha', credentials.senha);

    return this.http
      .get<UsuarioDb[]>(`${this.baseUrl}/usuarios`, { params })
      .pipe(
        map((users) => {
          if (!users.length) {
            throw new Error('Credenciais inválidas');
          }

          const user = users[0];
          const response: LoginResponse = {
            token: user.token,
            clienteId: user.clienteId,
            nome: user.nome,
          };

          localStorage.setItem(this.tokenKey, response.token);
          localStorage.setItem(this.clienteIdKey, String(response.clienteId));
          localStorage.setItem(this.nomeKey, response.nome);

          return response;
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.clienteIdKey);
    localStorage.removeItem(this.nomeKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getClienteId(): number | null {
    const id = localStorage.getItem(this.clienteIdKey);
    return id ? Number(id) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
