
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { AuthVisual } from '../auth-visual/auth-visual';

@Component({
  selector: 'app-login',
  imports: [AuthVisual, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private auth = inject(Auth);
  private router = inject(Router);

  email = '';
  password = '';
  showPassword = false;

  errorMessage = '';
  isLoading = false;

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

onLogin(): void {
  this.errorMessage = '';
  this.isLoading = true;

  this.auth.login({
    email: this.email,
    password: this.password
  }).subscribe({
    next: (response) => {
      console.info('[Auth] Login succeeded.');
      console.info('[Auth] Login response contains access_token:', Boolean(response?.access_token));

      this.auth.saveTokens(response);
      console.info('[Auth] Access token available after save:', Boolean(this.auth.getAccessToken()));
      this.isLoading = false;

      this.router.navigateByUrl('/dashboard');
    },
    error: (error) => {
      console.error('Login failed:', error);

      this.isLoading = false;
      this.errorMessage =
        error.error?.detail || 'Login failed. Please try again.';
    }
  });
}

}
