import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogOverviewComponent } from './timelog-overview.component';

describe('TimelogOverviewComponent', () => {
  let component: TimelogOverviewComponent;
  let fixture: ComponentFixture<TimelogOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimelogOverviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelogOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
