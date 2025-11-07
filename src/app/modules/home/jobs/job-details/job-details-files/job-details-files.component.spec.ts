import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsFilesComponent } from './job-details-files.component';

describe('JobDetailsFilesComponent', () => {
  let component: JobDetailsFilesComponent;
  let fixture: ComponentFixture<JobDetailsFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsFilesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
