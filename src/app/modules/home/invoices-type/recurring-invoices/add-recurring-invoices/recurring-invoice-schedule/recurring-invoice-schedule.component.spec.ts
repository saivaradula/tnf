import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringInvoiceScheduleComponent } from './recurring-invoice-schedule.component';

describe('RecurringInvoiceScheduleComponent', () => {
  let component: RecurringInvoiceScheduleComponent;
  let fixture: ComponentFixture<RecurringInvoiceScheduleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecurringInvoiceScheduleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecurringInvoiceScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
