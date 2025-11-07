import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarSideListComponent } from './calendar-side-list.component';

describe('CalendarSideListComponent', () => {
  let component: CalendarSideListComponent;
  let fixture: ComponentFixture<CalendarSideListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CalendarSideListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarSideListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
