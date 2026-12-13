
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Auth } from '../../../core/services/auth';
import { AuthVisual } from '../auth-visual/auth-visual';

@Component({
  selector: 'app-register',
  imports: [AuthVisual, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {

  private auth = inject(Auth);

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  showPassword = false;
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  onRegister(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      return;
    }

    this.isLoading = true;

    this.auth.register({
      email: this.email,
      password: this.password
    }).subscribe({

      next: () => {
        this.isLoading = false;
        this.successMessage =
          'Account created successfully! You can now sign in.';
      },

      error: (error) => {
        this.isLoading = false;

        this.errorMessage =
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'Registration failed. Please try again.';
      }

    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }
}
