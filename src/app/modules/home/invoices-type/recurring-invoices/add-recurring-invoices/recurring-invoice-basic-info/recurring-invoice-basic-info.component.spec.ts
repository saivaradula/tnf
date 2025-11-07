import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringInvoiceBasicInfoComponent } from './recurring-invoice-basic-info.component';

describe('RecurringInvoiceBasicInfoComponent', () => {
  let component: RecurringInvoiceBasicInfoComponent;
  let fixture: ComponentFixture<RecurringInvoiceBasicInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecurringInvoiceBasicInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecurringInvoiceBasicInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
