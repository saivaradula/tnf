import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesInvoiceMonthComponent } from './fees-invoice-month.component';

describe('FeesInvoiceMonthComponent', () => {
  let component: FeesInvoiceMonthComponent;
  let fixture: ComponentFixture<FeesInvoiceMonthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesInvoiceMonthComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesInvoiceMonthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
