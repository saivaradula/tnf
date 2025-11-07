import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpenseConfirmationComponent } from './expense-confirmation.component';

describe('ExpenseConfirmationComponent', () => {
  let component: ExpenseConfirmationComponent;
  let fixture: ComponentFixture<ExpenseConfirmationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExpenseConfirmationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
