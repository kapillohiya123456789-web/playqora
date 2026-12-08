import { Injectable, inject, signal } from '@angular/core';
import { Survey } from './models';
import { MOCK_SURVEYS } from './mock-data';
import { DemoStorage, isString } from './demo-storage.service';

const isStringList = (value: unknown): value is string[] => Array.isArray(value) && value.every(isString);

/** Holds the list of surveys and remembers which ones were completed. */
@Injectable({ providedIn: 'root' })
export class SurveyService {
  private readonly storage = inject(DemoStorage);

  readonly surveys = signal<Survey[]>(MOCK_SURVEYS);

  /** Ids of the surveys the player has submitted. Kept in this browser so a refresh does not forget them. */
  readonly completedIds = signal<string[]>([]);

  constructor() {
    this.storage.persist('completedSurveys', this.completedIds, isStringList, () => []);
  }

  /** Find one survey by its id. */
  getById(id: string): Survey | undefined {
    return this.surveys().find((s) => s.id === id);
  }

  isCompleted(surveyId: string): boolean {
    return this.completedIds().includes(surveyId);
  }

  /** Mark a survey as completed (the answers themselves are not kept). */
  complete(surveyId: string): void {
    if (this.isCompleted(surveyId)) return;
    this.completedIds.update((ids) => [...ids, surveyId]);
  }
}
