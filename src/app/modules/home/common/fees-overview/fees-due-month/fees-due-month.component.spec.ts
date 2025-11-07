import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesDueMonthComponent } from './fees-due-month.component';

describe('FeesDueMonthComponent', () => {
  let component: FeesDueMonthComponent;
  let fixture: ComponentFixture<FeesDueMonthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesDueMonthComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesDueMonthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
