import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { AppShell } from '../../shared/app-shell/app-shell';
import { NutritionAside } from './nutrition-aside/nutrition-aside';
import { NutritionMealList } from './nutrition-meal-list/nutrition-meal-list';
import { Meal } from './nutrition.models';

interface Macro {
  name: string;
  amount: string;
  target: string;
  progress: number;
  tone: string;
}

@Component({
  selector: 'app-nutrition',
  imports: [AppShell, DatePipe, NutritionAside, NutritionMealList],
  templateUrl: './nutrition.html',
  styleUrl: './nutrition.scss'
})
export class Nutrition {
  readonly today = new Date();
  readonly macros: Macro[] = [
    { name: 'Protein', amount: '72g', target: '110g', progress: 65, tone: 'lime' },
    { name: 'Carbs', amount: '118g', target: '220g', progress: 54, tone: 'mint' },
    { name: 'Fats', amount: '38g', target: '70g', progress: 54, tone: 'violet' }
  ];
  readonly meals: Meal[] = [
    { id: 'breakfast', type: 'BREAKFAST', name: 'Berry oat bowl', description: 'Oats · berries · Greek yogurt', calories: 380, time: '8:15 AM', art: 'berry' },
    { id: 'lunch', type: 'LUNCH', name: 'Green garden plate', description: 'Quinoa · greens · avocado', calories: 520, time: '12:40 PM', art: 'greens' },
    { id: 'snack', type: 'SNACK', name: 'Citrus & almond mix', description: 'Orange · almonds · dark chocolate', calories: 210, time: '3:20 PM', art: 'citrus' }
  ];
}
