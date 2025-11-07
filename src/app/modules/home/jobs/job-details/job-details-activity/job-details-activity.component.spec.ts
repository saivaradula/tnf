import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsActivityComponent } from './job-details-activity.component';

describe('JobDetailsActivityComponent', () => {
  let component: JobDetailsActivityComponent;
  let fixture: ComponentFixture<JobDetailsActivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsActivityComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
