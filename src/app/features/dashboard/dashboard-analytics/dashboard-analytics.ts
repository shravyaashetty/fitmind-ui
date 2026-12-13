import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MetricCard, WeekDay } from '../dashboard.models';

@Component({
  selector: 'app-dashboard-analytics',
  imports: [DatePipe],
  templateUrl: './dashboard-analytics.html',
  styleUrl: './dashboard-analytics.scss'
})
export class DashboardAnalytics {
  @Input() metrics: MetricCard[] = [];
  @Input() week: WeekDay[] = [];
  @Input() today = new Date();
}
