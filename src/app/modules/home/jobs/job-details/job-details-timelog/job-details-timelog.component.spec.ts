import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsTimelogComponent } from './job-details-timelog.component';

describe('JobDetailsTimelogComponent', () => {
  let component: JobDetailsTimelogComponent;
  let fixture: ComponentFixture<JobDetailsTimelogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsTimelogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsTimelogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
