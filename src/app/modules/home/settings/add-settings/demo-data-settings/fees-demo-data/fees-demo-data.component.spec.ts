import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesDemoDataComponent } from './fees-demo-data.component';

describe('FeesDemoDataComponent', () => {
  let component: FeesDemoDataComponent;
  let fixture: ComponentFixture<FeesDemoDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesDemoDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesDemoDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
