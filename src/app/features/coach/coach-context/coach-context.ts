import { Component, input, output } from '@angular/core';

export interface Specialist {
  name: string;
  detail: string;
  icon: string;
  prompt: string;
  tone: string;
}

export const COACH_SPECIALISTS: Specialist[] = [
  { name: 'Fitness & Workout', detail: 'Movement that fits your day', icon: 'dumbbell', prompt: 'Recommend a workout for today.', tone: 'fitness' },
  { name: 'Nutrition & Diet', detail: 'Everyday food inspiration', icon: 'apple', prompt: 'Create my daily diet plan.', tone: 'nutrition' },
  { name: 'Recovery & Sleep', detail: 'Rest, reset, repeat', icon: 'moon', prompt: 'Analyse my sleep and recovery.', tone: 'recovery' },
  { name: 'Goals & Progress', detail: 'Small steps, steady wins', icon: 'chart', prompt: 'Help me achieve my fitness goals.', tone: 'goals' }
];

@Component({
  selector: 'app-coach-context',
  templateUrl: './coach-context.html',
  styleUrl: './coach-context.scss'
})
export class CoachContext {
  readonly reportName = input('');
  readonly reportNotice = input('');
  readonly reportSelected = output<Event>();

  onReportChange(event: Event): void {
    this.reportSelected.emit(event);
  }
}
