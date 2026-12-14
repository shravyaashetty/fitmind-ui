import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppShell } from '../../shared/app-shell/app-shell';
import { CoachContext, type Specialist } from './coach-context/coach-context';

type ResponseKind = 'nutrition' | 'workout' | 'recovery' | 'goals' | 'general';

interface ConversationMessage {
  id: number;
  text: string;
  response?: ResponseKind;
}

@Component({
  selector: 'app-coach',
  imports: [AppShell, CoachContext, FormsModule],
  templateUrl: './coach.html',
  styleUrl: './coach.scss'
})
export class Coach implements OnDestroy {
  draft = '';
  isThinking = false;
  reportName = '';
  reportNotice = '';
  private nextMessageId = 1;
  private responseTimer?: ReturnType<typeof setTimeout>;

  readonly messages: ConversationMessage[] = [];
  readonly prompts = [
    'Create my daily diet plan.',
    'Analyse my nutrition and deficiencies.',
    'Recommend a workout for today.',
    'Analyse my sleep and recovery.',
    'Help me achieve my fitness goals.'
  ];

  usePrompt(prompt: string): void {
    this.draft = prompt;
    this.submitMessage();
  }

  activeSpecialist: Specialist | null = null;

  selectSpecialist(specialist: Specialist): void {
    this.activeSpecialist = specialist;
    this.usePrompt(specialist.prompt);
  }

  submitMessage(): void {
    const text = this.draft.trim();
    if (!text || this.isThinking) return;

    this.messages.push({ id: this.nextMessageId++, text });
    this.draft = '';
    this.isThinking = true;

    this.responseTimer = setTimeout(() => {
      const lastMessage = this.messages[this.messages.length - 1];
      if (lastMessage) lastMessage.response = this.responseKindFor(lastMessage.text);
      this.isThinking = false;
      this.responseTimer = undefined;
    }, 850);
  }

  startNewChat(): void {
    if (this.responseTimer) clearTimeout(this.responseTimer);
    this.responseTimer = undefined;
    this.messages.length = 0;
    this.draft = '';
    this.isThinking = false;
  }

  selectBloodReport(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;

    const file = input.files?.[0];
    this.reportNotice = '';
    this.reportName = '';
    if (!file) return;

    const supportedType = file.type === 'application/pdf' || file.type.startsWith('image/');
    if (!supportedType) {
      this.reportNotice = 'Choose a PDF or image file.';
      input.value = '';
      return;
    }

    this.reportName = file.name;
    this.reportNotice = 'Selected on this device only. Nothing has been uploaded.';
  }

  ngOnDestroy(): void {
    if (this.responseTimer) clearTimeout(this.responseTimer);
  }

  private responseKindFor(text: string): ResponseKind {
    const prompt = text.toLowerCase();
    if (prompt.includes('diet') || prompt.includes('nutrition') || prompt.includes('deficien')) return 'nutrition';
    if (prompt.includes('workout') || prompt.includes('exercise') || prompt.includes('training')) return 'workout';
    if (prompt.includes('sleep') || prompt.includes('recover') || prompt.includes('rest')) return 'recovery';
    if (prompt.includes('goal') || prompt.includes('progress') || prompt.includes('routine')) return 'goals';
    return 'general';
  }
}
