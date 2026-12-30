import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { AiCoach, AiCoachRequestError, type AiCoachChatResponse } from '../../core/services/ai-coach';
import { Coach } from './coach';

describe('Coach', () => {
  let fixture: ComponentFixture<Coach>;
  let component: Coach;
  let chat: ReturnType<typeof vi.fn>;

  const response = (threadId: string, text: string): AiCoachChatResponse => ({
    thread_id: threadId,
    final_response: text,
    workout_result: {},
    nutrition_result: {},
    micronutrient_result: {}
  });

  beforeEach(async () => {
    const aiCoachMock = { chat: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [Coach],
      providers: [provideRouter([]), { provide: AiCoach, useValue: aiCoachMock }]
    }).compileComponents();

    fixture = TestBed.createComponent(Coach);
    component = fixture.componentInstance;
    chat = aiCoachMock.chat;
    fixture.detectChanges();
  });

  it('keeps backend thread ids isolated per local conversation and shows loading and responses', () => {
    const firstResponse = new Subject<AiCoachChatResponse>();
    chat.mockReturnValueOnce(firstResponse);
    component.draft = 'First question';
    component.submitMessage();
    fixture.detectChanges();

    expect(component.isThinking).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
    expect(chat).toHaveBeenNthCalledWith(1, { thread_id: null, message: 'First question' });
    component.draft = 'Do not send twice';
    component.submitMessage();
    expect(chat).toHaveBeenCalledTimes(1);
    expect(component.messages).toHaveLength(1);

    firstResponse.next(response('thread-one', '## First answer'));
    firstResponse.complete();
    fixture.detectChanges();

    expect(component.isThinking).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
    expect(component.activeConversation.threadId).toBe('thread-one');
    expect(fixture.nativeElement.querySelector('.markdown-response h2')?.textContent).toBe('First answer');

    component.startNewChat();
    const secondResponse = new Subject<AiCoachChatResponse>();
    chat.mockReturnValueOnce(secondResponse);
    component.draft = 'A separate question';
    component.submitMessage();
    expect(chat).toHaveBeenNthCalledWith(2, { thread_id: null, message: 'A separate question' });
    secondResponse.next(response('thread-two', 'Second answer'));
    secondResponse.complete();

    component.selectConversation(component.conversations[1]);
    const followUpResponse = new Subject<AiCoachChatResponse>();
    chat.mockReturnValueOnce(followUpResponse);
    component.draft = 'Follow-up in the first conversation';
    component.submitMessage();
    expect(chat).toHaveBeenNthCalledWith(3, {
      thread_id: 'thread-one',
      message: 'Follow-up in the first conversation'
    });
    followUpResponse.next(response('thread-one', 'Follow-up answer'));
    followUpResponse.complete();
    fixture.detectChanges();

    expect(component.activeConversation.threadId).toBe('thread-one');
  });

  it('keeps a failed user message and allows retrying it', () => {
    const retryResponse = new Subject<AiCoachChatResponse>();
    chat
      .mockReturnValueOnce(throwError(() => new AiCoachRequestError('Your session has expired. Please sign in again.')))
      .mockReturnValueOnce(retryResponse);

    component.draft = 'Keep this message';
    component.submitMessage();
    fixture.detectChanges();

    expect(component.messages).toHaveLength(1);
    expect(component.messages[0].text).toBe('Keep this message');
    expect(component.messages[0].error).toBe('Your session has expired. Please sign in again.');
    expect(component.isThinking).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Your session has expired.');

    component.retryMessage(component.messages[0]);
    expect(component.isThinking).toBe(true);
    expect(chat).toHaveBeenNthCalledWith(2, { thread_id: null, message: 'Keep this message' });
    retryResponse.next(response('thread-retried', '## Recovered'));
    retryResponse.complete();
    fixture.detectChanges();

    expect(component.messages).toHaveLength(1);
    expect(component.messages[0].error).toBeUndefined();
    expect(component.messages[0].markdown).toBe('## Recovered');
    expect(component.activeConversation.threadId).toBe('thread-retried');
  });
});
