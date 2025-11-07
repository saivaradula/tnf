import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskOverallHoursComponent } from './task-overall-hours.component';

describe('TaskOverallHoursComponent', () => {
  let component: TaskOverallHoursComponent;
  let fixture: ComponentFixture<TaskOverallHoursComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskOverallHoursComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskOverallHoursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
