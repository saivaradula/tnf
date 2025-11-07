import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringInvoicesListComponent } from './recurring-invoices-list.component';

describe('RecurringInvoicesListComponent', () => {
  let component: RecurringInvoicesListComponent;
  let fixture: ComponentFixture<RecurringInvoicesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecurringInvoicesListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecurringInvoicesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
