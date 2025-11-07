import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HoursbyStatusComponent } from './hoursby-status.component';

describe('HoursbyStatusComponent', () => {
  let component: HoursbyStatusComponent;
  let fixture: ComponentFixture<HoursbyStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HoursbyStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HoursbyStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
