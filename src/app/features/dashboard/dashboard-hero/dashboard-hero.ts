import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-hero',
  imports: [DatePipe, RouterLink],
  templateUrl: './dashboard-hero.html',
  styleUrl: './dashboard-hero.scss'
})
export class DashboardHero {
  @Input() today = new Date();
}
