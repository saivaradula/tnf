import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogOverviewJobchartComponent } from './timelog-overview-jobchart.component';

describe('TimelogOverviewJobchartComponent', () => {
  let component: TimelogOverviewJobchartComponent;
  let fixture: ComponentFixture<TimelogOverviewJobchartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimelogOverviewJobchartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelogOverviewJobchartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
