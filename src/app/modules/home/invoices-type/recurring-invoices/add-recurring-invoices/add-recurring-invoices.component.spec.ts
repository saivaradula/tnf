import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRecurringInvoicesComponent } from './add-recurring-invoices.component';

describe('AddRecurringInvoicesComponent', () => {
  let component: AddRecurringInvoicesComponent;
  let fixture: ComponentFixture<AddRecurringInvoicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddRecurringInvoicesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddRecurringInvoicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
