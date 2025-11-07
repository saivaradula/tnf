import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesPaymentMethodsComponent } from './fees-payment-methods.component';

describe('FeesPaymentMethodsComponent', () => {
  let component: FeesPaymentMethodsComponent;
  let fixture: ComponentFixture<FeesPaymentMethodsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesPaymentMethodsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesPaymentMethodsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
