import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskBillableHoursComponent } from './task-billable-hours.component';

describe('TaskBillableHoursComponent', () => {
  let component: TaskBillableHoursComponent;
  let fixture: ComponentFixture<TaskBillableHoursComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskBillableHoursComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskBillableHoursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
