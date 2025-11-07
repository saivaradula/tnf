import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsDemoDataComponent } from './jobs-demo-data.component';

describe('JobsDemoDataComponent', () => {
  let component: JobsDemoDataComponent;
  let fixture: ComponentFixture<JobsDemoDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobsDemoDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobsDemoDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
