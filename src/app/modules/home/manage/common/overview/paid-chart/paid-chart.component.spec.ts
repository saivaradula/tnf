import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaidChartComponent } from './paid-chart.component';

describe('PaidChartComponent', () => {
  let component: PaidChartComponent;
  let fixture: ComponentFixture<PaidChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PaidChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaidChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
