import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimebyTaskComponent } from './timeby-task.component';

describe('TimebyTaskComponent', () => {
  let component: TimebyTaskComponent;
  let fixture: ComponentFixture<TimebyTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimebyTaskComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimebyTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
