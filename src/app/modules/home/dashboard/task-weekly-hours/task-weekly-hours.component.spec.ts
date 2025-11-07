import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskWeeklyHoursComponent } from './task-weekly-hours.component';

describe('TaskWeeklyHoursComponent', () => {
  let component: TaskWeeklyHoursComponent;
  let fixture: ComponentFixture<TaskWeeklyHoursComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskWeeklyHoursComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskWeeklyHoursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
