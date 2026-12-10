import { Component, computed, inject, RESPONSE_INIT, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { SurveyService } from '../../core/survey.service';
import { NotificationService } from '../../core/notification.service';

/** The three screens of a survey: intro, questions, and the thank-you message. */
type SurveyStep = 'intro' | 'questions' | 'done';

/** One survey: start it, answer each question, and submit. */
@Component({
  selector: 'app-survey-detail',
  imports: [RouterLink],
  templateUrl: './survey-detail.html',
  styleUrl: './survey-detail.css',
})
export class SurveyDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly surveyService = inject(SurveyService);
  private readonly notifications = inject(NotificationService);

  /** The survey id from the address, e.g. /surveys/s1 */
  private readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), { initialValue: '' });

  readonly survey = computed(() => this.surveyService.getById(this.id()));
  readonly alreadyCompleted = computed(() => this.surveyService.isCompleted(this.id()));

  constructor() {
    // When the page is rendered on the server (an id that was not prerendered),
    // answer an unknown id with HTTP 404 instead of 200. In the browser and in
    // unit tests RESPONSE_INIT is null, so nothing happens there.
    const responseInit = inject(RESPONSE_INIT, { optional: true });
    if (responseInit && !this.survey()) {
      responseInit.status = 404;
    }
  }

  readonly step = signal<SurveyStep>('intro');
  readonly questionIndex = signal(0);
  /** Chosen answer per question id. */
  readonly answers = signal<Record<string, string>>({});

  readonly currentQuestion = computed(() => this.survey()?.questions[this.questionIndex()]);
  readonly totalQuestions = computed(() => this.survey()?.questions.length ?? 0);
  readonly isLastQuestion = computed(() => this.questionIndex() === this.totalQuestions() - 1);

  /** How far (0-100) the player is through the questions. */
  readonly progress = computed(() => {
    const total = this.totalQuestions();
    return total === 0 ? 0 : Math.round(((this.questionIndex() + 1) / total) * 100);
  });

  /** The answer chosen for the question on screen, if any. */
  readonly currentAnswer = computed(() => {
    const question = this.currentQuestion();
    return question ? this.answers()[question.id] : undefined;
  });

  start(): void {
    this.questionIndex.set(0);
    this.answers.set({});
    this.step.set('questions');
  }

  selectAnswer(option: string): void {
    const question = this.currentQuestion();
    if (!question) return;
    this.answers.update((all) => ({ ...all, [question.id]: option }));
  }

  back(): void {
    this.questionIndex.update((i) => Math.max(0, i - 1));
  }

  next(): void {
    if (!this.currentAnswer() || this.isLastQuestion()) return;
    this.questionIndex.update((i) => i + 1);
  }

  submit(): void {
    const survey = this.survey();
    if (!survey || !this.currentAnswer() || !this.isLastQuestion()) return;
    this.surveyService.complete(survey.id);
    this.step.set('done');
    this.notifications.show('✅ Survey submitted. Thanks for your feedback!');
  }
}
