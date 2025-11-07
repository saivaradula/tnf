import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoreJobDataComponent } from './more-job-data.component';

describe('MoreJobDataComponent', () => {
  let component: MoreJobDataComponent;
  let fixture: ComponentFixture<MoreJobDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MoreJobDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MoreJobDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
