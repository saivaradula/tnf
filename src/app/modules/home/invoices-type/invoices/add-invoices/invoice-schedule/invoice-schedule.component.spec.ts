import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceScheduleComponent } from './invoice-schedule.component';

describe('InvoiceScheduleComponent', () => {
  let component: InvoiceScheduleComponent;
  let fixture: ComponentFixture<InvoiceScheduleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InvoiceScheduleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InvoiceScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
