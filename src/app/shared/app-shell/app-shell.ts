import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface NavigationItem {
  label: string;
  icon: string;
  path: string;
  fragment?: string;
}

@Component({
  selector: 'app-shell',
  imports: [RouterLink],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss'
})
export class AppShell {
  readonly activeSection = input('dashboard');
  readonly title = input('Dashboard');
  readonly description = input('Your personal fitness overview');
  readonly menuOpen = signal(false);

  readonly navigation: NavigationItem[] = [
    { label: 'Dashboard', icon: '⌂', path: '/dashboard' },
    { label: 'AI Coach', icon: '✳', path: '/coach' },
    { label: 'Nutrition', icon: '◉', path: '/nutrition' },
    { label: 'Workouts', icon: '↗', path: '/dashboard', fragment: 'workout-plan' },
    { label: 'Progress', icon: '▥', path: '/dashboard', fragment: 'progress' }
  ];

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
