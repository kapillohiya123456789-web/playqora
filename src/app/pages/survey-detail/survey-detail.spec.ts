import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SurveyDetail } from './survey-detail';
import { SurveyService } from '../../core/survey.service';

describe('SurveyDetail', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SurveyDetail],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: 's2' })) } },
      ],
    }).compileComponents();
  });

  it('should walk through every question and mark the survey completed on submit', () => {
    const fixture = TestBed.createComponent(SurveyDetail);
    const component = fixture.componentInstance;
    const surveyService = TestBed.inject(SurveyService);
    const survey = component.survey()!;

    expect(component.step()).toBe('intro');
    component.start();
    expect(component.step()).toBe('questions');

    // Next does nothing until an answer is chosen.
    component.next();
    expect(component.questionIndex()).toBe(0);

    for (const question of survey.questions) {
      component.selectAnswer(question.options[0]);
      if (component.isLastQuestion()) component.submit();
      else component.next();
    }

    expect(component.step()).toBe('done');
    expect(surveyService.isCompleted('s2')).toBe(true);
    expect(Object.keys(component.answers()).length).toBe(survey.questions.length);
  });

  it('should not submit before the last question is answered', () => {
    const fixture = TestBed.createComponent(SurveyDetail);
    const component = fixture.componentInstance;

    component.start();
    component.submit();

    expect(component.step()).toBe('questions');
    expect(TestBed.inject(SurveyService).isCompleted('s2')).toBe(false);
  });
});
