import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesInvoiceCategoryComponent } from './fees-invoice-category.component';

describe('FeesInvoiceCategoryComponent', () => {
  let component: FeesInvoiceCategoryComponent;
  let fixture: ComponentFixture<FeesInvoiceCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesInvoiceCategoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesInvoiceCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
