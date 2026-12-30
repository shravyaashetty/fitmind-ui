import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../api.config';
import { Auth } from './auth';
import { AiCoach, AiCoachRequestError, type AiCoachChatResponse } from './ai-coach';

describe('AiCoach', () => {
  let service: AiCoach;
  let auth: Auth;
  let httpTesting: HttpTestingController;
  const endpoint = `${API_BASE_URL}/api/v1/ai-coach/chat`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AiCoach);
    auth = TestBed.inject(Auth);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('posts the first message with a null thread id and the existing bearer token', async () => {
    auth.saveTokens({ access_token: 'test-access-token', refresh_token: 'test-refresh-token', token_type: 'bearer' });
    const body = {
      thread_id: null,
      message: 'Create a beginner-friendly workout plan.'
    };
    const response: AiCoachChatResponse = {
      thread_id: 'thread-1',
      final_response: '## A starter plan\n- Begin gently',
      workout_result: {},
      nutrition_result: {},
      micronutrient_result: {}
    };

    const result = firstValueFrom(service.chat(body));
    const request = httpTesting.expectOne(endpoint);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-access-token');
    request.flush(response);

    await expect(result).resolves.toEqual(response);
  });

  it('passes the supplied thread id through unchanged for subsequent messages', async () => {
    auth.saveTokens({ access_token: 'test-access-token', refresh_token: 'test-refresh-token', token_type: 'bearer' });
    const body = { thread_id: 'thread-from-first-response', message: 'Make that plan easier.' };
    const result = firstValueFrom(service.chat(body));
    const request = httpTesting.expectOne(endpoint);

    expect(request.request.body).toEqual(body);
    request.flush({
      thread_id: 'thread-from-first-response',
      final_response: 'Try a shorter session.',
      workout_result: {},
      nutrition_result: {},
      micronutrient_result: {}
    });

    await expect(result).resolves.toMatchObject({ thread_id: 'thread-from-first-response' });
  });

  it('returns a sign-in error without making a request when no token is available', async () => {
    await expect(firstValueFrom(service.chat({ thread_id: null, message: 'Hello' })))
      .rejects.toMatchObject({
        name: 'AiCoachRequestError',
        message: 'Please sign in to use the AI Coach.'
      });
    httpTesting.expectNone(endpoint);
  });

  it('hides backend error details and gives a session-expired message for unauthorized responses', async () => {
    auth.saveTokens({ access_token: 'expired-token', refresh_token: 'test-refresh-token', token_type: 'bearer' });
    const result = firstValueFrom(service.chat({ thread_id: null, message: 'Hello' }));
    httpTesting.expectOne(endpoint).flush(
      { detail: 'sensitive backend diagnostic' },
      { status: 401, statusText: 'Unauthorized' }
    );

    await expect(result).rejects.toBeInstanceOf(AiCoachRequestError);
    await expect(result).rejects.toMatchObject({
      message: 'Your session has expired. Please sign in again.'
    });
    await expect(result).rejects.not.toThrow('sensitive backend diagnostic');
  });
});
