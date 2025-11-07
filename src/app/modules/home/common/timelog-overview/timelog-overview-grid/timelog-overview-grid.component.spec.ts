import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogOverviewGridComponent } from './timelog-overview-grid.component';

describe('TimelogOverviewGridComponent', () => {
  let component: TimelogOverviewGridComponent;
  let fixture: ComponentFixture<TimelogOverviewGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimelogOverviewGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelogOverviewGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
