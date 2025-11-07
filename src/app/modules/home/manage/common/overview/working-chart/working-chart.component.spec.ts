import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkingChartComponent } from './working-chart.component';

describe('WorkingChartComponent', () => {
  let component: WorkingChartComponent;
  let fixture: ComponentFixture<WorkingChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WorkingChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkingChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
