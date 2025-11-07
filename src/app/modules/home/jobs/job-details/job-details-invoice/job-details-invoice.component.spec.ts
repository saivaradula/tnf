import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsInvoiceComponent } from './job-details-invoice.component';

describe('JobDetailsInvoiceComponent', () => {
  let component: JobDetailsInvoiceComponent;
  let fixture: ComponentFixture<JobDetailsInvoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsInvoiceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
