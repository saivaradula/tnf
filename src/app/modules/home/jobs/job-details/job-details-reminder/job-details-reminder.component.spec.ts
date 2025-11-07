import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsReminderComponent } from './job-details-reminder.component';

describe('JobDetailsReminderComponent', () => {
  let component: JobDetailsReminderComponent;
  let fixture: ComponentFixture<JobDetailsReminderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsReminderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsReminderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
