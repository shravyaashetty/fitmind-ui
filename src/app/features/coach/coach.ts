import { ChangeDetectorRef, Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiCoach, AiCoachRequestError } from '../../core/services/ai-coach';
import { AppShell } from '../../shared/app-shell/app-shell';
import { CoachContext, COACH_SPECIALISTS, type Specialist } from './coach-context/coach-context';

interface ConversationMessage {
  id: number;
  text: string;
  markdown?: string | null;
  error?: string;
}

interface Conversation {
  id: number;
  title: string;
  updatedAt: Date;
  threadId: string | null;
  messages: ConversationMessage[];
  specialist: Specialist | null;
}

@Component({
  selector: 'app-coach',
  imports: [AppShell, CoachContext, FormsModule],
  templateUrl: './coach.html',
  styleUrl: './coach.scss'
})
export class Coach {
  @ViewChild('messageList') private messageList?: ElementRef<HTMLElement>;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly aiCoach = inject(AiCoach);

  draft = '';
  reportName = '';
  reportNotice = '';
  historyOpen = false;
  contextOpen = false;
  sidebarCollapsed = false;

  private nextMessageId = 1;
  private nextConversationId = 2;
  private readonly pendingConversations = new Set<number>();

  readonly specialists = COACH_SPECIALISTS;
  readonly conversations: Conversation[] = [
    { id: 1, title: 'New conversation', updatedAt: new Date(), threadId: null, messages: [], specialist: null }
  ];
  activeConversationId = 1;

  readonly prompts = [
    'Create my daily diet plan.',
    'Analyse my nutrition and deficiencies.',
    'Recommend a workout for today.',
    'Analyse my sleep and recovery.',
    'Help me achieve my fitness goals.'
  ];

  get activeConversation(): Conversation {
    return this.conversations.find(({ id }) => id === this.activeConversationId) ?? this.conversations[0];
  }

  get messages(): ConversationMessage[] {
    return this.activeConversation.messages;
  }

  get activeSpecialist(): Specialist | null {
    return this.activeConversation.specialist;
  }

  get isThinking(): boolean {
    return this.pendingConversations.has(this.activeConversationId);
  }

  usePrompt(prompt: string): void {
    this.draft = prompt;
    this.submitMessage();
  }

  selectSpecialist(specialist: Specialist): void {
    this.activeConversation.specialist = specialist;
    this.contextOpen = false;
  }

  selectConversation(conversation: Conversation): void {
    this.activeConversationId = conversation.id;
    this.historyOpen = false;
    this.scrollToLatest();
  }

  submitMessage(): void {
    console.info('[AI Coach] Send message triggered');
    const text = this.draft.trim();
    if (!text || this.isThinking) return;

    const conversation = this.activeConversation;
    const message: ConversationMessage = { id: this.nextMessageId++, text };
    conversation.messages.push(message);
    if (conversation.messages.length === 1) {
      conversation.title = text.length > 38 ? `${text.slice(0, 38).trimEnd()}…` : text;
    }
    conversation.updatedAt = new Date();
    this.draft = '';
    this.requestResponse(conversation, message);
  }

  retryMessage(message: ConversationMessage): void {
    if (this.isThinking || !message.error) return;
    message.error = undefined;
    message.markdown = undefined;
    this.requestResponse(this.activeConversation, message);
  }

  onComposerKeydown(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.shiftKey) return;
    event.preventDefault();
    this.submitMessage();
  }

  startNewChat(): void {
    const conversation: Conversation = {
      id: this.nextConversationId++,
      title: 'New conversation',
      updatedAt: new Date(),
      threadId: null,
      messages: [],
      specialist: null
    };
    this.conversations.unshift(conversation);
    this.activeConversationId = conversation.id;
    this.draft = '';
    this.historyOpen = false;
    this.scrollToLatest();
  }

  formatTimestamp(date: Date): string {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  formatMarkdown(markdown: string): string {
    const escapeHtml = (value: string): string =>
      value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const inline = (value: string): string =>
      escapeHtml(value)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');

    const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
    const html: string[] = [];
    let paragraph: string[] = [];
    let listType: 'ul' | 'ol' | null = null;

    const flushParagraph = (): void => {
      if (paragraph.length) html.push(`<p>${inline(paragraph.join(' '))}</p>`);
      paragraph = [];
    };
    const closeList = (): void => {
      if (listType) html.push(`</${listType}>`);
      listType = null;
    };
    const cells = (line: string): string[] => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());

    for (let index = 0; index < lines.length; index++) {
      const line = lines[index].trim();
      if (!line) {
        flushParagraph();
        closeList();
        continue;
      }

      const nextLine = lines[index + 1]?.trim() ?? '';
      if (line.startsWith('|') && /^\|?\s*:?-{3,}/.test(nextLine)) {
        flushParagraph();
        closeList();
        const headers = cells(line);
        html.push(`<table><thead><tr>${headers.map(cell => `<th>${inline(cell)}</th>`).join('')}</tr></thead><tbody>`);
        index += 2;
        while (index < lines.length && lines[index].trim().startsWith('|')) {
          const row = cells(lines[index]);
          html.push(`<tr>${headers.map((_, cellIndex) => `<td>${inline(row[cellIndex] ?? '')}</td>`).join('')}</tr>`);
          index++;
        }
        html.push('</tbody></table>');
        index--;
        continue;
      }

      const heading = /^(#{1,6})\s+(.+)$/.exec(line);
      if (heading) {
        flushParagraph();
        closeList();
        const level = heading[1].length;
        html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
        continue;
      }

      const unordered = /^[-*]\s+(.+)$/.exec(line);
      const ordered = /^\d+[.)]\s+(.+)$/.exec(line);
      const item = unordered ?? ordered;
      if (item) {
        flushParagraph();
        const nextType = unordered ? 'ul' : 'ol';
        if (listType !== nextType) {
          closeList();
          html.push(`<${nextType}>`);
          listType = nextType;
        }
        html.push(`<li>${inline(item[1])}</li>`);
        continue;
      }

      closeList();
      paragraph.push(line);
    }

    flushParagraph();
    closeList();
    return html.join('');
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

  private scrollToLatest(): void {
    setTimeout(() => {
      const element = this.messageList?.nativeElement;
      if (element) element.scrollTop = element.scrollHeight;
      this.changeDetector.markForCheck();
    });
  }

  private requestResponse(conversation: Conversation, message: ConversationMessage): void {
    this.pendingConversations.add(conversation.id);
    this.changeDetector.markForCheck();
    this.scrollToLatest();

    this.aiCoach.chat({ thread_id: conversation.threadId, message: message.text }).subscribe({
      next: response => {
        conversation.threadId = response.thread_id;
        message.markdown = response.final_response;
        if (!response.final_response?.trim()) {
          message.error = 'The AI Coach did not return a response. Please try again.';
        }
        conversation.updatedAt = new Date();
        this.finishRequest(conversation);
      },
      error: (error: unknown) => {
        message.error = error instanceof AiCoachRequestError
          ? error.message
          : 'The AI Coach could not respond right now. Please try again.';
        this.finishRequest(conversation);
      }
    });
  }

  private finishRequest(conversation: Conversation): void {
    this.pendingConversations.delete(conversation.id);
    this.changeDetector.markForCheck();
    if (conversation.id === this.activeConversationId) this.scrollToLatest();
  }
}
