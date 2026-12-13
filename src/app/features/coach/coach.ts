import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppShell } from '../../shared/app-shell/app-shell';
import { CoachContext } from './coach-context/coach-context';

interface ChatMessage {
  id: number;
  text: string;
}

@Component({
  selector: 'app-coach',
  imports: [AppShell, CoachContext, FormsModule],
  templateUrl: './coach.html',
  styleUrl: './coach.scss'
})
export class Coach {
  draft = '';
  notice = '';
  private nextMessageId = 1;

  readonly messages: ChatMessage[] = [];
  readonly prompts = [
    'Help me build a consistent routine',
    'How can I improve my recovery?',
    'Suggest a quick workout for today'
  ];

  usePrompt(prompt: string): void {
    this.draft = prompt;
    this.notice = '';
  }

  sendMessage(): void {
    const text = this.draft.trim();
    if (!text) return;

    this.messages.push({ id: this.nextMessageId++, text });
    this.draft = '';
    this.notice = 'This preview stores your message in this page only. AI replies are not connected yet.';
  }
}
