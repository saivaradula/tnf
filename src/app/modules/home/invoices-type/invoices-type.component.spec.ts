import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoicesTypeComponent } from './invoices-type.component';

describe('InvoicesTypeComponent', () => {
  let component: InvoicesTypeComponent;
  let fixture: ComponentFixture<InvoicesTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InvoicesTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InvoicesTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
