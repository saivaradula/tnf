import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobIncreaseComponent } from './job-increase.component';

describe('JobIncreaseComponent', () => {
  let component: JobIncreaseComponent;
  let fixture: ComponentFixture<JobIncreaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobIncreaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobIncreaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
