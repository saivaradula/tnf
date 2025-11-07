import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeDemoDataComponent } from './time-demo-data.component';

describe('TimeDemoDataComponent', () => {
  let component: TimeDemoDataComponent;
  let fixture: ComponentFixture<TimeDemoDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimeDemoDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeDemoDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
