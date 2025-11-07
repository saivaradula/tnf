import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrentJobsGridComponent } from './current-jobs-grid.component';

describe('CurrentJobsGridComponent', () => {
  let component: CurrentJobsGridComponent;
  let fixture: ComponentFixture<CurrentJobsGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CurrentJobsGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CurrentJobsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
