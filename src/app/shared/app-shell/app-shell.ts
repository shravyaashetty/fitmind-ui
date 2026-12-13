import { Component, Input } from '@angular/core';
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
  @Input() activeSection = 'dashboard';
  @Input() title = 'Dashboard';
  @Input() description = 'Your personal fitness overview';

  readonly navigation: NavigationItem[] = [
    { label: 'Dashboard', icon: '⌂', path: '/dashboard' },
    { label: 'AI Coach', icon: '✳', path: '/coach' },
    { label: 'Nutrition', icon: '◉', path: '/nutrition' },
    { label: 'Workouts', icon: '↗', path: '/dashboard', fragment: 'workout-plan' },
    { label: 'Progress', icon: '▥', path: '/dashboard', fragment: 'progress' }
  ];
}
