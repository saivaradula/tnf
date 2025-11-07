import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsTimelogChartComponent } from './job-details-timelog-chart.component';

describe('JobDetailsTimelogChartComponent', () => {
  let component: JobDetailsTimelogChartComponent;
  let fixture: ComponentFixture<JobDetailsTimelogChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsTimelogChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsTimelogChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
