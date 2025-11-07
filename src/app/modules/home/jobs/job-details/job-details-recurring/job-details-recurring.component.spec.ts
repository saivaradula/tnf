import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsRecurringComponent } from './job-details-recurring.component';

describe('JobDetailsRecurringComponent', () => {
  let component: JobDetailsRecurringComponent;
  let fixture: ComponentFixture<JobDetailsRecurringComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsRecurringComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsRecurringComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
