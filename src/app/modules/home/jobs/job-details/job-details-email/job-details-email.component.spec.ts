import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsEmailComponent } from './job-details-email.component';

describe('JobDetailsEmailComponent', () => {
  let component: JobDetailsEmailComponent;
  let fixture: ComponentFixture<JobDetailsEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsEmailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
