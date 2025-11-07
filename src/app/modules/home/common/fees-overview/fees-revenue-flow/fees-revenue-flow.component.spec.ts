import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesRevenueFlowComponent } from './fees-revenue-flow.component';

describe('FeesRevenueFlowComponent', () => {
  let component: FeesRevenueFlowComponent;
  let fixture: ComponentFixture<FeesRevenueFlowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesRevenueFlowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesRevenueFlowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
