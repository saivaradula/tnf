import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesInvoiceStatusComponent } from './fees-invoice-status.component';

describe('FeesInvoiceStatusComponent', () => {
  let component: FeesInvoiceStatusComponent;
  let fixture: ComponentFixture<FeesInvoiceStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesInvoiceStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesInvoiceStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
