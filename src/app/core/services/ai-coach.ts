import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_BASE_URL } from '../api.config';
import { Auth } from './auth';

export interface AiCoachChatRequest {
  thread_id: string | null;
  message: string;
}

export interface AiCoachChatResponse {
  thread_id: string;
  final_response: string | null;
  workout_result: Record<string, unknown>;
  nutrition_result: Record<string, unknown>;
  micronutrient_result: Record<string, unknown>;
}

export class AiCoachRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiCoachRequestError';
  }
}

@Injectable({ providedIn: 'root' })
export class AiCoach {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);
  private readonly endpoint = `${API_BASE_URL}/api/v1/ai-coach/chat`;

  chat(request: AiCoachChatRequest): Observable<AiCoachChatResponse> {
    console.info('[AI Coach] Checking access token');
    const token = this.auth.getAccessToken();
    console.info(`[AI Coach] Access token available: ${Boolean(token)}`);
    if (!token) {
      return throwError(() => new AiCoachRequestError('Please sign in to use the AI Coach.'));
    }

    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    console.info('[AI Coach] Authorization header attached:', headers.has('Authorization'));
    console.info('[AI Coach] Sending request');
    return this.http.post<AiCoachChatResponse>(this.endpoint, request, {
      headers,
      observe: 'response' as const
    }).pipe(
      map(response => {
        console.info(`[AI Coach] HTTP success: ${response.status}`);
        return response.body!;
      }),
      catchError((error: unknown) => {
        console.info(`[AI Coach] HTTP error: ${error instanceof HttpErrorResponse ? error.status : 'unavailable'}`);
        return throwError(() => new AiCoachRequestError(this.userFriendlyMessage(error)));
      })
    );
  }

  private userFriendlyMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'The AI Coach could not respond right now. Please try again.';
    }
    if (error.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }
    if (error.status === 0) {
      return 'Could not connect to the AI Coach. Check your connection and try again.';
    }
    return 'The AI Coach could not respond right now. Please try again.';
  }
}
