import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Surveys } from './surveys';
import { SurveyService } from '../../core/survey.service';

describe('Surveys', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Surveys],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should list every survey with a link to its details page', async () => {
    const fixture = TestBed.createComponent(Surveys);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    const links = fixture.nativeElement.querySelectorAll('a.btn');

    expect(links.length).toBe(component.surveys().length);
    expect(links[0].getAttribute('href')).toBe('/surveys/' + component.surveys()[0].id);
  });

  it('should mark a survey as completed after it is submitted', async () => {
    const fixture = TestBed.createComponent(Surveys);
    const component = fixture.componentInstance;
    const surveyService = TestBed.inject(SurveyService);
    const first = component.surveys()[0];

    expect(component.isCompleted(first.id)).toBe(false);
    surveyService.complete(first.id);
    await fixture.whenStable();

    expect(component.isCompleted(first.id)).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Completed');
  });
});
