import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsUserRoiComponent } from './job-details-user-roi.component';

describe('JobDetailsUserRoiComponent', () => {
  let component: JobDetailsUserRoiComponent;
  let fixture: ComponentFixture<JobDetailsUserRoiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsUserRoiComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsUserRoiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
