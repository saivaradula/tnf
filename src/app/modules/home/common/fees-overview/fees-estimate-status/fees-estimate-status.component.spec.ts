import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesEstimateStatusComponent } from './fees-estimate-status.component';

describe('FeesEstimateStatusComponent', () => {
  let component: FeesEstimateStatusComponent;
  let fixture: ComponentFixture<FeesEstimateStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesEstimateStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesEstimateStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
