import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IncomeTrendComponent } from './income-trend.component';

describe('IncomeTrendComponent', () => {
  let component: IncomeTrendComponent;
  let fixture: ComponentFixture<IncomeTrendComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IncomeTrendComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IncomeTrendComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
