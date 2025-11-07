import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopInvoiceAmountComponent } from './top-invoice-amount.component';

describe('TopInvoiceAmountComponent', () => {
  let component: TopInvoiceAmountComponent;
  let fixture: ComponentFixture<TopInvoiceAmountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TopInvoiceAmountComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TopInvoiceAmountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
