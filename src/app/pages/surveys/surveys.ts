import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SurveyService } from '../../core/survey.service';

/** List of surveys the player can complete. */
@Component({
  selector: 'app-surveys',
  imports: [RouterLink],
  templateUrl: './surveys.html',
  styleUrl: './surveys.css',
})
export class Surveys {
  private readonly surveyService = inject(SurveyService);

  readonly surveys = this.surveyService.surveys;

  isCompleted(surveyId: string): boolean {
    return this.surveyService.isCompleted(surveyId);
  }
}
