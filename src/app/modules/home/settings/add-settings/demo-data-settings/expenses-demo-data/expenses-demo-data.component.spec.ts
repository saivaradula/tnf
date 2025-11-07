import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpensesDemoDataComponent } from './expenses-demo-data.component';

describe('ExpensesDemoDataComponent', () => {
  let component: ExpensesDemoDataComponent;
  let fixture: ComponentFixture<ExpensesDemoDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExpensesDemoDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpensesDemoDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
