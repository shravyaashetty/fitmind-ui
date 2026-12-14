import { Component, input, output } from '@angular/core';

export interface Specialist {
  name: string;
  detail: string;
  icon: string;
  prompt: string;
  tone: string;
}

@Component({
  selector: 'app-coach-context',
  templateUrl: './coach-context.html',
  styleUrl: './coach-context.scss'
})
export class CoachContext {
  readonly reportName = input('');
  readonly reportNotice = input('');
  readonly activeSpecialist = input('');
  readonly specialistSelected = output<Specialist>();
  readonly reportSelected = output<Event>();

  readonly specialists: Specialist[] = [
    { name: 'Fitness & Workout', detail: 'Movement that fits your day', icon: '↗', prompt: 'Recommend a workout for today.', tone: 'fitness' },
    { name: 'Nutrition & Diet', detail: 'Everyday food inspiration', icon: '◉', prompt: 'Create my daily diet plan.', tone: 'nutrition' },
    { name: 'Recovery & Sleep', detail: 'Rest, reset, repeat', icon: '☾', prompt: 'Analyse my sleep and recovery.', tone: 'recovery' },
    { name: 'Goals & Progress', detail: 'Small steps, steady wins', icon: '◎', prompt: 'Help me achieve my fitness goals.', tone: 'goals' }
  ];

  chooseSpecialist(specialist: Specialist): void {
    this.specialistSelected.emit(specialist);
  }

  tiltCard(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || !(event.currentTarget instanceof HTMLElement)) return;

    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty('--tilt-x', `${-vertical * 5}deg`);
    card.style.setProperty('--tilt-y', `${horizontal * 5}deg`);
  }

  resetCardTilt(event: PointerEvent): void {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  }

  onReportChange(event: Event): void {
    this.reportSelected.emit(event);
  }
}
