import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsSubtaskComponent } from './job-details-subtask.component';

describe('JobDetailsSubtaskComponent', () => {
  let component: JobDetailsSubtaskComponent;
  let fixture: ComponentFixture<JobDetailsSubtaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsSubtaskComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsSubtaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
