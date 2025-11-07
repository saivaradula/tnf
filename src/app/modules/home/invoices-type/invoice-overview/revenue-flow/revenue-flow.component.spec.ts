import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueFlowComponent } from './revenue-flow.component';

describe('RevenueFlowComponent', () => {
  let component: RevenueFlowComponent;
  let fixture: ComponentFixture<RevenueFlowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RevenueFlowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RevenueFlowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
