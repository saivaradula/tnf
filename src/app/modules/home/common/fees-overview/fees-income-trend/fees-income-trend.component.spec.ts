import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesIncomeTrendComponent } from './fees-income-trend.component';

describe('FeesIncomeTrendComponent', () => {
  let component: FeesIncomeTrendComponent;
  let fixture: ComponentFixture<FeesIncomeTrendComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesIncomeTrendComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesIncomeTrendComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
