import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceBasicInfoComponent } from './invoice-basic-info.component';

describe('InvoiceBasicInfoComponent', () => {
  let component: InvoiceBasicInfoComponent;
  let fixture: ComponentFixture<InvoiceBasicInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InvoiceBasicInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InvoiceBasicInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
