import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesInvoiceAmountComponent } from './fees-invoice-amount.component';

describe('FeesInvoiceAmountComponent', () => {
  let component: FeesInvoiceAmountComponent;
  let fixture: ComponentFixture<FeesInvoiceAmountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesInvoiceAmountComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesInvoiceAmountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
