import { Component } from '@angular/core';

@Component({
  selector: 'app-nutrition-aside',
  templateUrl: './nutrition-aside.html',
  styleUrl: './nutrition-aside.scss'
})
export class NutritionAside {
  waterGlasses = 5;

  addWater(): void {
    this.waterGlasses = Math.min(this.waterGlasses + 1, 10);
  }
}
