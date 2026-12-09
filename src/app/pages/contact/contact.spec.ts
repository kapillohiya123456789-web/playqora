import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Contact } from './contact';
import { CONTACT_EMAIL, OPERATOR_NAME } from '../../core/site-info';

describe('Contact', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Contact], providers: [provideRouter([])] }).compileComponents();
  });

  it('should show the contact email as a mailto link, the operator and the grievance route', async () => {
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const link = el.querySelector(`a[href="mailto:${CONTACT_EMAIL}"]`);
    expect(link?.textContent).toContain(CONTACT_EMAIL);
    expect(el.textContent).toContain(OPERATOR_NAME);
    expect(el.textContent).toContain('Grievance');
    expect(el.querySelector('form')).toBeNull(); // email only, no contact form
    expect(el.textContent).not.toMatch(/\+91|\b\d{10}\b/); // no phone number published
  });
});
