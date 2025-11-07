import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskTimeByuserComponent } from './task-time-byuser.component';

describe('TaskTimeByuserComponent', () => {
  let component: TaskTimeByuserComponent;
  let fixture: ComponentFixture<TaskTimeByuserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskTimeByuserComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskTimeByuserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
