import { Component, Input } from '@angular/core';
import { Meal } from '../nutrition.models';

@Component({
  selector: 'app-nutrition-meal-list',
  templateUrl: './nutrition-meal-list.html',
  styleUrl: './nutrition-meal-list.scss'
})
export class NutritionMealList {
  @Input() meals: Meal[] = [];
}
