import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {

  userName = 'Welcome back!';
  today = new Date();

  activities = [
    { name: 'Steps', value: '6,240', goal: '10,000', icon: '👟' },
    { name: 'Calories', value: '420', goal: '600 kcal', icon: '🔥' },
    { name: 'Water', value: '1.5 L', goal: '2.5 L', icon: '💧' },
    { name: 'Sleep', value: '7.5 hrs', goal: '8 hrs', icon: '🌙' }
  ];

}