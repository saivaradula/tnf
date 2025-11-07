import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskBasicInfoComponent } from './task-basic-info.component';

describe('TaskBasicInfoComponent', () => {
  let component: TaskBasicInfoComponent;
  let fixture: ComponentFixture<TaskBasicInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskBasicInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskBasicInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
