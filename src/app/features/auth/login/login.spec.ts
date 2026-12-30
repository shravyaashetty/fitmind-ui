import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { Auth, type TokenResponse } from '../../../core/services/auth';

import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authMock: {
    login: ReturnType<typeof vi.fn>;
    saveTokens: ReturnType<typeof vi.fn>;
    getAccessToken: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authMock = { login: vi.fn(), saveTokens: vi.fn(), getAccessToken: vi.fn(() => 'test-access-token') };
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), { provide: Auth, useValue: authMock }]
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => vi.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('passes the login response to saveTokens before navigating', () => {
    const response: TokenResponse = {
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
      token_type: 'bearer'
    };
    authMock.login.mockReturnValue(of(response));
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    component.onLogin();

    expect(authMock.saveTokens).toHaveBeenCalledWith(response);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });
});
