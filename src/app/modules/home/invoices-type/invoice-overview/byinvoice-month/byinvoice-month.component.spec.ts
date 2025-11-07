import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ByinvoiceMonthComponent } from './byinvoice-month.component';

describe('ByinvoiceMonthComponent', () => {
  let component: ByinvoiceMonthComponent;
  let fixture: ComponentFixture<ByinvoiceMonthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ByinvoiceMonthComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ByinvoiceMonthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
