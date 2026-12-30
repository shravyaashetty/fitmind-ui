import { TestBed } from '@angular/core/testing';

import { Auth } from './auth';

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns the access token received by saveTokens', () => {
    service.saveTokens({
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
      token_type: 'bearer'
    });

    expect(Boolean(service.getAccessToken())).toBe(true);
  });
});
