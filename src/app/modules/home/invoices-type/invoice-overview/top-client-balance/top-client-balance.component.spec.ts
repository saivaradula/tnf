import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopClientBalanceComponent } from './top-client-balance.component';

describe('TopClientBalanceComponent', () => {
  let component: TopClientBalanceComponent;
  let fixture: ComponentFixture<TopClientBalanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TopClientBalanceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TopClientBalanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
