import { Injectable, signal } from '@angular/core';
import { Survey } from './models';
import { MOCK_SURVEYS } from './mock-data';

/** Holds the list of surveys and remembers which ones were completed. */
@Injectable({ providedIn: 'root' })
export class SurveyService {
  readonly surveys = signal<Survey[]>(MOCK_SURVEYS);

  /** Ids of the surveys the player has submitted in this session. */
  readonly completedIds = signal<string[]>([]);

  /** Find one survey by its id. */
  getById(id: string): Survey | undefined {
    return this.surveys().find((s) => s.id === id);
  }

  isCompleted(surveyId: string): boolean {
    return this.completedIds().includes(surveyId);
  }

  /** Mark a survey as completed (answers are kept in memory only for now). */
  complete(surveyId: string): void {
    if (this.isCompleted(surveyId)) return;
    this.completedIds.update((ids) => [...ids, surveyId]);
  }
}
