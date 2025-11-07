import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsCommentsComponent } from './job-details-comments.component';

describe('JobDetailsCommentsComponent', () => {
  let component: JobDetailsCommentsComponent;
  let fixture: ComponentFixture<JobDetailsCommentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobDetailsCommentsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsCommentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
