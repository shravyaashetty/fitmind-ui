import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppShell } from '../../shared/app-shell/app-shell';
import { DashboardAnalytics } from './dashboard-analytics/dashboard-analytics';
import { DashboardHero } from './dashboard-hero/dashboard-hero';
import { MetricCard, WeekDay } from './dashboard.models';

@Component({
  selector: 'app-dashboard',
  imports: [AppShell, DashboardAnalytics, DashboardHero, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  readonly today = new Date();
  readonly metrics: MetricCard[] = [
    { label: 'Daily steps', value: '6,842', goal: 'of 10,000 steps', change: '+12%', icon: '↗', progress: 68, bars: [30, 48, 36, 70, 53, 82, 64], tone: 'lime' },
    { label: 'Calories burned', value: '426', goal: 'of 600 kcal', change: '+8%', icon: 'ϟ', progress: 71, bars: [43, 62, 49, 76, 58, 86, 73], tone: 'mint' },
    { label: 'Heart rate', value: '68', goal: 'bpm · resting', change: '−3 bpm', icon: '♡', progress: 56, bars: [70, 60, 67, 45, 54, 43, 49], tone: 'violet' },
    { label: 'Sleep duration', value: '7h 42m', goal: 'of 8 hours', change: '+24 min', icon: '☾', progress: 96, bars: [46, 61, 58, 72, 64, 82, 91], tone: 'mint' },
    { label: 'Active minutes', value: '42', goal: 'of 50 minutes', change: '+6 min', icon: '◌', progress: 84, bars: [38, 51, 42, 69, 60, 81, 76], tone: 'lime' },
    { label: 'Water intake', value: '1.8 L', goal: 'of 2.5 litres', change: '72% of goal', icon: '≈', progress: 72, bars: [28, 43, 38, 59, 52, 74, 68], tone: 'mint' }
  ];

  readonly week: WeekDay[] = [
    { day: 'M', value: 44 }, { day: 'T', value: 68 }, { day: 'W', value: 52 },
    { day: 'T', value: 81 }, { day: 'F', value: 63 }, { day: 'S', value: 92 },
    { day: 'S', value: 47 }
  ];
}
