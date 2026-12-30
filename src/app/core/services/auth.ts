
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api.config';

// Login request
export interface LoginRequest {
  email: string;
  password: string;
}

// Registration request
export interface RegisterRequest {
  email: string;
  password: string;
}

// Login response
export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// Registration response
export interface UserResponse {
  id: number;
  email: string;
  is_active: boolean;
}

@Injectable({
  providedIn: 'root'
})

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private http = inject(HttpClient);

  private apiUrl = `${API_BASE_URL}/api/v1/auth`;

  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  register(data: RegisterRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(
      `${this.apiUrl}/register`,
      data
    );
  }

  login(data: LoginRequest): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(
      `${this.apiUrl}/login`,
      data
    );
  }

  saveTokens(response: TokenResponse): void {
    console.debug('[Auth] saveTokens received access token:', Boolean(response?.access_token));
    this.accessToken = response.access_token;
    this.refreshToken = response.refresh_token;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getRefreshToken(): string | null {
    return this.refreshToken;
  }
}
