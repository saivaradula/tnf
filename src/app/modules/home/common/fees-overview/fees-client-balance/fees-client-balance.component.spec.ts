import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeesClientBalanceComponent } from './fees-client-balance.component';

describe('FeesClientBalanceComponent', () => {
  let component: FeesClientBalanceComponent;
  let fixture: ComponentFixture<FeesClientBalanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeesClientBalanceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FeesClientBalanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
