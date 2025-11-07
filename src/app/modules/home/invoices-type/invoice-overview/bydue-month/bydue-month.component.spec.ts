import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BydueMonthComponent } from './bydue-month.component';

describe('BydueMonthComponent', () => {
  let component: BydueMonthComponent;
  let fixture: ComponentFixture<BydueMonthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BydueMonthComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BydueMonthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
