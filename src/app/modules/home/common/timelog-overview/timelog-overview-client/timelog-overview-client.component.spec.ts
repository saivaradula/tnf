import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogOverviewClientComponent } from './timelog-overview-client.component';

describe('TimelogOverviewClientComponent', () => {
  let component: TimelogOverviewClientComponent;
  let fixture: ComponentFixture<TimelogOverviewClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TimelogOverviewClientComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimelogOverviewClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
